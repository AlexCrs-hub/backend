const PERIODS = {
    DAY: 'day',
    WEEK: 'week',
    MONTH: 'month'
};

const DOWNTIME_TYPES = {
    PLANNED: 'planned',
    UNPLANNED: 'unplanned'
};

// Machine status logged by the operator for a downtime period.
// The first five are the options offered in the UI; the rest are kept for older records.
// OTHER is a custom status described in the comment.
const DOWNTIME_REASONS = {
    LOADING: 'loading',
    OFFLOADING: 'offloading',
    MACHINE_ACTIVE: 'machine_active',
    MAINTENANCE: 'maintenance',
    MACHINE_IDLE: 'machine_idle',
    TOOL_CHANGE: 'tool_change',
    SETUP: 'setup',
    MATERIAL_WAIT: 'material_wait',
    BREAKDOWN: 'breakdown',
    FAULT: 'fault',
    MICRO_STOP: 'micro_stop',
    OTHER: 'other'
};

const DOWNTIME_COMMENT_MAX_LENGTH = 500;

// Machine status an operator logs with one click; stored as a timestamp, not a period.
// Statuses an operator can log; "other" needs a description in the comment
const MACHINE_STATUSES = {
    LOADING: 'loading',
    OFFLOADING: 'offloading',
    CUTTING: 'cutting',
    WAITING_FOR_BLOCKS: 'waiting_for_blocks',
    IDLE: 'idle',
    MAINTENANCE: 'maintenance',
    OTHER: 'other'
};

// Statuses from the first version: no longer accepted, but events logged with them stay valid
const LEGACY_MACHINE_STATUSES = ['machine_active', 'machine_idle'];

const MACHINE_STATUS_COMMENT_MAX_LENGTH = 500;

// Downtime shorter than this is treated as a micro-stop and is not asked to be reported
const DOWNTIME_MIN_REPORTABLE_MS = 5 * 60 * 1000;

// How far back the "report downtime" flow looks for unreported downtime
const DOWNTIME_REPORT_WINDOW_HOURS = 24;

const USER_ROLES = {
    ADMIN: 'admin',
    OPERATOR: 'operator',
    MAINTENANCE: 'maintenance'
};

module.exports = {
    PERIODS,
    DOWNTIME_TYPES,
    DOWNTIME_REASONS,
    DOWNTIME_COMMENT_MAX_LENGTH,
    MACHINE_STATUSES,
    LEGACY_MACHINE_STATUSES,
    MACHINE_STATUS_COMMENT_MAX_LENGTH,
    DOWNTIME_MIN_REPORTABLE_MS,
    DOWNTIME_REPORT_WINDOW_HOURS,
    USER_ROLES
};