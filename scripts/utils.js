"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCwd = getCwd;
exports.getTerminalWidth = getTerminalWidth;
function getCwd(data) {
    return data?.cwd || data?.workspace?.current_dir || null;
}
function getTerminalWidth() {
    const env = parseInt(process.env.COLUMNS || '', 10);
    if (Number.isFinite(env) && env > 0)
        return env;
    if (process.stdout.isTTY && typeof process.stdout.columns === 'number' && process.stdout.columns > 0) {
        return process.stdout.columns;
    }
    return null;
}
