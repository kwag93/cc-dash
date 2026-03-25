import { Widget, StatusLineData, Theme } from '../types';
import { RESET } from '../colors';
import { getCwd } from '../utils';

const CYAN = '\x1b[38;5;31m';
const CYAN_BOLD = '\x1b[1;38;5;39m';
const HOME = process.env.HOME || '';

export const cwdWidget: Widget = {
  name: 'cwd',
  render(data: StatusLineData, _theme: Theme): string | null {
    const cwd = getCwd(data);
    if (!cwd) return null;
    const shortened = HOME && cwd.startsWith(HOME)
      ? '~' + cwd.slice(HOME.length)
      : cwd;

    const lastSlash = shortened.lastIndexOf('/');
    if (lastSlash < 0 || shortened === '~') {
      return `${CYAN_BOLD}${shortened}${RESET}`;
    }

    const parent = shortened.slice(0, lastSlash + 1);
    const base = shortened.slice(lastSlash + 1);
    return `${CYAN}${parent}${RESET}${CYAN_BOLD}${base}${RESET}`;
  },
};
