import { render } from './renderer';
import { loadConfig } from './config';
import { StatusLineData } from './types';

function readStdin(): Promise<string> {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf-8');
    process.stdin.on('data', (chunk) => { data += chunk; });
    process.stdin.on('end', () => resolve(data));
    setTimeout(() => resolve(data), 500);
  });
}

async function main(): Promise<void> {
  try {
    const input = await readStdin();
    const data: StatusLineData = JSON.parse(input);
    const config = loadConfig();
    const output = render(data, config);
    process.stdout.write(output);
  } catch {
    process.stdout.write('[cc-dash] waiting...');
  }
}

main();
