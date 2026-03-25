"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCwd = getCwd;
function getCwd(data) {
    return data?.cwd || data?.workspace?.current_dir || null;
}
