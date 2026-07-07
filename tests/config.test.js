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

test('falls back to default layout for an invalid layout value', () => {
  const result = loadConfig(null, JSON.stringify({ layout: 'ultra-wide' }));
  assert.equal(result.layout, DEFAULT_CONFIG.layout);
});

test('falls back to default separator for an invalid separator value', () => {
  const result = loadConfig(null, JSON.stringify({ separator: 'tilde' }));
  assert.equal(result.separator, DEFAULT_CONFIG.separator);
});

test('falls back to default theme for an invalid theme value', () => {
  const result = loadConfig(null, JSON.stringify({ theme: 'not-a-theme' }));
  assert.equal(result.theme, DEFAULT_CONFIG.theme);
});

test('accepts each of the five documented theme names', () => {
  for (const theme of ['minimal', 'catppuccin', 'nord', 'tokyonight', 'gruvbox']) {
    const result = loadConfig(null, JSON.stringify({ theme }));
    assert.equal(result.theme, theme);
  }
});

test('falls back to default showCost for a non-boolean value', () => {
  const result = loadConfig(null, JSON.stringify({ showCost: 'yes' }));
  assert.equal(result.showCost, DEFAULT_CONFIG.showCost);
});

test('accepts an explicit showCost: false', () => {
  const result = loadConfig(null, JSON.stringify({ showCost: false }));
  assert.equal(result.showCost, false);
});

test('invalid values across the whole config fall back to defaults together', () => {
  const result = loadConfig(null, JSON.stringify({
    layout: 'bogus',
    theme: 'bogus',
    separator: 'bogus',
    showCost: 'bogus',
  }));
  assert.deepEqual(result, DEFAULT_CONFIG);
});
