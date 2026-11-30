const mongoose = require('mongoose');
const Machine = require('../models/machine.model');
const Line = require('../models/line.model');
let converter = require('json-2-csv');

// Add a machine to a line
exports.addMachineToLine = async (req, res) => {
    try {
        const { name } = req.body;
        const { lineId } = req.params;

        if (!name) {
            return res.status(400).json({ error: "Machine name is required." });
        }

        if (!lineId) {
            return res.status(400).json({ error: "Production line ID is required." });
        }

        const lineExists = await Line.findById(lineId);
        if (!lineExists) {
            return res.status(404).json({ error: "Production line not found." });
        }

        const existingMachine = await Machine.findOne({ name, lineId });
        if (existingMachine) {
            return res.status(409).json({ error: "A machine with this name already exists in the line." });
        }

        const machine = new Machine({ name, lineId });
        await machine.save();

        await Line.findByIdAndUpdate(lineId, { $push: { machines: machine._id } });

        res.status(201).json({ message: "Machine added successfully.", machine });

    } catch (error) {
        console.error("Error while adding machine:", error);
        res.status(500).json({ error: "Internal server error." });
    }
};

exports.addMachine = async (req, res) => {
    try {
        const { name, max_power, mqttName } = req.body;

        if (!name) {
            return res.status(400).json({ error: "Machine name is required." });
        }

        if (!max_power) {
            return res.status(400).json({ error: "Max power consumption is required." });
        }

        // Hardware/MQTT identifier used to match incoming measurements.
        // Defaults to the display name if not supplied (backward compatible).
        const resolvedMqttName = mqttName || name;

        const existingMachine = await Machine.findOne({
            $or: [{ name }, { mqttName: resolvedMqttName }],
        });
        if (existingMachine) {
            return res.status(409).json({ error: "A machine with this name already exists." });
        }

        const machine = new Machine({ name, mqttName: resolvedMqttName, maxPowerConsumption: max_power });
        await machine.save();

        res.status(201).json({ message: "Machine added successfully.", machine });

    } catch (error) {
        console.error("Error while adding machine:", error);
        res.status(500).json({ error: "Internal server error." });
    }
};

exports.getMachinesByLine = async (req, res) => {
    try {
        const { lineId } = req.params;

        const lineExists = await Line.findById(lineId);
        if (!lineExists) {
            return res.status(404).json({ error: "Production line not found." });
        }

        const machines = await Machine.find({ lineId });

        res.status(200).json({
            message: `Found ${machines.length} machine(s) in the production line.`,
            machines
        });

    } catch (error) {
        console.error("Error while fetching machines:", error);
        res.status(500).json({ error: "Internal server error." });
    }
};

exports.getMachineById = async (req, res) => {
    try {
        const { id } = req.params;

        const machine = await Machine.findById(id);

        if (!machine) {
            return res.status(404).json({ error: "Machine not found." });
        }

        res.status(200).json({
            message: "Machine found.",
            machine
        });

    } catch (error) {
        console.error("Error while fetching machine:", error);
        res.status(500).json({ error: "Internal server error." });
    }
};

exports.getMachineByName = async (req, res) => {

    try {
        const { name } = req.params;
        // `name` here is the hardware/MQTT identifier — match mqttName first,
        // falling back to the display name for legacy machines.
        const machine = await Machine.findOne({ $or: [{ mqttName: name }, { name }] });

        if (!machine) {
            return res.status(404).json({ error: "Machine not found." });
        }
        
        res.status(200).json({
            message: "Machine found.",
            machine
        });

    } catch (error) {
        console.error("Error while fetching machine:", error);
        res.status(500).json({ error: "Internal server error." });
    }
};

// Fields a user may change. mqttName (hardware match key), lineId and the
// auto-computed cuttingThreshold are deliberately not editable here.
const EDITABLE_NUMBER_FIELDS = ['maxPowerConsumption', 'downtimeThreshold'];

// Builds a safe update from the request body; returns { error } on invalid input.
const buildMachineUpdate = (body = {}) => {
    const update = {};

    if (body.name !== undefined) {
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        if (name.length < 2) return { error: "Name must be at least 2 characters." };
        update.name = name;
    }

    for (const field of EDITABLE_NUMBER_FIELDS) {
        if (body[field] === undefined) continue;
        const value = Number(body[field]);
        if (body[field] === null || body[field] === '' || !Number.isFinite(value) || value < 0) {
            return { error: `${field} must be a number greater than or equal to 0.` };
        }
        update[field] = value;
    }

    if (Object.keys(update).length === 0) return { error: "Nothing to update." };
    return { update };
};

exports.updateMachineById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: "Invalid machine id." });
        }

        const { update, error } = buildMachineUpdate(req.body);
        if (error) {
            return res.status(400).json({ error });
        }

        const machine = await Machine.findById(id);
        if (!machine) {
            return res.status(404).json({ error: "Machine not found." });
        }

        const updatedMachine = await Machine.findByIdAndUpdate(id, update, { new: true, runValidators: true });

        res.status(200).json({
            message: "Machine updated successfully.",
            updatedMachine
        });

    } catch (error) {
        console.error("Error while updating machine:", error);
        res.status(500).json({ error: "Internal server error." });
    }
};

exports.deleteMachine = async (req, res) => {
    try {
        const { id } = req.params;

        const machine = await Machine.findById(id);
        if (!machine) {
            return res.status(404).json({ error: "Machine not found." });
        }

        await Machine.findByIdAndDelete(id);

        res.status(200).json({ message: "Machine deleted successfully." });

    } catch (error) {
        console.error("Error while deleting machine:", error);
        res.status(500).json({ error: "Internal server error." });
    }
};

exports.getUserMachines = async (req, res) => {
    try {
        const userId = req.userId;

        const machines = await Machine.find({});

        if (!machines || machines.length === 0) {
            return res.status(404).json({ message: "No machines found." });
        }

        res.status(200).json({
            message: `Found ${machines.length} machine(s).`,
            machines
        });
    } catch (error) {
        console.error("Error while fetching user's machines:", error);
        res.status(500).json({ error: "Internal server error." });
    }
};

exports.getMachineReport = async (req, res) => {
    try {
        const { id, start, end } = req.query;
        const machine = await Machine.findById(id);
        if (!machine) {
            return res.status(404).json({ error: "Machine not found." });
        }

        const startDate = new Date(start);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(end);
        endDate.setHours(23, 59, 59, 999);

        const Sensor = require('../models/sensor.model');
        const Reading = require('../models/reading.model');

        const sensors = await Sensor.find({ machine: id });
        const sensorIds = sensors.map(s => s._id);

        const readings = await Reading.find({
            sensor: { $in: sensorIds },
            measuredAt: { $gte: startDate, $lte: endDate }
        });

        // Build a map of date string -> total consumption
        const consumptionByDay = {};
        const current = new Date(startDate);
        while (current <= endDate) {
            consumptionByDay[current.toISOString().split('T')[0]] = 0;
            current.setDate(current.getDate() + 1);
        }

        for (const reading of readings) {
            const day = new Date(reading.measuredAt).toISOString().split('T')[0];
            if (consumptionByDay[day] !== undefined) {
                consumptionByDay[day] += reading.measurement;
            }
        }

        const rows = Object.entries(consumptionByDay).map(([date, consumption]) => ({
            'Date': date,
            'Consumption (kW)': Math.round(consumption * 100) / 100
        }));

        const totalConsumption = rows.reduce((sum, row) => sum + row['Consumption (kW)'], 0);

        rows.push({ 'Date': '', 'Consumption (kW)': '' });
        rows.push({ 'Date': 'Total', 'Consumption (kW)': Math.round(totalConsumption * 100) / 100 });

        const csvData = await converter.json2csv(rows, { emptyFieldValue: '' });

        res.setHeader("Content-Type", "text/csv");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename=machine_${id}_report.csv`
        );
        res.status(200).send(csvData);

    } catch (error) {
        console.error("Error while generating machine report:", error);
        res.status(500).json({ error: "Internal server error." });
    }
};


exports.getMachineRuntimeConfig = async (req, res) => {
    try {

        const { id } = req.params;

        const machine = await Machine.findById(id)
            .select('_id maxPowerConsumption downtimeThreshold');

        if (!machine) {
            return res.status(404).json({
                error: 'Machine not found.'
            });
        }

        res.status(200).json({
            machineId: machine._id,
            maxPowerConsumption: machine.maxPowerConsumption,
            downtimeThreshold: machine.downtimeThreshold
        });

    } catch (error) {

        console.error(
            'Error fetching machine runtime config:',
            error
        );

        res.status(500).json({
            error: 'Internal server error.'
        });
    }
};