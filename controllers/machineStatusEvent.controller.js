const mongoose = require('mongoose');
const MachineStatusEvent = require('../models/machineStatusEvent.model');
const Machine = require('../models/machine.model');
const { MACHINE_STATUSES, MACHINE_STATUS_COMMENT_MAX_LENGTH } = require('../utils/enums');

const MAX_WINDOW_HOURS = 24 * 31;

const toEventDto = (e) => ({
    _id: e._id,
    machine: e.machine,
    status: e.status,
    comment: e.comment ?? null,
    timestamp: e.timestamp
});

// Logs a machine status at the current time.
// POST /api/machine-status-events  { machineId, status, comment? }
exports.createEvent = async (req, res) => {
    try {
        const { machineId, status } = req.body;
        const comment = typeof req.body.comment === 'string' ? req.body.comment.trim() : '';

        if (!mongoose.Types.ObjectId.isValid(machineId)) {
            return res.status(400).json({ message: 'Invalid machineId' });
        }
        if (!Object.values(MACHINE_STATUSES).includes(status)) {
            return res.status(400).json({ message: 'Invalid machine status' });
        }
        if (status === MACHINE_STATUSES.OTHER && !comment) {
            return res.status(400).json({ message: 'Describe the status when choosing "Other"' });
        }
        if (comment.length > MACHINE_STATUS_COMMENT_MAX_LENGTH) {
            return res.status(400).json({ message: `Comment must be at most ${MACHINE_STATUS_COMMENT_MAX_LENGTH} characters` });
        }

        const machineExists = await Machine.exists({ _id: machineId });
        if (!machineExists) {
            return res.status(404).json({ message: 'Machine not found' });
        }

        const event = await MachineStatusEvent.create({
            machine: machineId,
            status,
            comment: comment || null,
            timestamp: new Date(),
            loggedBy: mongoose.Types.ObjectId.isValid(req.userId) ? req.userId : null
        });

        res.status(201).json(toEventDto(event));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Status events of one machine from the last ?hours= (default 24, max 31 days), newest first.
// GET /api/machine-status-events/:machineId?hours=
exports.getEvents = async (req, res) => {
    try {
        const { machineId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(machineId)) {
            return res.status(400).json({ message: 'Invalid machineId' });
        }

        const requested = Number(req.query.hours);
        const hours = Number.isFinite(requested) && requested > 0 ? Math.min(requested, MAX_WINDOW_HOURS) : 24;
        const since = new Date(Date.now() - hours * 60 * 60 * 1000);

        const events = await MachineStatusEvent.find({
            machine: machineId,
            timestamp: { $gte: since }
        })
            .sort({ timestamp: -1 })
            .lean();

        res.json(events.map(toEventDto));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
