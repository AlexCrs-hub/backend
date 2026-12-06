const mongoose = require('mongoose');
const { MACHINE_STATUSES, LEGACY_MACHINE_STATUSES, MACHINE_STATUS_COMMENT_MAX_LENGTH } = require('../utils/enums');

// A machine status logged by an operator at a point in time (no duration).
const machineStatusEventSchema = new mongoose.Schema({
    machine: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Machine',
        required: true
    },
    status: {
        type: String,
        enum: [...Object.values(MACHINE_STATUSES), ...LEGACY_MACHINE_STATUSES],
        required: true
    },
    // Optional operator note
    comment: {
        type: String,
        trim: true,
        maxlength: MACHINE_STATUS_COMMENT_MAX_LENGTH,
        default: null
    },
    timestamp: {
        type: Date,
        required: true,
        default: Date.now
    },
    loggedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    }
});

machineStatusEventSchema.index({ machine: 1, timestamp: -1 });

module.exports = mongoose.model('MachineStatusEvent', machineStatusEventSchema);
