"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.costWidget = void 0;
exports.formatCost = formatCost;
function formatCost(amount) {
    if (amount >= 100)
        return `$${Math.round(amount)}`;
    if (amount >= 10)
        return `$${amount.toFixed(1)}`;
    return `$${amount.toFixed(2)}`;
}
exports.costWidget = {
    name: 'cost',
    render(data, theme) {
        const amount = data?.cost?.total_cost_usd;
        if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0)
            return null;
        return theme.dim(formatCost(amount));
    },
};
