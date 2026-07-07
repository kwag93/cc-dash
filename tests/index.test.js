'use strict';

const os = require('os');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const INDEX_PATH = path.join(__dirname, '..', 'scripts', 'index.js');

function runIndex(input) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const child = spawn(process.execPath, [INDEX_PATH], { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (c) => { stdout += c; });
    child.stderr.on('data', (c) => { stderr += c; });
    child.on('error', reject);
    child.on('close', (code) => {
      resolve({ stdout, stderr, code, wallTimeMs: Date.now() - start });
    });
    child.stdin.write(input);
    child.stdin.end();
  });
}

describe('index.js integration', () => {
  it('renders model name and rate-limit percentages, and exits promptly after stdin closes', async () => {
    const sessionId = 'cc-dash-test-session-' + Date.now();
    const now = Math.floor(Date.now() / 1000);
    const fixture = {
      model: { id: 'claude-opus-4-6', display_name: 'Opus 4.6' },
      workspace: { current_dir: os.tmpdir(), project_dir: os.tmpdir() },
      cwd: os.tmpdir(),
      context_window: {
        used_percentage: 58,
        remaining_percentage: 42,
        context_window_size: 200000,
        total_input_tokens: 1000,
        total_output_tokens: 500,
      },
      rate_limits: {
        five_hour: { used_percentage: 23, resets_at: now + 7200 },
        seven_day: { used_percentage: 41, resets_at: now + 86400 * 5 },
      },
      cost: { total_cost_usd: 0.42, total_duration_ms: 1000 },
      session_id: sessionId,
    };

    const snapshotPath = path.join(os.tmpdir(), `cc-dash-status-${sessionId}.json`);
    try { fs.unlinkSync(snapshotPath); } catch { /* ignore */ }

    try {
      const { stdout, code, wallTimeMs } = await runIndex(JSON.stringify(fixture));

      assert.equal(code, 0);
      assert.ok(stdout.includes('Opus 4.6'), 'output should include the model display name');
      assert.ok(stdout.includes('23%'), 'output should include the 5h percentage');
      assert.ok(stdout.includes('41%'), 'output should include the 7d percentage');
      assert.ok(wallTimeMs < 2000, `process should exit well under 2s of stdin closing (took ${wallTimeMs}ms)`);

      assert.ok(fs.existsSync(snapshotPath), 'status snapshot file should have been written');
      const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf-8'));
      assert.equal(snapshot.session_id, sessionId);
      assert.equal(snapshot.model, 'Opus 4.6');
      assert.equal(snapshot.cost.total_cost_usd, 0.42);
    } finally {
      try { fs.unlinkSync(snapshotPath); } catch { /* ignore */ }
    }
  });

  it('prints the waiting placeholder for garbage input', async () => {
    const { stdout, code } = await runIndex('not valid json {{{');
    assert.equal(code, 0);
    assert.equal(stdout, '[cc-dash] waiting...');
  });
});
