import { Widget, StatusLineData, Theme } from '../types';
import { getCached, setCache } from '../cache';
import { getCwd } from '../utils';
import { execFileSync } from 'child_process';

export interface GitStatusSummary {
  branch: string;
  staged: number;
  modified: number;
  untracked: number;
}

export function parseGitPorcelain(output: string): GitStatusSummary {
  let branch = 'HEAD';
  let oid = '';
  let staged = 0;
  let modified = 0;
  let untracked = 0;

  const lines = output.split('\n');
  for (const line of lines) {
    if (!line) continue;

    if (line.startsWith('# branch.head ')) {
      branch = line.slice('# branch.head '.length).trim();
      continue;
    }
    if (line.startsWith('# branch.oid ')) {
      oid = line.slice('# branch.oid '.length).trim();
      continue;
    }

    const type = line[0];
    if (type === '1' || type === '2') {
      const xy = line.split(' ')[1] || '';
      const x = xy[0];
      const y = xy[1];
      if (x && x !== '.') staged++;
      if (y && y !== '.') modified++;
    } else if (type === 'u') {
      modified++;
    } else if (type === '?') {
      untracked++;
    }
  }

  if (branch === '(detached)') {
    branch = oid ? `@${oid.slice(0, 7)}` : '@detached';
  }

  return { branch, staged, modified, untracked };
}

export function formatGitStatus(summary: GitStatusSummary, theme: Theme): string {
  let result = summary.branch || 'HEAD';
  if (summary.staged > 0) result += ` +${summary.staged}`;
  if (summary.modified > 0) result += theme.dim(`~${summary.modified}`);
  if (summary.untracked > 0) result += theme.dim(` ?${summary.untracked}`);
  return result;
}

function parseCachedSummary(cached: string): GitStatusSummary | null {
  try {
    const summary = JSON.parse(cached);
    if (summary && typeof summary === 'object' && typeof summary.branch === 'string') {
      return summary as GitStatusSummary;
    }
  } catch { /* stale or old-format cache entry */ }
  return null;
}

export const gitWidget: Widget = {
  name: 'git',
  render(data: StatusLineData, theme: Theme): string | null {
    const cwd = getCwd(data);
    if (!cwd) return null;

    const cached = getCached(cwd);
    if (cached === '') return null;
    if (cached != null) {
      const summary = parseCachedSummary(cached);
      if (summary) return formatGitStatus(summary, theme);
    }

    try {
      const output = execFileSync('git', ['status', '--porcelain=v2', '--branch'], {
        cwd,
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'ignore'],
        timeout: 1500,
      });

      const summary = parseGitPorcelain(output);
      setCache(cwd, JSON.stringify(summary));
      return formatGitStatus(summary, theme);
    } catch {
      setCache(cwd, '');
      return null;
    }
  },
};
