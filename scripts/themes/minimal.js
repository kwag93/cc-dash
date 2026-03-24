"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMinimalTheme = createMinimalTheme;
const colors_1 = require("../colors");
const SEPARATORS = {
    dot: ' · ',
    pipe: ' │ ',
    space: '   ',
};
function createMinimalTheme(separator = 'dot') {
    return {
        name: 'minimal',
        separator: SEPARATORS[separator] || SEPARATORS.dot,
        color: colors_1.colorByLevel,
    };
}
