"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTruecolorTheme = exports.createMinimalTheme = exports.THEME_NAMES = void 0;
exports.createTheme = createTheme;
const minimal_1 = require("./minimal");
Object.defineProperty(exports, "createMinimalTheme", { enumerable: true, get: function () { return minimal_1.createMinimalTheme; } });
const palettes_1 = require("./palettes");
Object.defineProperty(exports, "createTruecolorTheme", { enumerable: true, get: function () { return palettes_1.createTruecolorTheme; } });
const separators_1 = require("./separators");
exports.THEME_NAMES = ['minimal', ...palettes_1.TRUECOLOR_THEME_NAMES];
function createTheme(name, separatorKey) {
    const separator = (0, separators_1.resolveSeparator)(separatorKey);
    const truecolor = name ? (0, palettes_1.createTruecolorTheme)(name, separator) : null;
    return truecolor || (0, minimal_1.createMinimalTheme)(separator);
}
