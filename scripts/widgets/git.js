"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gitWidget = void 0;
const colors_1 = require("../colors");
const cache_1 = require("../cache");
const utils_1 = require("../utils");
const child_process_1 = require("child_process");
exports.gitWidget = {
    name: 'git',
    render(data, theme) {
        const cwd = (0, utils_1.getCwd)(data);
        if (!cwd)
            return null;
        const cached = (0, cache_1.getCached)(cwd);
        if (cached != null)
            return cached || null;
        try {
            (0, child_process_1.execFileSync)('git', ['rev-parse', '--git-dir'], { cwd, stdio: 'ignore' });
        }
        catch {
            (0, cache_1.setCache)(cwd, '');
            return null;
        }
        try {
            const branch = (0, child_process_1.execFileSync)('git', ['branch', '--show-current'], {
                cwd, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'],
            }).trim();
            const staged = (0, child_process_1.execFileSync)('git', ['diff', '--cached', '--numstat'], {
                cwd, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'],
            }).trim();
            const modified = (0, child_process_1.execFileSync)('git', ['diff', '--numstat'], {
                cwd, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'],
            }).trim();
            const stagedCount = staged ? staged.split('\n').length : 0;
            const modifiedCount = modified ? modified.split('\n').length : 0;
            let result = branch || 'HEAD';
            if (stagedCount > 0)
                result += ` +${stagedCount}`;
            if (modifiedCount > 0)
                result += (0, colors_1.dim)(`~${modifiedCount}`);
            (0, cache_1.setCache)(cwd, result);
            return result;
        }
        catch {
            (0, cache_1.setCache)(cwd, '');
            return null;
        }
    },
};
