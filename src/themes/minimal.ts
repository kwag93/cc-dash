import { Theme, ColorLevel } from '../types';
import { colorByLevel } from '../colors';

const SEPARATORS: Record<string, string> = {
  dot: ' · ',
  pipe: ' │ ',
  space: '   ',
};

export function createMinimalTheme(separator: string = 'dot'): Theme {
  return {
    name: 'minimal',
    separator: SEPARATORS[separator] || SEPARATORS.dot,
    color: colorByLevel,
  };
}
