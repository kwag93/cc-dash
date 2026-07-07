"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gitWidget = void 0;
exports.parseGitPorcelain = parseGitPorcelain;
exports.formatGitStatus = formatGitStatus;
const cache_1 = require("../cache");
const utils_1 = require("../utils");
const child_process_1 = require("child_process");
function parseGitPorcelain(output) {
    let branch = 'HEAD';
    let oid = '';
    let staged = 0;
    let modified = 0;
    let untracked = 0;
    const lines = output.split('\n');
    for (const line of lines) {
        if (!line)
            continue;
        if (line.startsWith('# branch.head ')) {
            branch = line.slice('# branch.head '.length).trim();
            continue;
        }
        if (line.startsWith('# branch.oid ')) {
            oid = line.slice('# branch.oid '.length).trim();
            continue;
        }
        const type = line[0];
        if (type === '1' || type === '2') {
            const xy = line.split(' ')[1] || '';
            const x = xy[0];
            const y = xy[1];
            if (x && x !== '.')
                staged++;
            if (y && y !== '.')
                modified++;
        }
        else if (type === 'u') {
            modified++;
        }
        else if (type === '?') {
            untracked++;
        }
    }
    if (branch === '(detached)') {
        branch = oid ? `@${oid.slice(0, 7)}` : '@detached';
    }
    return { branch, staged, modified, untracked };
}
function formatGitStatus(summary, theme) {
    let result = summary.branch || 'HEAD';
    if (summary.staged > 0)
        result += ` +${summary.staged}`;
    if (summary.modified > 0)
        result += theme.dim(`~${summary.modified}`);
    if (summary.untracked > 0)
        result += theme.dim(` ?${summary.untracked}`);
    return result;
}
function parseCachedSummary(cached) {
    try {
        const summary = JSON.parse(cached);
        if (summary && typeof summary === 'object' && typeof summary.branch === 'string') {
            return summary;
        }
    }
    catch { /* stale or old-format cache entry */ }
    return null;
}
exports.gitWidget = {
    name: 'git',
    render(data, theme) {
        const cwd = (0, utils_1.getCwd)(data);
        if (!cwd)
            return null;
        const cached = (0, cache_1.getCached)(cwd);
        if (cached === '')
            return null;
        if (cached != null) {
            const summary = parseCachedSummary(cached);
            if (summary)
                return formatGitStatus(summary, theme);
        }
        try {
            const output = (0, child_process_1.execFileSync)('git', ['status', '--porcelain=v2', '--branch'], {
                cwd,
                encoding: 'utf-8',
                stdio: ['pipe', 'pipe', 'ignore'],
                timeout: 1500,
            });
            const summary = parseGitPorcelain(output);
            (0, cache_1.setCache)(cwd, JSON.stringify(summary));
            return formatGitStatus(summary, theme);
        }
        catch {
            (0, cache_1.setCache)(cwd, '');
            return null;
        }
    },
};
