"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMinimalTheme = createMinimalTheme;
const colors_1 = require("../colors");
const ACCENT = '\x1b[38;5;31m';
const ACCENT_BOLD = '\x1b[1;38;5;39m';
function createMinimalTheme(separator) {
    return {
        name: 'minimal',
        separator,
        color: colors_1.colorByLevel,
        dim: colors_1.dim,
        accent(text) {
            return `${ACCENT}${text}${colors_1.RESET}`;
        },
        accentBold(text) {
            return `${ACCENT_BOLD}${text}${colors_1.RESET}`;
        },
    };
}
