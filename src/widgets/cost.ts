import { Widget, StatusLineData, Theme } from '../types';

export function formatCost(amount: number): string {
  if (amount >= 100) return `$${Math.round(amount)}`;
  if (amount >= 10) return `$${amount.toFixed(1)}`;
  return `$${amount.toFixed(2)}`;
}

export const costWidget: Widget = {
  name: 'cost',
  render(data: StatusLineData, theme: Theme): string | null {
    const amount = data?.cost?.total_cost_usd;
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) return null;
    return theme.dim(formatCost(amount));
  },
};
