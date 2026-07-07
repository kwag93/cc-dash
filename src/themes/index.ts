import { Theme } from '../types';
import { createMinimalTheme } from './minimal';
import { createTruecolorTheme, TRUECOLOR_THEME_NAMES } from './palettes';
import { resolveSeparator } from './separators';

export const THEME_NAMES = ['minimal', ...TRUECOLOR_THEME_NAMES];

export function createTheme(name: string | undefined, separatorKey: string | undefined): Theme {
  const separator = resolveSeparator(separatorKey);
  const truecolor = name ? createTruecolorTheme(name, separator) : null;
  return truecolor || createMinimalTheme(separator);
}

export { createMinimalTheme, createTruecolorTheme };
