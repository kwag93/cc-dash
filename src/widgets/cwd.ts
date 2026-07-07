import * as os from 'os';
import { Widget, StatusLineData, Theme } from '../types';
import { getCwd } from '../utils';

const HOME = os.homedir() || '';

export function shortenCwd(cwd: string, home: string): string {
  if (home && (cwd === home || cwd.startsWith(home + '/'))) {
    return '~' + cwd.slice(home.length);
  }
  return cwd;
}

export const cwdWidget: Widget = {
  name: 'cwd',
  render(data: StatusLineData, theme: Theme): string | null {
    const cwd = getCwd(data);
    if (!cwd) return null;
    const shortened = shortenCwd(cwd, HOME);

    const lastSlash = shortened.lastIndexOf('/');
    if (lastSlash < 0 || shortened === '~') {
      return theme.accentBold(shortened);
    }

    const parent = shortened.slice(0, lastSlash + 1);
    const base = shortened.slice(lastSlash + 1);
    return `${theme.accent(parent)}${theme.accentBold(base)}`;
  },
};
