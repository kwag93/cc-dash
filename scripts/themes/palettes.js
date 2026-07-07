"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TRUECOLOR_THEME_NAMES = void 0;
exports.createTruecolorTheme = createTruecolorTheme;
const colors_1 = require("../colors");
const PALETTES = {
    catppuccin: { ok: '#a6e3a1', warn: '#f9e2af', critical: '#f38ba8', accent: '#89b4fa', dim: '#6c7086' },
    nord: { ok: '#a3be8c', warn: '#ebcb8b', critical: '#bf616a', accent: '#88c0d0', dim: '#4c566a' },
    tokyonight: { ok: '#9ece6a', warn: '#e0af68', critical: '#f7768e', accent: '#7aa2f7', dim: '#565f89' },
    gruvbox: { ok: '#b8bb26', warn: '#fabd2f', critical: '#fb4934', accent: '#83a598', dim: '#928374' },
};
exports.TRUECOLOR_THEME_NAMES = Object.keys(PALETTES);
function truecolorCode(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 0xff;
    const g = (n >> 8) & 0xff;
    const b = n & 0xff;
    return `\x1b[38;2;${r};${g};${b}m`;
}
function wrap(code, text) {
    return `${code}${text}${colors_1.RESET}`;
}
function createTruecolorTheme(name, separator) {
    const palette = PALETTES[name];
    if (!palette)
        return null;
    const codes = {
        ok: truecolorCode(palette.ok),
        warn: truecolorCode(palette.warn),
        critical: truecolorCode(palette.critical),
    };
    const accentCode = truecolorCode(palette.accent);
    const dimCode = truecolorCode(palette.dim);
    return {
        name,
        separator,
        color(text, level) {
            return wrap(codes[level], text);
        },
        dim(text) {
            return wrap(dimCode, text);
        },
        accent(text) {
            return wrap(accentCode, text);
        },
        accentBold(text) {
            return wrap(`\x1b[1m${accentCode}`, text);
        },
    };
}
