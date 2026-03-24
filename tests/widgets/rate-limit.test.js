'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { rateLimitWidget } = require('../../scripts/widgets/rate-limit');
const { stripAnsi } = require('../../scripts/colors');

const theme = { name: 'minimal', separator: '·', color: (t, l) => t };

const futureReset = Math.floor(Date.now() / 1000) + 7200;

function makeData(fiveHour, sevenDay) {
  return {
    rate_limits: {
      ...(fiveHour ? { five_hour: fiveHour } : {}),
      ...(sevenDay ? { seven_day: sevenDay } : {}),
    },
  };
}

describe('rateLimitWidget', () => {
  it('normal + data present includes 5h, percentage, bar, 7d, and left', () => {
    const data = makeData(
      { used_percentage: 23.4, resets_at: futureReset },
      { used_percentage: 41.7, resets_at: futureReset },
    );
    const result = rateLimitWidget.render(data, theme, 'normal');
    const plain = stripAnsi(result);
    assert.ok(plain.includes('5h'), 'should include 5h');
    assert.ok(plain.includes('23%'), 'should include 23%');
    assert.ok(plain.includes('▰'), 'should include filled bar char');
    assert.ok(plain.includes('7d'), 'should include 7d');
    assert.ok(plain.includes('41%'), 'should include 41%');
    assert.ok(plain.includes('left'), 'should include left');
  });

  it('compact + data present has NO bar and NO left', () => {
    const data = makeData(
      { used_percentage: 23.4, resets_at: futureReset },
      { used_percentage: 41.7, resets_at: futureReset },
    );
    const result = rateLimitWidget.render(data, theme, 'compact');
    const plain = stripAnsi(result);
    assert.ok(!plain.includes('▰'), 'should not include bar char');
    assert.ok(!plain.includes('left'), 'should not include left');
  });

  it('normal + no rate_limits shows placeholder with coffee and dashes', () => {
    const result = rateLimitWidget.render({}, theme, 'normal');
    const plain = stripAnsi(result);
    assert.ok(plain.includes('☕'), 'should include coffee icon');
    assert.ok(plain.includes('5h --'), 'should include 5h --');
  });

  it('compact + no rate_limits returns null', () => {
    const result = rateLimitWidget.render({}, theme, 'compact');
    assert.strictEqual(result, null);
  });

  it('92% usage shows critical icon', () => {
    const data = makeData(
      { used_percentage: 92, resets_at: futureReset },
      null,
    );
    const result = rateLimitWidget.render(data, theme, 'normal');
    assert.ok(result.includes('🚨'), 'should include critical icon');
  });

  it('only five_hour present renders 5h only', () => {
    const data = makeData(
      { used_percentage: 30, resets_at: futureReset },
      null,
    );
    const result = rateLimitWidget.render(data, theme, 'normal');
    const plain = stripAnsi(result);
    assert.ok(plain.includes('5h'), 'should include 5h');
    assert.ok(!plain.includes('7d'), 'should not include 7d');
  });

  it('only seven_day present renders 7d only with coffee icon', () => {
    const data = makeData(
      null,
      { used_percentage: 41.7, resets_at: futureReset },
    );
    const result = rateLimitWidget.render(data, theme, 'normal');
    const plain = stripAnsi(result);
    assert.ok(plain.includes('7d'), 'should include 7d');
    assert.ok(plain.includes('☕'), 'should include coffee icon');
  });
});
