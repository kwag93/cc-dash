"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCached = getCached;
exports.setCache = setCache;
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const crypto = __importStar(require("crypto"));
const TTL_MS = 5000;
function getCached(cwd) {
    const cachePath = getCachePath(cwd);
    try {
        const raw = fs.readFileSync(cachePath, 'utf-8');
        if (!raw.trim())
            return null;
        const entry = JSON.parse(raw);
        if (Date.now() - entry.timestamp < TTL_MS)
            return entry.data;
    }
    catch { /* miss */ }
    return null;
}
function setCache(cwd, data) {
    const cachePath = getCachePath(cwd);
    const lockPath = cachePath + '.lock';
    try {
        // Atomic lock with O_CREAT | O_EXCL | O_WRONLY
        const lockFd = fs.openSync(lockPath, 'wx');
        fs.writeFileSync(lockFd, String(process.pid));
        fs.closeSync(lockFd);
        try {
            const entry = { data, timestamp: Date.now() };
            fs.writeFileSync(cachePath, JSON.stringify(entry));
        }
        finally {
            try {
                fs.unlinkSync(lockPath);
            }
            catch { }
        }
    }
    catch (err) {
        if (err.code === 'EEXIST') {
            // Lock contention — check if stale (>10s)
            try {
                const stat = fs.statSync(lockPath);
                if (Date.now() - stat.mtimeMs > 10000) {
                    try {
                        fs.unlinkSync(lockPath);
                    }
                    catch { }
                }
            }
            catch { /* lock already gone */ }
        }
        // Non-blocking: don't throw, just skip cache write
    }
}
function getCachePath(cwd) {
    const hash = crypto.createHash('sha256').update(cwd).digest('hex').slice(0, 16);
    return path.join(os.tmpdir(), `cc-dash-git-${hash}.json`);
}
