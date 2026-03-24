"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.modelWidget = void 0;
const colors_1 = require("../colors");
exports.modelWidget = {
    name: 'model',
    render(data, theme) {
        const name = data?.model?.display_name;
        if (!name)
            return null;
        return (0, colors_1.cyan)(`[${name}]`);
    },
};
