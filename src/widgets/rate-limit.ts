import { StatusLineData, Theme } from '../types';
import { colorByLevel, levelFromPercentage, getStatusIcon, buildProgressBar, formatCountdown, dim } from '../colors';

export const rateLimitWidget = {
  name: 'rate-limit',

  render(data: StatusLineData, theme: Theme, layout: 'normal' | 'compact' = 'normal'): string | null {
    const fiveHour = data?.rate_limits?.five_hour;
    const sevenDay = data?.rate_limits?.seven_day;

    if (!fiveHour && !sevenDay) {
      if (layout === 'compact') return null;
      return `☕ 5h ${dim('--')} ${theme.separator} 7d ${dim('--')}`;
    }

    const fivePct = fiveHour ? Math.floor(fiveHour.used_percentage) : null;
    const icon = fivePct != null ? getStatusIcon(fivePct, fiveHour?.resets_at) : '☕';

    const parts: string[] = [];

    if (fiveHour && fivePct != null) {
      const level = levelFromPercentage(fivePct);
      if (layout === 'normal') {
        const bar = colorByLevel(buildProgressBar(fivePct), level);
        const countdown = formatCountdown(fiveHour.resets_at);
        parts.push(`${icon} 5h ${bar} ${colorByLevel(`${fivePct}%`, level)} ${dim(`${countdown} left`)}`);
      } else {
        const countdown = formatCountdown(fiveHour.resets_at);
        parts.push(`${icon} 5h ${colorByLevel(`${fivePct}%`, level)} ${dim(countdown)}`);
      }
    }

    if (sevenDay) {
      const pct7 = Math.floor(sevenDay.used_percentage);
      const level = levelFromPercentage(pct7);
      if (layout === 'normal') {
        const bar = colorByLevel(buildProgressBar(pct7), level);
        const countdown = formatCountdown(sevenDay.resets_at);
        parts.push(`7d ${bar} ${colorByLevel(`${pct7}%`, level)} ${dim(`${countdown} left`)}`);
      } else {
        parts.push(`7d ${colorByLevel(`${pct7}%`, level)}`);
      }
    }

    const result = parts.join(` ${theme.separator} `);

    // When five_hour is absent, prepend the icon to the output
    if (!fiveHour && result) {
      return `${icon} ${result}`;
    }

    return result;
  },
};
