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
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
const renderer_1 = require("./renderer");
const config_1 = require("./config");
function readStdin() {
    return new Promise((resolve) => {
        let data = '';
        let settled = false;
        const finish = (value) => {
            if (settled)
                return;
            settled = true;
            clearTimeout(fallback);
            resolve(value);
        };
        const fallback = setTimeout(() => finish(data), 500);
        fallback.unref?.();
        process.stdin.setEncoding('utf-8');
        process.stdin.on('data', (chunk) => { data += chunk; });
        process.stdin.on('end', () => finish(data));
        process.stdin.on('error', () => finish(data));
    });
}
function sanitizeSessionId(id) {
    if (typeof id !== 'string' || !id)
        return null;
    const cleaned = id.replace(/[^A-Za-z0-9_-]/g, '');
    return cleaned || null;
}
const GC_INTERVAL_MS = 60 * 60 * 1000;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
function runGarbageCollection() {
    const markerPath = path.join(os.tmpdir(), 'cc-dash-gc.marker');
    try {
        const stat = fs.statSync(markerPath);
        if (Date.now() - stat.mtimeMs < GC_INTERVAL_MS)
            return;
    }
    catch {
        // marker missing — proceed with GC
    }
    try {
        fs.writeFileSync(markerPath, String(Date.now()));
    }
    catch { /* ignore */ }
    try {
        const dir = os.tmpdir();
        const entries = fs.readdirSync(dir);
        const now = Date.now();
        for (const entry of entries) {
            if (!/^cc-dash-(status|git)-.*\.json$/.test(entry))
                continue;
            const fullPath = path.join(dir, entry);
            try {
                const stat = fs.statSync(fullPath);
                if (now - stat.mtimeMs > MAX_AGE_MS)
                    fs.unlinkSync(fullPath);
            }
            catch { /* ignore individual failures */ }
        }
    }
    catch { /* ignore */ }
}
function writeStatusSnapshot(data) {
    try {
        const sessionId = sanitizeSessionId(data?.session_id);
        if (!sessionId)
            return;
        const snapshot = {
            session_id: sessionId,
            model: data?.model?.display_name ?? null,
            rate_limits: data?.rate_limits ?? null,
            context_window: { used_percentage: data?.context_window?.used_percentage ?? null },
            cost: { total_cost_usd: data?.cost?.total_cost_usd ?? null },
            updated_at: Date.now(),
        };
        const filePath = path.join(os.tmpdir(), `cc-dash-status-${sessionId}.json`);
        fs.writeFileSync(filePath, JSON.stringify(snapshot));
    }
    catch { /* best-effort only — never affects statusline output */ }
    try {
        runGarbageCollection();
    }
    catch { /* ignore */ }
}
async function main() {
    try {
        const input = await readStdin();
        const data = JSON.parse(input);
        const config = (0, config_1.loadConfig)();
        const output = (0, renderer_1.render)(data, config);
        process.stdout.write(output);
        writeStatusSnapshot(data);
    }
    catch (err) {
        if (process.env.CC_DASH_DEBUG) {
            process.stderr.write(`[cc-dash] ${err instanceof Error ? err.stack || err.message : String(err)}\n`);
        }
        process.stdout.write('[cc-dash] waiting...');
    }
}
main();
