import { StatusLineData, Config, Theme } from './types';
import { modelWidget } from './widgets/model';
import { gitWidget } from './widgets/git';
import { cwdWidget } from './widgets/cwd';
import { contextWidget } from './widgets/context';
import { rateLimitWidget } from './widgets/rate-limit';
import { costWidget } from './widgets/cost';
import { createTheme } from './themes';
import { getTerminalWidth } from './utils';

const NARROW_THRESHOLD = 100;

export function render(data: StatusLineData, config: Config, widthOverride?: number | null): string {
  const theme = createTheme(config.theme, config.separator);
  const sep = theme.separator;
  const width = widthOverride !== undefined ? widthOverride : getTerminalWidth();
  const narrow = width != null && width < NARROW_THRESHOLD;
  const showCost = config.showCost !== false;

  if (config.layout === 'compact' || narrow) {
    return renderCompact(data, theme, sep, narrow, showCost);
  }
  return renderNormal(data, theme, sep, showCost);
}

function renderNormal(data: StatusLineData, theme: Theme, sep: string, showCost: boolean): string {
  const line1Parts = [
    modelWidget.render(data, theme),
    gitWidget.render(data, theme),
    cwdWidget.render(data, theme),
    contextWidget.render(data, theme),
    showCost ? costWidget.render(data, theme) : null,
  ].filter((p): p is string => p != null);

  const line2 = rateLimitWidget.render(data, theme, 'normal');

  const lines = [line1Parts.join(sep)];
  if (line2) lines.push(line2);
  return lines.join('\n');
}

function renderCompact(data: StatusLineData, theme: Theme, sep: string, narrow: boolean, showCost: boolean): string {
  const parts = [
    modelWidget.render(data, theme),
    gitWidget.render(data, theme),
    narrow ? null : cwdWidget.render(data, theme),
    contextWidget.render(data, theme),
    rateLimitWidget.render(data, theme, 'compact'),
    !narrow && showCost ? costWidget.render(data, theme) : null,
  ].filter((p): p is string => p != null);

  return parts.join(sep);
}
