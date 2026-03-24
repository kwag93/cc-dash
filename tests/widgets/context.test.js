const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { contextWidget } = require('../../scripts/widgets/context');
const { stripAnsi } = require('../../scripts/colors');

const theme = { name: 'minimal', separator: ' · ', color: (t, l) => t };

describe('contextWidget', () => {
  it('renders correct percentage when used_percentage is 58', () => {
    const data = { context_window: { used_percentage: 58 } };
    const result = contextWidget.render(data, theme);
    assert.ok(stripAnsi(result).includes('ctx 58%'));
  });

  it('renders ctx 0% when used_percentage is null', () => {
    const data = { context_window: { used_percentage: null } };
    const result = contextWidget.render(data, theme);
    assert.ok(stripAnsi(result).includes('ctx 0%'));
  });

  it('renders red (critical) color when used_percentage is 85', () => {
    const data = { context_window: { used_percentage: 85 } };
    const result = contextWidget.render(data, theme);
    assert.ok(result.includes('\x1b[31m'));
  });

  it('renders green (ok) color when used_percentage is 30', () => {
    const data = { context_window: { used_percentage: 30 } };
    const result = contextWidget.render(data, theme);
    assert.ok(result.includes('\x1b[32m'));
  });
});
