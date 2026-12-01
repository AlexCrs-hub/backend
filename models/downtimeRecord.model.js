const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const { DOWNTIME_REASONS, DOWNTIME_TYPES, DOWNTIME_COMMENT_MAX_LENGTH } = require('../utils/enums');

const downtimeRecordSchema = new Schema({
    machine: {
        type: Schema.Types.ObjectId,
        ref: 'Machine',
        required: true
    },
    startedAt: {
        type: Date,
        required: true
    },
    reasonRecorded: {
        type: Boolean,
        default: false
    },
    resolvedAt: {
        type: Date,
        default: null
    },
    downtimeType: {
        type: String,
        enum: [DOWNTIME_TYPES.PLANNED, DOWNTIME_TYPES.UNPLANNED],
        default: DOWNTIME_TYPES.UNPLANNED
    },
    reason: {
        type: String,
        enum: Object.values(DOWNTIME_REASONS),
        default: DOWNTIME_REASONS.OTHER
    },
    // Operator's own description; required when reason is OTHER (custom status)
    comment: {
        type: String,
        trim: true,
        maxlength: DOWNTIME_COMMENT_MAX_LENGTH,
        default: null
    }
}, { timestamps: true });

downtimeRecordSchema.index({ machine: 1, resolvedAt: 1 });
downtimeRecordSchema.index({ machine: 1, startedAt: -1 });

module.exports = mongoose.model('DowntimeRecord', downtimeRecordSchema);