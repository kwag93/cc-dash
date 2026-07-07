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
exports.DEFAULT_CONFIG = void 0;
exports.loadConfig = loadConfig;
const fs = __importStar(require("fs"));
const os = __importStar(require("os"));
const path = __importStar(require("path"));
exports.DEFAULT_CONFIG = {
    layout: 'normal',
    theme: 'minimal',
    separator: 'dot',
    showCost: true,
};
const VALID_LAYOUTS = new Set(['normal', 'compact']);
const VALID_SEPARATORS = new Set(['dot', 'pipe', 'space']);
const VALID_THEMES = new Set(['minimal', 'catppuccin', 'nord', 'tokyonight', 'gruvbox']);
function loadConfig(filePath, rawJson) {
    let parsed = {};
    if (rawJson) {
        try {
            parsed = JSON.parse(rawJson);
        }
        catch { /* ignore */ }
    }
    else {
        const configPath = filePath || path.join(os.homedir(), '.claude', 'cc-dash.json');
        try {
            const content = fs.readFileSync(configPath, 'utf-8');
            if (content.trim())
                parsed = JSON.parse(content);
        }
        catch { /* file missing or invalid */ }
    }
    const merged = { ...exports.DEFAULT_CONFIG, ...parsed };
    return {
        layout: VALID_LAYOUTS.has(merged.layout) ? merged.layout : exports.DEFAULT_CONFIG.layout,
        theme: VALID_THEMES.has(merged.theme) ? merged.theme : exports.DEFAULT_CONFIG.theme,
        separator: VALID_SEPARATORS.has(merged.separator) ? merged.separator : exports.DEFAULT_CONFIG.separator,
        showCost: typeof merged.showCost === 'boolean' ? merged.showCost : exports.DEFAULT_CONFIG.showCost,
    };
}
