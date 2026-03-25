"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.render = render;
const model_1 = require("./widgets/model");
const git_1 = require("./widgets/git");
const cwd_1 = require("./widgets/cwd");
const context_1 = require("./widgets/context");
const rate_limit_1 = require("./widgets/rate-limit");
const minimal_1 = require("./themes/minimal");
function render(data, config) {
    const theme = (0, minimal_1.createMinimalTheme)(config.separator);
    const sep = theme.separator;
    if (config.layout === 'compact') {
        return renderCompact(data, theme, sep);
    }
    return renderNormal(data, theme, sep);
}
function renderNormal(data, theme, sep) {
    // Line 1: [Model] · Branch · cwd · ctx N%
    const line1Parts = [
        model_1.modelWidget.render(data, theme),
        git_1.gitWidget.render(data, theme),
        cwd_1.cwdWidget.render(data, theme),
        context_1.contextWidget.render(data, theme),
    ].filter((p) => p != null);
    // Line 2: {icon} 5h bar% left · 7d bar% left
    const line2 = rate_limit_1.rateLimitWidget.render(data, theme, 'normal');
    const lines = [line1Parts.join(sep)];
    if (line2)
        lines.push(line2);
    return lines.join('\n');
}
function renderCompact(data, theme, sep) {
    const parts = [
        model_1.modelWidget.render(data, theme),
        git_1.gitWidget.render(data, theme),
        cwd_1.cwdWidget.render(data, theme),
        context_1.contextWidget.render(data, theme),
        rate_limit_1.rateLimitWidget.render(data, theme, 'compact'),
    ].filter((p) => p != null);
    return parts.join(sep);
}
