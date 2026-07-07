import { Widget, StatusLineData, Theme } from '../types';

export const modelWidget: Widget = {
  name: 'model',
  render(data: StatusLineData, theme: Theme): string | null {
    const name = data?.model?.display_name;
    if (!name) return null;
    return theme.accent(`[${name}]`);
  },
};
