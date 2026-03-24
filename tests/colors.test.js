const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  colorByLevel,
  dim,
  cyan,
  levelFromPercentage,
  getStatusIcon,
  stripAnsi,
  formatCountdown,
  buildProgressBar,
} = require('../scripts/colors');

describe('colorByLevel', () => {
  it('wraps text in green for ok', () => {
    assert.equal(colorByLevel('hi', 'ok'), '\x1b[32mhi\x1b[0m');
  });

  it('wraps text in yellow for warn', () => {
    assert.equal(colorByLevel('hi', 'warn'), '\x1b[33mhi\x1b[0m');
  });

  it('wraps text in red for critical', () => {
    assert.equal(colorByLevel('hi', 'critical'), '\x1b[31mhi\x1b[0m');
  });

  it('handles empty string', () => {
    assert.equal(colorByLevel('', 'ok'), '\x1b[32m\x1b[0m');
  });
});

describe('dim', () => {
  it('wraps text in dim', () => {
    assert.equal(dim('hello'), '\x1b[2mhello\x1b[0m');
  });
});

describe('cyan', () => {
  it('wraps text in cyan', () => {
    assert.equal(cyan('hello'), '\x1b[36mhello\x1b[0m');
  });
});

describe('levelFromPercentage', () => {
  it('returns ok for 0', () => {
    assert.equal(levelFromPercentage(0), 'ok');
  });

  it('returns ok for 49', () => {
    assert.equal(levelFromPercentage(49), 'ok');
  });

  it('returns warn for 50', () => {
    assert.equal(levelFromPercentage(50), 'warn');
  });

  it('returns warn for 79', () => {
    assert.equal(levelFromPercentage(79), 'warn');
  });

  it('returns critical for 80', () => {
    assert.equal(levelFromPercentage(80), 'critical');
  });

  it('returns critical for 100', () => {
    assert.equal(levelFromPercentage(100), 'critical');
  });
});

describe('getStatusIcon', () => {
  it('returns coffee for 0-25%', () => {
    assert.equal(getStatusIcon(0), '\u2615');
    assert.equal(getStatusIcon(25), '\u2615');
  });

  it('returns hourglass for 26-50%', () => {
    assert.equal(getStatusIcon(26), '\u231b');
    assert.equal(getStatusIcon(50), '\u231b');
  });

  it('returns lightning for 51-75%', () => {
    assert.equal(getStatusIcon(51), '\u26a1');
    assert.equal(getStatusIcon(75), '\u26a1');
  });

  it('returns fire for 76-89%', () => {
    assert.equal(getStatusIcon(76), '\ud83d\udd25');
    assert.equal(getStatusIcon(89), '\ud83d\udd25');
  });

  it('returns siren for 90%+', () => {
    assert.equal(getStatusIcon(90), '\ud83d\udea8');
    assert.equal(getStatusIcon(100), '\ud83d\udea8');
  });

  it('returns alarm clock when resetsAt is within 30 minutes', () => {
    const now = Math.floor(Date.now() / 1000);
    const soon = now + 1000; // ~16 min from now
    assert.equal(getStatusIcon(10, soon), '\u23f0');
  });

  it('does not return alarm clock when resetsAt is beyond 30 minutes', () => {
    const now = Math.floor(Date.now() / 1000);
    const later = now + 3600; // 1 hour from now
    assert.notEqual(getStatusIcon(10, later), '\u23f0');
    assert.equal(getStatusIcon(10, later), '\u2615');
  });

  it('does not return alarm clock when resetsAt is in the past', () => {
    const now = Math.floor(Date.now() / 1000);
    const past = now - 100;
    assert.notEqual(getStatusIcon(50, past), '\u23f0');
  });
});

describe('stripAnsi', () => {
  it('removes ANSI escape codes', () => {
    assert.equal(stripAnsi('\x1b[32mhello\x1b[0m'), 'hello');
  });

  it('removes multiple ANSI codes', () => {
    assert.equal(stripAnsi('\x1b[2m\x1b[31mhi\x1b[0m'), 'hi');
  });

  it('returns plain text unchanged', () => {
    assert.equal(stripAnsi('hello'), 'hello');
  });

  it('handles empty string', () => {
    assert.equal(stripAnsi(''), '');
  });
});

describe('formatCountdown', () => {
  it('formats hours and minutes', () => {
    const now = Math.floor(Date.now() / 1000);
    const target = now + 2 * 3600 + 14 * 60;
    assert.equal(formatCountdown(target), '2h14m');
  });

  it('formats days and hours', () => {
    const now = Math.floor(Date.now() / 1000);
    const target = now + 5 * 86400 + 2 * 3600;
    assert.equal(formatCountdown(target), '5d2h');
  });

  it('formats minutes only', () => {
    const now = Math.floor(Date.now() / 1000);
    const target = now + 45 * 60;
    assert.equal(formatCountdown(target), '45m');
  });

  it('formats exactly 1 hour as 1h0m', () => {
    const now = Math.floor(Date.now() / 1000);
    const target = now + 3600;
    assert.equal(formatCountdown(target), '1h0m');
  });

  it('returns 0m for past timestamps', () => {
    const now = Math.floor(Date.now() / 1000);
    assert.equal(formatCountdown(now - 100), '0m');
  });
});

describe('buildProgressBar', () => {
  it('builds a bar with default width 5', () => {
    assert.equal(buildProgressBar(40), '\u25b0\u25b0\u25b1\u25b1\u25b1');
  });

  it('builds full bar at 100%', () => {
    assert.equal(buildProgressBar(100), '\u25b0\u25b0\u25b0\u25b0\u25b0');
  });

  it('builds empty bar at 0%', () => {
    assert.equal(buildProgressBar(0), '\u25b1\u25b1\u25b1\u25b1\u25b1');
  });

  it('supports custom width', () => {
    assert.equal(buildProgressBar(50, 10), '\u25b0\u25b0\u25b0\u25b0\u25b0\u25b1\u25b1\u25b1\u25b1\u25b1');
  });

  it('handles 60% with width 5', () => {
    assert.equal(buildProgressBar(60), '\u25b0\u25b0\u25b0\u25b1\u25b1');
  });
});
