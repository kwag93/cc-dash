const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { contextWidget } = require('../../scripts/widgets/context');
const { stripAnsi } = require('../../scripts/colors');
const { createTheme } = require('../../scripts/themes');

const theme = createTheme('minimal', 'dot');

describe('contextWidget', () => {
  it('renders correct percentage when used_percentage is 58', () => {
    const data = { context_window: { used_percentage: 58 } };
    const result = contextWidget.render(data, theme);
    assert.ok(stripAnsi(result).includes('ctx 58%'));
  });

  it('renders ctx -- (dim) when used_percentage is null', () => {
    const data = { context_window: { used_percentage: null } };
    const result = contextWidget.render(data, theme);
    assert.equal(stripAnsi(result), 'ctx --');
    assert.ok(result.includes('\x1b[2m'), 'should use dim styling');
  });

  it('renders ctx -- when used_percentage is undefined', () => {
    const result = contextWidget.render({ context_window: {} }, theme);
    assert.equal(stripAnsi(result), 'ctx --');
  });

  it('renders ctx -- when used_percentage is NaN', () => {
    const data = { context_window: { used_percentage: NaN } };
    const result = contextWidget.render(data, theme);
    assert.equal(stripAnsi(result), 'ctx --');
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

  it('clamps values above 100 to 100', () => {
    const data = { context_window: { used_percentage: 150 } };
    const result = contextWidget.render(data, theme);
    assert.ok(stripAnsi(result).includes('ctx 100%'));
  });

  it('clamps negative values to 0', () => {
    const data = { context_window: { used_percentage: -20 } };
    const result = contextWidget.render(data, theme);
    assert.ok(stripAnsi(result).includes('ctx 0%'));
  });
});
