"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contextWidget = void 0;
const colors_1 = require("../colors");
exports.contextWidget = {
    name: 'context',
    render(data, theme) {
        const pct = Math.floor(data?.context_window?.used_percentage ?? 0);
        const level = (0, colors_1.levelFromPercentage)(pct);
        return (0, colors_1.colorByLevel)(`ctx ${pct}%`, level);
    },
};
