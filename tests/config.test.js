const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadConfig, DEFAULT_CONFIG } = require('../scripts/config');

test('returns DEFAULT_CONFIG when file does not exist', () => {
  const result = loadConfig('/nonexistent/path/to/cc-dash.json');
  assert.deepEqual(result, DEFAULT_CONFIG);
});

test('merges partial JSON with defaults via rawJson param', () => {
  const result = loadConfig(null, JSON.stringify({ theme: 'minimal', separator: 'pipe' }));
  assert.deepEqual(result, { ...DEFAULT_CONFIG, theme: 'minimal', separator: 'pipe' });
});

test('returns defaults for invalid JSON via rawJson param', () => {
  const result = loadConfig(null, 'not valid json {{{');
  assert.deepEqual(result, DEFAULT_CONFIG);
});
