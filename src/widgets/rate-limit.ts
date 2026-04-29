import { StatusLineData, Theme } from '../types';
import { colorByLevel, levelFromPercentage, buildProgressBar, formatCountdown, dim } from '../colors';

export const rateLimitWidget = {
  name: 'rate-limit',

  render(data: StatusLineData, theme: Theme, layout: 'normal' | 'compact' = 'normal'): string | null {
    const fiveHour = data?.rate_limits?.five_hour;
    const sevenDay = data?.rate_limits?.seven_day;

    if (!fiveHour && !sevenDay) {
      if (layout === 'compact') return null;
      return `5h ${dim('--')} ${theme.separator} 7d ${dim('--')}`;
    }

    const parts: string[] = [];

    if (fiveHour) {
      const pct5 = Math.floor(fiveHour.used_percentage);
      const level = levelFromPercentage(pct5);
      if (layout === 'normal') {
        const bar = colorByLevel(buildProgressBar(pct5), level);
        const countdown = formatCountdown(fiveHour.resets_at);
        parts.push(`5h ${bar} ${colorByLevel(`${pct5}%`, level)} ${dim(`${countdown} left`)}`);
      } else {
        const countdown = formatCountdown(fiveHour.resets_at);
        parts.push(`5h ${colorByLevel(`${pct5}%`, level)} ${dim(countdown)}`);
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

    return parts.join(` ${theme.separator} `);
  },
};
