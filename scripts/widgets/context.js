"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contextWidget = void 0;
const colors_1 = require("../colors");
exports.contextWidget = {
    name: 'context',
    render(data, theme) {
        const raw = data?.context_window?.used_percentage;
        if (typeof raw !== 'number' || !Number.isFinite(raw)) {
            return theme.dim('ctx --');
        }
        const pct = Math.floor(Math.min(100, Math.max(0, raw)));
        const level = (0, colors_1.levelFromPercentage)(pct);
        return theme.color(`ctx ${pct}%`, level);
    },
};
