export const SEPARATORS: Record<string, string> = {
  dot: ' · ',
  pipe: ' │ ',
  space: '   ',
};

export function resolveSeparator(key?: string): string {
  return (key && SEPARATORS[key]) || SEPARATORS.dot;
}
