"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimitWidget = void 0;
const colors_1 = require("../colors");
exports.rateLimitWidget = {
    name: 'rate-limit',
    render(data, theme, layout = 'normal') {
        const fiveHour = data?.rate_limits?.five_hour;
        const sevenDay = data?.rate_limits?.seven_day;
        if (!fiveHour && !sevenDay) {
            if (layout === 'compact')
                return null;
            return `5h ${(0, colors_1.dim)('--')} ${theme.separator} 7d ${(0, colors_1.dim)('--')}`;
        }
        const parts = [];
        if (fiveHour) {
            const pct5 = Math.floor(fiveHour.used_percentage);
            const level = (0, colors_1.levelFromPercentage)(pct5);
            if (layout === 'normal') {
                const bar = (0, colors_1.colorByLevel)((0, colors_1.buildProgressBar)(pct5), level);
                const countdown = (0, colors_1.formatCountdown)(fiveHour.resets_at);
                parts.push(`5h ${bar} ${(0, colors_1.colorByLevel)(`${pct5}%`, level)} ${(0, colors_1.dim)(`${countdown} left`)}`);
            }
            else {
                const countdown = (0, colors_1.formatCountdown)(fiveHour.resets_at);
                parts.push(`5h ${(0, colors_1.colorByLevel)(`${pct5}%`, level)} ${(0, colors_1.dim)(countdown)}`);
            }
        }
        if (sevenDay) {
            const pct7 = Math.floor(sevenDay.used_percentage);
            const level = (0, colors_1.levelFromPercentage)(pct7);
            if (layout === 'normal') {
                const bar = (0, colors_1.colorByLevel)((0, colors_1.buildProgressBar)(pct7), level);
                const countdown = (0, colors_1.formatCountdown)(sevenDay.resets_at);
                parts.push(`7d ${bar} ${(0, colors_1.colorByLevel)(`${pct7}%`, level)} ${(0, colors_1.dim)(`${countdown} left`)}`);
            }
            else {
                parts.push(`7d ${(0, colors_1.colorByLevel)(`${pct7}%`, level)}`);
            }
        }
        return parts.join(` ${theme.separator} `);
    },
};
