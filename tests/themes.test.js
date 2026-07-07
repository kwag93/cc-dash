'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { createTheme, THEME_NAMES } = require('../scripts/themes');

describe('separator mapping', () => {
  it('maps dot/pipe/space keys to their literal separators', () => {
    assert.equal(createTheme('minimal', 'dot').separator, ' · ');
    assert.equal(createTheme('minimal', 'pipe').separator, ' │ ');
    assert.equal(createTheme('minimal', 'space').separator, '   ');
  });

  it('falls back to dot for an invalid or missing separator key', () => {
    assert.equal(createTheme('minimal', 'nonsense').separator, ' · ');
    assert.equal(createTheme('minimal', undefined).separator, ' · ');
  });

  it('applies the chosen separator to every theme, not just minimal', () => {
    assert.equal(createTheme('nord', 'pipe').separator, ' │ ');
  });
});

describe('theme catalog', () => {
  it('exposes exactly the five documented theme names', () => {
    assert.deepEqual([...THEME_NAMES].sort(), ['catppuccin', 'gruvbox', 'minimal', 'nord', 'tokyonight']);
  });

  it('falls back to the minimal theme for an unknown theme name', () => {
    const theme = createTheme('does-not-exist', 'dot');
    assert.equal(theme.name, 'minimal');
  });

  for (const name of ['catppuccin', 'nord', 'tokyonight', 'gruvbox']) {
    it(`${name} emits 24-bit truecolor escape codes for every theme method`, () => {
      const theme = createTheme(name, 'dot');
      assert.equal(theme.name, name);
      assert.match(theme.color('x', 'ok'), /\x1b\[38;2;\d{1,3};\d{1,3};\d{1,3}mx\x1b\[0m/);
      assert.match(theme.color('x', 'warn'), /\x1b\[38;2;\d{1,3};\d{1,3};\d{1,3}mx\x1b\[0m/);
      assert.match(theme.color('x', 'critical'), /\x1b\[38;2;\d{1,3};\d{1,3};\d{1,3}mx\x1b\[0m/);
      assert.match(theme.dim('x'), /\x1b\[38;2;\d{1,3};\d{1,3};\d{1,3}mx\x1b\[0m/);
      assert.match(theme.accent('x'), /\x1b\[38;2;\d{1,3};\d{1,3};\d{1,3}mx\x1b\[0m/);
      assert.match(theme.accentBold('x'), /\x1b\[1m\x1b\[38;2;\d{1,3};\d{1,3};\d{1,3}mx\x1b\[0m/);
    });
  }
});

describe('minimal theme output is unchanged from pre-1.2.0 behavior', () => {
  const theme = createTheme('minimal', 'dot');

  it('uses basic ANSI 32/33/31 for ok/warn/critical', () => {
    assert.equal(theme.color('x', 'ok'), '\x1b[32mx\x1b[0m');
    assert.equal(theme.color('x', 'warn'), '\x1b[33mx\x1b[0m');
    assert.equal(theme.color('x', 'critical'), '\x1b[31mx\x1b[0m');
  });

  it('uses \\x1b[2m for dim', () => {
    assert.equal(theme.dim('x'), '\x1b[2mx\x1b[0m');
  });

  it('keeps cwd\'s historical 256-color codes for accent/accentBold', () => {
    assert.equal(theme.accent('x'), '\x1b[38;5;31mx\x1b[0m');
    assert.equal(theme.accentBold('x'), '\x1b[1;38;5;39mx\x1b[0m');
  });
});
