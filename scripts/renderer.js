"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.render = render;
const model_1 = require("./widgets/model");
const git_1 = require("./widgets/git");
const cwd_1 = require("./widgets/cwd");
const context_1 = require("./widgets/context");
const rate_limit_1 = require("./widgets/rate-limit");
const cost_1 = require("./widgets/cost");
const themes_1 = require("./themes");
const utils_1 = require("./utils");
const NARROW_THRESHOLD = 100;
function render(data, config, widthOverride) {
    const theme = (0, themes_1.createTheme)(config.theme, config.separator);
    const sep = theme.separator;
    const width = widthOverride !== undefined ? widthOverride : (0, utils_1.getTerminalWidth)();
    const narrow = width != null && width < NARROW_THRESHOLD;
    const showCost = config.showCost !== false;
    if (config.layout === 'compact' || narrow) {
        return renderCompact(data, theme, sep, narrow, showCost);
    }
    return renderNormal(data, theme, sep, showCost);
}
function renderNormal(data, theme, sep, showCost) {
    const line1Parts = [
        model_1.modelWidget.render(data, theme),
        git_1.gitWidget.render(data, theme),
        cwd_1.cwdWidget.render(data, theme),
        context_1.contextWidget.render(data, theme),
        showCost ? cost_1.costWidget.render(data, theme) : null,
    ].filter((p) => p != null);
    const line2 = rate_limit_1.rateLimitWidget.render(data, theme, 'normal');
    const lines = [line1Parts.join(sep)];
    if (line2)
        lines.push(line2);
    return lines.join('\n');
}
function renderCompact(data, theme, sep, narrow, showCost) {
    const parts = [
        model_1.modelWidget.render(data, theme),
        git_1.gitWidget.render(data, theme),
        narrow ? null : cwd_1.cwdWidget.render(data, theme),
        context_1.contextWidget.render(data, theme),
        rate_limit_1.rateLimitWidget.render(data, theme, 'compact'),
        !narrow && showCost ? cost_1.costWidget.render(data, theme) : null,
    ].filter((p) => p != null);
    return parts.join(sep);
}
