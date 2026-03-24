import { Widget, StatusLineData, Theme } from '../types';
import { cyan } from '../colors';

export const modelWidget: Widget = {
  name: 'model',
  render(data: StatusLineData, theme: Theme): string | null {
    const name = data?.model?.display_name;
    if (!name) return null;
    return cyan(`[${name}]`);
  },
};
