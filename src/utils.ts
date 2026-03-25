import { StatusLineData } from './types';

export function getCwd(data: StatusLineData): string | null {
  return data?.cwd || data?.workspace?.current_dir || null;
}
