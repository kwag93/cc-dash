'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { modelWidget } = require('../../scripts/widgets/model');
const { createTheme } = require('../../scripts/themes');

const theme = createTheme('minimal', 'dot');

describe('modelWidget', () => {
  it('renders model name wrapped in the theme accent color', () => {
    const result = modelWidget.render({ model: { id: 'x', display_name: 'Opus 4.6' } }, theme);
    assert.ok(result !== null, 'result should not be null');
    assert.ok(result.includes('Opus 4.6'), 'result should contain display_name');
    assert.equal(result, theme.accent('[Opus 4.6]'));
  });

  it('returns null when data is empty object', () => {
    const result = modelWidget.render({}, theme);
    assert.strictEqual(result, null);
  });

  it('returns null when model has no display_name', () => {
    const result = modelWidget.render({ model: { id: 'x' } }, theme);
    assert.strictEqual(result, null);
  });
});
