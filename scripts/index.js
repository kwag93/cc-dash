"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const renderer_1 = require("./renderer");
const config_1 = require("./config");
function readStdin() {
    return new Promise((resolve) => {
        let data = '';
        process.stdin.setEncoding('utf-8');
        process.stdin.on('data', (chunk) => { data += chunk; });
        process.stdin.on('end', () => resolve(data));
        setTimeout(() => resolve(data), 500);
    });
}
async function main() {
    try {
        const input = await readStdin();
        const data = JSON.parse(input);
        const config = (0, config_1.loadConfig)();
        const output = (0, renderer_1.render)(data, config);
        process.stdout.write(output);
    }
    catch {
        process.stdout.write('[cc-dash] waiting...');
    }
}
main();
