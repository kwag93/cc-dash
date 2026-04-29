import { StatusLineData } from './types';

export function getCwd(data: StatusLineData): string | null {
  return data?.cwd || data?.workspace?.current_dir || null;
}

export function getTerminalWidth(): number | null {
  const env = parseInt(process.env.COLUMNS || '', 10);
  if (Number.isFinite(env) && env > 0) return env;

  if (process.stdout.isTTY && typeof process.stdout.columns === 'number' && process.stdout.columns > 0) {
    return process.stdout.columns;
  }

  return null;
}
