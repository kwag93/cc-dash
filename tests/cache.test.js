'use strict';

const os = require('os');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const { getCached, setCache } = require('../scripts/cache');

function cachePathFor(cwd) {
  const hash = crypto.createHash('sha256').update(cwd).digest('hex').slice(0, 16);
  return path.join(os.tmpdir(), `cc-dash-git-${hash}.json`);
}

const cleanupPaths = [];
function trackFile(p) {
  cleanupPaths.push(p);
  return p;
}

afterEach(() => {
  while (cleanupPaths.length) {
    const f = cleanupPaths.pop();
    try { fs.unlinkSync(f); } catch { /* ignore */ }
  }
});

describe('getCached / setCache TTL', () => {
  it('returns null when no cache file exists', () => {
    const cwd = '/fake/cc-dash/no-file/' + Date.now();
    assert.equal(getCached(cwd), null);
  });

  it('returns cached data within the 5s TTL', () => {
    const cwd = '/fake/cc-dash/fresh/' + Date.now();
    const file = trackFile(cachePathFor(cwd));
    fs.writeFileSync(file, JSON.stringify({ data: 'fresh-value', timestamp: Date.now() }));
    assert.equal(getCached(cwd), 'fresh-value');
  });

  it('returns null for entries older than the 5s TTL', () => {
    const cwd = '/fake/cc-dash/stale/' + Date.now();
    const file = trackFile(cachePathFor(cwd));
    fs.writeFileSync(file, JSON.stringify({ data: 'stale-value', timestamp: Date.now() - 6000 }));
    assert.equal(getCached(cwd), null);
  });

  it('treats an empty cache file as a miss', () => {
    const cwd = '/fake/cc-dash/empty/' + Date.now();
    const file = trackFile(cachePathFor(cwd));
    fs.writeFileSync(file, '');
    assert.equal(getCached(cwd), null);
  });

  it('setCache writes an entry that getCached can read back', () => {
    const cwd = '/fake/cc-dash/write/' + Date.now();
    trackFile(cachePathFor(cwd));
    setCache(cwd, 'written-value');
    assert.equal(getCached(cwd), 'written-value');
  });

  it('uses os.tmpdir() rather than a hardcoded /tmp path', () => {
    const cwd = '/fake/cc-dash/tmpdir-check/' + Date.now();
    const file = cachePathFor(cwd);
    assert.ok(file.startsWith(os.tmpdir()), `cache path ${file} should live under ${os.tmpdir()}`);
  });
});

describe('setCache lock contention', () => {
  it('skips writing silently when a fresh lock file already exists', () => {
    const cwd = '/fake/cc-dash/lock-fresh/' + Date.now();
    const file = cachePathFor(cwd);
    const lockFile = file + '.lock';
    trackFile(file);
    trackFile(lockFile);

    fs.writeFileSync(lockFile, '99999');
    setCache(cwd, 'should-not-be-written');

    assert.equal(fs.existsSync(file), false, 'cache file should not have been written while locked');
    assert.equal(fs.existsSync(lockFile), true, 'fresh lock file should remain in place');
  });

  it('cleans up a stale (>10s) lock file', () => {
    const cwd = '/fake/cc-dash/lock-stale/' + Date.now();
    const file = cachePathFor(cwd);
    const lockFile = file + '.lock';
    trackFile(file);
    trackFile(lockFile);

    fs.writeFileSync(lockFile, '99999');
    const old = new Date(Date.now() - 15000);
    fs.utimesSync(lockFile, old, old);

    setCache(cwd, 'irrelevant');

    assert.equal(fs.existsSync(lockFile), false, 'stale lock file should be cleaned up');
  });
});
