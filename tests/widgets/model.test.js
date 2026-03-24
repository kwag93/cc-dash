'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { modelWidget } = require('../../scripts/widgets/model');

const theme = { name: 'minimal', separator: ' · ', color: (t, l) => t };

describe('modelWidget', () => {
  it('renders model name wrapped in cyan brackets', () => {
    const result = modelWidget.render({ model: { id: 'x', display_name: 'Opus 4.6' } }, theme);
    assert.ok(result !== null, 'result should not be null');
    assert.ok(result.includes('Opus 4.6'), 'result should contain display_name');
    assert.ok(result.includes('\x1b[36m'), 'result should contain cyan ANSI code');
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
