"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cwdWidget = void 0;
const colors_1 = require("../colors");
const utils_1 = require("../utils");
const CYAN = '\x1b[38;5;31m';
const CYAN_BOLD = '\x1b[1;38;5;39m';
const HOME = process.env.HOME || '';
exports.cwdWidget = {
    name: 'cwd',
    render(data, _theme) {
        const cwd = (0, utils_1.getCwd)(data);
        if (!cwd)
            return null;
        const shortened = HOME && cwd.startsWith(HOME)
            ? '~' + cwd.slice(HOME.length)
            : cwd;
        const lastSlash = shortened.lastIndexOf('/');
        if (lastSlash < 0 || shortened === '~') {
            return `${CYAN_BOLD}${shortened}${colors_1.RESET}`;
        }
        const parent = shortened.slice(0, lastSlash + 1);
        const base = shortened.slice(lastSlash + 1);
        return `${CYAN}${parent}${colors_1.RESET}${CYAN_BOLD}${base}${colors_1.RESET}`;
    },
};
