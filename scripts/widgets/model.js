"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.modelWidget = void 0;
exports.modelWidget = {
    name: 'model',
    render(data, theme) {
        const name = data?.model?.display_name;
        if (!name)
            return null;
        return theme.accent(`[${name}]`);
    },
};
