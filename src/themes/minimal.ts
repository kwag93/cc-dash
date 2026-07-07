import { Theme } from '../types';
import { colorByLevel, dim, RESET } from '../colors';

const ACCENT = '\x1b[38;5;31m';
const ACCENT_BOLD = '\x1b[1;38;5;39m';

export function createMinimalTheme(separator: string): Theme {
  return {
    name: 'minimal',
    separator,
    color: colorByLevel,
    dim,
    accent(text: string): string {
      return `${ACCENT}${text}${RESET}`;
    },
    accentBold(text: string): string {
      return `${ACCENT_BOLD}${text}${RESET}`;
    },
  };
}
