'use strict';

const os = require('os');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');

const { gitWidget, parseGitPorcelain, formatGitStatus } = require('../../scripts/widgets/git');
const { stripAnsi } = require('../../scripts/colors');
const { createTheme } = require('../../scripts/themes');

const theme = createTheme('minimal', 'dot');

function listGitCacheFiles() {
  return fs.readdirSync(os.tmpdir()).filter((f) => /^cc-dash-git-.*\.json(\.lock)?$/.test(f));
}

function cleanupNewCacheFiles(before) {
  for (const f of listGitCacheFiles()) {
    if (!before.has(f)) {
      try { fs.unlinkSync(path.join(os.tmpdir(), f)); } catch { /* ignore */ }
    }
  }
}

describe('parseGitPorcelain', () => {
  it('parses staged, modified, and untracked counts on a normal branch', () => {
    const output = [
      '# branch.oid abc1234567890',
      '# branch.head main',
      '# branch.upstream origin/main',
      '# branch.ab +0 -0',
      '1 M. N... 100644 100644 100644 aaaa bbbb staged.txt',
      '1 .M N... 100644 100644 100644 aaaa bbbb modified.txt',
      '1 MM N... 100644 100644 100644 aaaa bbbb both.txt',
      '? untracked.txt',
      '? another.txt',
    ].join('\n') + '\n';

    const summary = parseGitPorcelain(output);
    assert.equal(summary.branch, 'main');
    assert.equal(summary.staged, 2);
    assert.equal(summary.modified, 2);
    assert.equal(summary.untracked, 2);
  });

  it('counts unmerged (u) entries as modified', () => {
    const output = '# branch.head main\nu UU N... 100644 100644 100644 100644 aaaa bbbb cccc conflict.txt\n';
    const summary = parseGitPorcelain(output);
    assert.equal(summary.modified, 1);
    assert.equal(summary.staged, 0);
  });

  it('renders detached HEAD using the short oid prefixed with @', () => {
    const output = '# branch.oid a1b2c3d4e5f6\n# branch.head (detached)\n';
    const summary = parseGitPorcelain(output);
    assert.equal(summary.branch, '@a1b2c3d');
  });

  it('defaults to HEAD branch name and zero counts when header/entries are missing', () => {
    const summary = parseGitPorcelain('');
    assert.equal(summary.branch, 'HEAD');
    assert.equal(summary.staged, 0);
    assert.equal(summary.modified, 0);
    assert.equal(summary.untracked, 0);
  });
});

describe('formatGitStatus', () => {
  it('renders plain +staged and dim ~modified / ?untracked', () => {
    const result = formatGitStatus({ branch: 'main', staged: 2, modified: 1, untracked: 3 }, theme);
    assert.equal(stripAnsi(result), 'main +2~1 ?3');
  });

  it('omits sections with zero counts', () => {
    const result = formatGitStatus({ branch: 'main', staged: 0, modified: 0, untracked: 0 }, theme);
    assert.equal(result, 'main');
  });
});

describe('gitWidget (real repo fixture)', () => {
  let tmpDir;
  let baselineCacheFiles;

  before(() => {
    baselineCacheFiles = new Set(listGitCacheFiles());
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-dash-git-test-'));
    execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: tmpDir });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: tmpDir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: tmpDir });

    fs.writeFileSync(path.join(tmpDir, 'committed.txt'), 'a\n');
    execFileSync('git', ['add', 'committed.txt'], { cwd: tmpDir });
    execFileSync('git', ['commit', '-q', '-m', 'init'], { cwd: tmpDir });

    fs.writeFileSync(path.join(tmpDir, 'staged.txt'), 'staged\n');
    execFileSync('git', ['add', 'staged.txt'], { cwd: tmpDir });
    fs.writeFileSync(path.join(tmpDir, 'committed.txt'), 'a\nb\n');
    fs.writeFileSync(path.join(tmpDir, 'untracked.txt'), 'u\n');
  });

  after(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    cleanupNewCacheFiles(baselineCacheFiles);
  });

  it('returns branch name with staged/modified/untracked counts', () => {
    const result = gitWidget.render({ cwd: tmpDir }, theme);
    assert.ok(result !== null, 'result should not be null');
    const plain = stripAnsi(result);
    assert.ok(plain.startsWith('main'), `expected branch main, got ${plain}`);
    assert.ok(plain.includes('+1'), 'should show 1 staged file');
    assert.ok(plain.includes('~1'), 'should show 1 modified file');
    assert.ok(plain.includes('?1'), 'should show 1 untracked file');
  });

  it('formats cache hits with the CURRENT theme, not the theme active at cache time', () => {
    const catppuccin = createTheme('catppuccin', 'dot');
    const nord = createTheme('nord', 'dot');

    const first = gitWidget.render({ cwd: tmpDir }, catppuccin);
    assert.ok(first !== null);
    assert.ok(first.includes('\x1b[38;2;108;112;134m'), 'first render should use catppuccin dim');

    const second = gitWidget.render({ cwd: tmpDir }, nord);
    assert.ok(second !== null);
    assert.ok(second.includes('\x1b[38;2;76;86;106m'), 'cached render must use nord (current) dim');
    assert.ok(!second.includes('\x1b[38;2;108;112;134m'), 'cached render must not leak catppuccin codes');
    assert.equal(stripAnsi(second), stripAnsi(first), 'plain-text content should be identical across themes');
  });

  it('treats an old-format (non-JSON) cache entry as a miss and re-runs git', () => {
    const crypto = require('crypto');
    const hash = crypto.createHash('sha256').update(tmpDir).digest('hex').slice(0, 16);
    const cacheFile = path.join(os.tmpdir(), `cc-dash-git-${hash}.json`);
    fs.writeFileSync(cacheFile, JSON.stringify({ data: 'main +1\x1b[2m~1\x1b[0m', timestamp: Date.now() }));

    const result = gitWidget.render({ cwd: tmpDir }, theme);
    assert.ok(result !== null);
    const plain = stripAnsi(result);
    assert.ok(plain.startsWith('main'), `stale-format cache should trigger a fresh git run, got ${plain}`);
    assert.ok(plain.includes('?1'), 'fresh run should include the untracked count');
  });
});

describe('gitWidget (non-repo directory)', () => {
  let baselineCacheFiles;
  let nonGitDir;

  before(() => {
    baselineCacheFiles = new Set(listGitCacheFiles());
    nonGitDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-dash-nogit-test-'));
  });

  after(() => {
    fs.rmSync(nonGitDir, { recursive: true, force: true });
    cleanupNewCacheFiles(baselineCacheFiles);
  });

  it('returns null for a non-git directory', () => {
    const result = gitWidget.render({ cwd: nonGitDir }, theme);
    assert.strictEqual(result, null);
  });
});
