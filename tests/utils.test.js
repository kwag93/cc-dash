'use strict';

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { getCwd, getTerminalWidth } = require('../scripts/utils');

describe('getCwd', () => {
  it('prefers data.cwd over workspace.current_dir', () => {
    const result = getCwd({ cwd: '/a', workspace: { current_dir: '/b' } });
    assert.equal(result, '/a');
  });

  it('falls back to workspace.current_dir', () => {
    const result = getCwd({ workspace: { current_dir: '/b' } });
    assert.equal(result, '/b');
  });

  it('returns null when neither is set', () => {
    assert.equal(getCwd({}), null);
    assert.equal(getCwd({ workspace: {} }), null);
  });
});

describe('getTerminalWidth', () => {
  let originalColumns;

  beforeEach(() => {
    originalColumns = process.env.COLUMNS;
  });

  afterEach(() => {
    if (originalColumns === undefined) delete process.env.COLUMNS;
    else process.env.COLUMNS = originalColumns;
  });

  it('returns parsed COLUMNS env when valid', () => {
    process.env.COLUMNS = '142';
    assert.equal(getTerminalWidth(), 142);
  });

  it('skips COLUMNS when value is non-numeric', () => {
    process.env.COLUMNS = 'abc';
    const result = getTerminalWidth();
    assert.ok(result === null || (typeof result === 'number' && result > 0),
      'should fall through to other detection or return null');
  });

  it('skips COLUMNS when value is zero or negative', () => {
    process.env.COLUMNS = '0';
    const r1 = getTerminalWidth();
    process.env.COLUMNS = '-5';
    const r2 = getTerminalWidth();
    for (const r of [r1, r2]) {
      assert.ok(r === null || (typeof r === 'number' && r > 0),
        'invalid COLUMNS should not be returned as width');
    }
  });

  it('returns a positive number or null', () => {
    delete process.env.COLUMNS;
    const result = getTerminalWidth();
    assert.ok(result === null || (typeof result === 'number' && result > 0));
  });
});
