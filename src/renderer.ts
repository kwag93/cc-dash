import { StatusLineData, Config } from './types';
import { modelWidget } from './widgets/model';
import { gitWidget } from './widgets/git';
import { cwdWidget } from './widgets/cwd';
import { contextWidget } from './widgets/context';
import { rateLimitWidget } from './widgets/rate-limit';
import { createMinimalTheme } from './themes/minimal';

export function render(data: StatusLineData, config: Config): string {
  const theme = createMinimalTheme(config.separator);
  const sep = theme.separator;

  if (config.layout === 'compact') {
    return renderCompact(data, theme, sep);
  }
  return renderNormal(data, theme, sep);
}

function renderNormal(data: any, theme: any, sep: string): string {
  // Line 1: [Model] · Branch · cwd · ctx N%
  const line1Parts = [
    modelWidget.render(data, theme),
    gitWidget.render(data, theme),
    cwdWidget.render(data, theme),
    contextWidget.render(data, theme),
  ].filter((p): p is string => p != null);

  // Line 2: {icon} 5h bar% left · 7d bar% left
  const line2 = rateLimitWidget.render(data, theme, 'normal');

  const lines = [line1Parts.join(sep)];
  if (line2) lines.push(line2);
  return lines.join('\n');
}

function renderCompact(data: any, theme: any, sep: string): string {
  const parts = [
    modelWidget.render(data, theme),
    gitWidget.render(data, theme),
    cwdWidget.render(data, theme),
    contextWidget.render(data, theme),
    rateLimitWidget.render(data, theme, 'compact'),
  ].filter((p): p is string => p != null);

  return parts.join(sep);
}
