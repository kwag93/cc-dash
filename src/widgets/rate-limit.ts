import { StatusLineData, Theme, RateLimitEntry } from '../types';
import { levelFromPercentage, buildProgressBar, formatCountdown } from '../colors';

function finitePercentage(entry?: RateLimitEntry): number | null {
  if (!entry) return null;
  const pct = entry.used_percentage;
  return typeof pct === 'number' && Number.isFinite(pct) ? pct : null;
}

export const rateLimitWidget = {
  name: 'rate-limit',

  render(data: StatusLineData, theme: Theme, layout: 'normal' | 'compact' = 'normal'): string | null {
    const fiveHour = data?.rate_limits?.five_hour;
    const sevenDay = data?.rate_limits?.seven_day;

    const pct5 = finitePercentage(fiveHour);
    const pct7 = finitePercentage(sevenDay);

    if (pct5 == null && pct7 == null) {
      if (layout === 'compact') return null;
      return `5h ${theme.dim('--')}${theme.separator}7d ${theme.dim('--')}`;
    }

    const parts: string[] = [];

    if (pct5 != null) {
      const floored = Math.floor(pct5);
      const level = levelFromPercentage(floored);
      const countdown = formatCountdown(fiveHour!.resets_at);
      if (layout === 'normal') {
        const bar = theme.color(buildProgressBar(floored), level);
        parts.push(`5h ${bar} ${theme.color(`${floored}%`, level)} ${theme.dim(`${countdown} left`)}`);
      } else {
        parts.push(`5h ${theme.color(`${floored}%`, level)} ${theme.dim(countdown)}`);
      }
    }

    if (pct7 != null) {
      const floored = Math.floor(pct7);
      const level = levelFromPercentage(floored);
      if (layout === 'normal') {
        const bar = theme.color(buildProgressBar(floored), level);
        const countdown = formatCountdown(sevenDay!.resets_at);
        parts.push(`7d ${bar} ${theme.color(`${floored}%`, level)} ${theme.dim(`${countdown} left`)}`);
      } else {
        parts.push(`7d ${theme.color(`${floored}%`, level)}`);
      }
    }

    return parts.join(theme.separator);
  },
};
