'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { costWidget, formatCost } = require('../../scripts/widgets/cost');
const { stripAnsi } = require('../../scripts/colors');
const { createTheme } = require('../../scripts/themes');

const theme = createTheme('minimal', 'dot');

describe('formatCost', () => {
  it('renders two decimals under $10', () => {
    assert.equal(formatCost(0.42), '$0.42');
    assert.equal(formatCost(5), '$5.00');
    assert.equal(formatCost(9.99), '$9.99');
  });

  it('renders one decimal from $10 up to $100', () => {
    assert.equal(formatCost(10), '$10.0');
    assert.equal(formatCost(42.5), '$42.5');
    assert.equal(formatCost(99), '$99.0');
  });

  it('renders whole dollars at $100 and above', () => {
    assert.equal(formatCost(100), '$100');
    assert.equal(formatCost(250.7), '$251');
  });
});

describe('costWidget', () => {
  it('returns null when cost is absent', () => {
    assert.equal(costWidget.render({}, theme), null);
  });

  it('returns null when total_cost_usd is 0', () => {
    assert.equal(costWidget.render({ cost: { total_cost_usd: 0 } }, theme), null);
  });

  it('returns null when total_cost_usd is negative', () => {
    assert.equal(costWidget.render({ cost: { total_cost_usd: -1 } }, theme), null);
  });

  it('returns null when total_cost_usd is not a finite number', () => {
    assert.equal(costWidget.render({ cost: { total_cost_usd: NaN } }, theme), null);
    assert.equal(costWidget.render({ cost: { total_cost_usd: undefined } }, theme), null);
    assert.equal(costWidget.render({ cost: { total_cost_usd: 'oops' } }, theme), null);
  });

  it('renders a dim-styled dollar figure when cost is present', () => {
    const result = costWidget.render({ cost: { total_cost_usd: 0.42 } }, theme);
    assert.equal(stripAnsi(result), '$0.42');
    assert.equal(result, theme.dim('$0.42'));
  });
});
