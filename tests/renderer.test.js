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

const wideConfig = { layout: 'normal', theme: 'minimal', separator: 'dot' };

describe('render', () => {
  it('normal layout outputs 2 lines at wide width', () => {
    const output = render(fullData, wideConfig, 200);
    const lines = output.split('\n').filter(Boolean);
    assert.strictEqual(lines.length, 2);
  });

  it('compact layout outputs 1 line', () => {
    const config = { layout: 'compact', theme: 'minimal', separator: 'dot' };
    const output = render(fullData, config, 200);
    const lines = output.split('\n').filter(Boolean);
    assert.strictEqual(lines.length, 1);
  });

  it('normal line 1 contains model and context at wide width', () => {
    const output = render(fullData, wideConfig, 200);
    const line1 = stripAnsi(output.split('\n')[0]);
    assert.ok(line1.includes('Opus 4.6'));
    assert.ok(line1.includes('ctx 58%'));
  });

  it('normal line 2 contains rate limits at wide width', () => {
    const output = render(fullData, wideConfig, 200);
    const line2 = stripAnsi(output.split('\n')[1]);
    assert.ok(line2.includes('5h'));
    assert.ok(line2.includes('23%'));
  });

  it('handles missing rate_limits gracefully', () => {
    const noLimits = { ...fullData, rate_limits: undefined };
    const output = render(noLimits, wideConfig, 200);
    assert.ok(output.length > 0);
  });

  it('narrow width forces compact layout (1 line) even when config says normal', () => {
    const output = render(fullData, wideConfig, 60);
    const lines = output.split('\n').filter(Boolean);
    assert.strictEqual(lines.length, 1);
  });

  it('narrow width drops cwd to keep percentages visible', () => {
    const data = { ...fullData, cwd: '/very/long/path/that/would/truncate', workspace: { current_dir: '/very/long/path/that/would/truncate', project_dir: '' } };
    const output = stripAnsi(render(data, wideConfig, 60));
    assert.ok(!output.includes('/very/long/path'), 'narrow output should not include the long cwd');
    assert.ok(output.includes('ctx 58%'), 'narrow output must keep ctx %');
    assert.ok(output.includes('23%'), 'narrow output must keep 5h %');
    assert.ok(output.includes('41%'), 'narrow output must keep 7d %');
  });

  it('output never contains decorative status icons', () => {
    const icons = ['☕', '⌛', '⚡', '🔥', '🚨', '⏰'];
    const wide = stripAnsi(render(fullData, wideConfig, 200));
    const narrow = stripAnsi(render(fullData, wideConfig, 60));
    for (const icon of icons) {
      assert.ok(!wide.includes(icon), `wide output must not include ${icon}`);
      assert.ok(!narrow.includes(icon), `narrow output must not include ${icon}`);
    }
  });

  it('places the cost figure at the end of line 1 in normal layout', () => {
    const output = stripAnsi(render(fullData, wideConfig, 200));
    const line1 = output.split('\n')[0];
    assert.ok(line1.trim().endsWith('$0.50'), `line 1 should end with the cost figure, got: ${line1}`);
  });

  it('includes the cost figure in compact layout', () => {
    const config = { layout: 'compact', theme: 'minimal', separator: 'dot' };
    const output = stripAnsi(render(fullData, config, 200));
    assert.ok(output.includes('$0.50'));
  });

  it('drops the cost figure in narrow mode to keep percentages visible', () => {
    const output = stripAnsi(render(fullData, wideConfig, 60));
    assert.ok(!output.includes('$0.50'), 'narrow output should drop the cost widget');
  });

  it('respects showCost: false by omitting the cost figure everywhere', () => {
    const config = { ...wideConfig, showCost: false };
    const wide = stripAnsi(render(fullData, config, 200));
    const compact = stripAnsi(render(fullData, { ...config, layout: 'compact' }, 200));
    assert.ok(!wide.includes('$0.50'));
    assert.ok(!compact.includes('$0.50'));
  });

  it('does not crash and clamps the bar when used_percentage is 150', () => {
    const data = {
      ...fullData,
      rate_limits: {
        five_hour: { used_percentage: 150, resets_at: Math.floor(Date.now() / 1000) + 7200 },
      },
    };
    assert.doesNotThrow(() => render(data, wideConfig, 200));
    const output = stripAnsi(render(data, wideConfig, 200));
    assert.ok(output.includes('▰▰▰▰▰'), 'over-100% usage should render a full, clamped bar');
  });
});
