'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { gitWidget } = require('../../scripts/widgets/git');

const theme = { name: 'minimal', separator: ' · ', color: (t, l) => t };

describe('gitWidget', () => {
  it('returns branch name in a git repo', () => {
    const data = { cwd: process.cwd() };
    const result = gitWidget.render(data, theme);
    assert.ok(result !== null, 'result should not be null');
    assert.ok(typeof result === 'string', 'result should be a string');
    assert.ok(result.length > 0, 'result should not be empty');
  });

  it('returns null for non-git directory', () => {
    const data = { cwd: '/tmp' };
    const result = gitWidget.render(data, theme);
    assert.strictEqual(result, null);
  });
});
