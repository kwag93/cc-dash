'use strict';

const os = require('os');
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { cwdWidget, shortenCwd } = require('../../scripts/widgets/cwd');
const { stripAnsi } = require('../../scripts/colors');
const { createTheme } = require('../../scripts/themes');

const theme = createTheme('minimal', 'dot');

describe('shortenCwd (pure)', () => {
  it('shortens an exact home directory match to ~', () => {
    assert.equal(shortenCwd('/Users/bh', '/Users/bh'), '~');
  });

  it('shortens a path under home to ~/...', () => {
    assert.equal(shortenCwd('/Users/bh/projects/app', '/Users/bh'), '~/projects/app');
  });

  it('does NOT shorten a sibling path that only shares a string prefix (HOME boundary)', () => {
    assert.equal(shortenCwd('/Users/bharat/x', '/Users/bh'), '/Users/bharat/x');
  });

  it('returns the path unchanged when home is empty', () => {
    assert.equal(shortenCwd('/Users/bh/projects', ''), '/Users/bh/projects');
  });

  it('returns the path unchanged when it does not start with home', () => {
    assert.equal(shortenCwd('/var/tmp/x', '/Users/bh'), '/var/tmp/x');
  });
});

describe('cwdWidget', () => {
  it('returns null when cwd cannot be determined', () => {
    assert.equal(cwdWidget.render({}, theme), null);
  });

  it('renders the last path segment in accentBold and the parent in accent', () => {
    const result = cwdWidget.render({ cwd: '/a/b/c' }, theme);
    assert.equal(result, `${theme.accent('/a/b/')}${theme.accentBold('c')}`);
  });

  it('renders a bare ~ when cwd is exactly the real home directory', () => {
    const home = os.homedir();
    const result = stripAnsi(cwdWidget.render({ cwd: home }, theme));
    assert.equal(result, '~');
  });

  it('does not shorten a directory that merely starts with the same characters as home', () => {
    const home = os.homedir();
    const lookalike = home + '-lookalike/project';
    const result = stripAnsi(cwdWidget.render({ cwd: lookalike }, theme));
    assert.ok(result.endsWith('project'));
    assert.ok(!result.startsWith('~'), `should not shorten ${lookalike} against home ${home}`);
  });
});
