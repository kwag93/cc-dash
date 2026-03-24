import { Widget, StatusLineData, Theme } from '../types';
import { colorByLevel, levelFromPercentage } from '../colors';

export const contextWidget: Widget = {
  name: 'context',
  render(data: StatusLineData, theme: Theme): string | null {
    const pct = Math.floor(data?.context_window?.used_percentage ?? 0);
    const level = levelFromPercentage(pct);
    return colorByLevel(`ctx ${pct}%`, level);
  },
};
