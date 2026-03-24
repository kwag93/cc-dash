const { describe, it } = require('node:test');
const assert = require('node:assert');
const { render } = require('../scripts/renderer');
const { stripAnsi } = require('../scripts/colors');

const fullData = {
  model: { id: 'claude-opus-4-6', display_name: 'Opus 4.6' },
  cwd: '/tmp',
  workspace: { current_dir: '/tmp', project_dir: '/tmp' },
  context_window: { used_percentage: 58 },
  rate_limits: {
    five_hour: { used_percentage: 23, resets_at: Math.floor(Date.now() / 1000) + 7200 },
    seven_day: { used_percentage: 41, resets_at: Math.floor(Date.now() / 1000) + 86400 * 5 },
  },
  cost: { total_cost_usd: 0.5, total_duration_ms: 60000 },
  session_id: 'test-123',
};

describe('render', () => {
  it('normal layout outputs 2 lines', () => {
    const config = { layout: 'normal', theme: 'minimal', separator: 'dot' };
    const output = render(fullData, config);
    const lines = output.split('\n').filter(Boolean);
    assert.strictEqual(lines.length, 2);
  });

  it('compact layout outputs 1 line', () => {
    const config = { layout: 'compact', theme: 'minimal', separator: 'dot' };
    const output = render(fullData, config);
    const lines = output.split('\n').filter(Boolean);
    assert.strictEqual(lines.length, 1);
  });

  it('normal line 1 contains model and context', () => {
    const config = { layout: 'normal', theme: 'minimal', separator: 'dot' };
    const output = render(fullData, config);
    const line1 = stripAnsi(output.split('\n')[0]);
    assert.ok(line1.includes('Opus 4.6'));
    assert.ok(line1.includes('ctx 58%'));
  });

  it('normal line 2 contains rate limits', () => {
    const config = { layout: 'normal', theme: 'minimal', separator: 'dot' };
    const output = render(fullData, config);
    const line2 = stripAnsi(output.split('\n')[1]);
    assert.ok(line2.includes('5h'));
    assert.ok(line2.includes('23%'));
  });

  it('handles missing rate_limits gracefully', () => {
    const noLimits = { ...fullData, rate_limits: undefined };
    const config = { layout: 'normal', theme: 'minimal', separator: 'dot' };
    const output = render(noLimits, config);
    assert.ok(output.length > 0); // should not crash
  });
});
