import { Widget, StatusLineData, Theme } from '../types';
import { levelFromPercentage } from '../colors';

export const contextWidget: Widget = {
  name: 'context',
  render(data: StatusLineData, theme: Theme): string | null {
    const raw = data?.context_window?.used_percentage;
    if (typeof raw !== 'number' || !Number.isFinite(raw)) {
      return theme.dim('ctx --');
    }
    const pct = Math.floor(Math.min(100, Math.max(0, raw)));
    const level = levelFromPercentage(pct);
    return theme.color(`ctx ${pct}%`, level);
  },
};
