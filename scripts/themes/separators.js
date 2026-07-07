"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SEPARATORS = void 0;
exports.resolveSeparator = resolveSeparator;
exports.SEPARATORS = {
    dot: ' · ',
    pipe: ' │ ',
    space: '   ',
};
function resolveSeparator(key) {
    return (key && exports.SEPARATORS[key]) || exports.SEPARATORS.dot;
}
