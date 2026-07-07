"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimitWidget = void 0;
const colors_1 = require("../colors");
function finitePercentage(entry) {
    if (!entry)
        return null;
    const pct = entry.used_percentage;
    return typeof pct === 'number' && Number.isFinite(pct) ? pct : null;
}
exports.rateLimitWidget = {
    name: 'rate-limit',
    render(data, theme, layout = 'normal') {
        const fiveHour = data?.rate_limits?.five_hour;
        const sevenDay = data?.rate_limits?.seven_day;
        const pct5 = finitePercentage(fiveHour);
        const pct7 = finitePercentage(sevenDay);
        if (pct5 == null && pct7 == null) {
            if (layout === 'compact')
                return null;
            return `5h ${theme.dim('--')}${theme.separator}7d ${theme.dim('--')}`;
        }
        const parts = [];
        if (pct5 != null) {
            const floored = Math.floor(pct5);
            const level = (0, colors_1.levelFromPercentage)(floored);
            const countdown = (0, colors_1.formatCountdown)(fiveHour.resets_at);
            if (layout === 'normal') {
                const bar = theme.color((0, colors_1.buildProgressBar)(floored), level);
                parts.push(`5h ${bar} ${theme.color(`${floored}%`, level)} ${theme.dim(`${countdown} left`)}`);
            }
            else {
                parts.push(`5h ${theme.color(`${floored}%`, level)} ${theme.dim(countdown)}`);
            }
        }
        if (pct7 != null) {
            const floored = Math.floor(pct7);
            const level = (0, colors_1.levelFromPercentage)(floored);
            if (layout === 'normal') {
                const bar = theme.color((0, colors_1.buildProgressBar)(floored), level);
                const countdown = (0, colors_1.formatCountdown)(sevenDay.resets_at);
                parts.push(`7d ${bar} ${theme.color(`${floored}%`, level)} ${theme.dim(`${countdown} left`)}`);
            }
            else {
                parts.push(`7d ${theme.color(`${floored}%`, level)}`);
            }
        }
        return parts.join(theme.separator);
    },
};
