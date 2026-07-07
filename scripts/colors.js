"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RESET = void 0;
exports.colorByLevel = colorByLevel;
exports.dim = dim;
exports.cyan = cyan;
exports.levelFromPercentage = levelFromPercentage;
exports.stripAnsi = stripAnsi;
exports.formatCountdown = formatCountdown;
exports.buildProgressBar = buildProgressBar;
exports.RESET = '\x1b[0m';
function colorByLevel(text, level) {
    const codes = {
        ok: '\x1b[32m',
        warn: '\x1b[33m',
        critical: '\x1b[31m',
    };
    return `${codes[level]}${text}${exports.RESET}`;
}
function dim(text) {
    return `\x1b[2m${text}${exports.RESET}`;
}
function cyan(text) {
    return `\x1b[36m${text}${exports.RESET}`;
}
function levelFromPercentage(pct) {
    if (pct >= 80)
        return 'critical';
    if (pct >= 50)
        return 'warn';
    return 'ok';
}
function stripAnsi(text) {
    // eslint-disable-next-line no-control-regex
    return text.replace(/\x1b\[[0-9;]*m/g, '');
}
function formatCountdown(resetsAt) {
    const now = Math.floor(Date.now() / 1000);
    const diff = Math.max(0, resetsAt - now);
    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    if (days > 0)
        return `${days}d${hours}h`;
    if (hours > 0)
        return `${hours}h${minutes}m`;
    return `${minutes}m`;
}
function buildProgressBar(pct, width = 5) {
    const raw = Math.round((pct / 100) * width);
    const filled = Math.min(width, Math.max(0, raw));
    return '\u25b0'.repeat(filled) + '\u25b1'.repeat(width - filled);
}
