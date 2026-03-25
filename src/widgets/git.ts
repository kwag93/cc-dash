import { Widget, StatusLineData, Theme } from '../types';
import { dim } from '../colors';
import { getCached, setCache } from '../cache';
import { getCwd } from '../utils';
import { execFileSync } from 'child_process';

export const gitWidget: Widget = {
  name: 'git',
  render(data: StatusLineData, theme: Theme): string | null {
    const cwd = getCwd(data);
    if (!cwd) return null;

    const cached = getCached(cwd);
    if (cached != null) return cached || null;

    try {
      execFileSync('git', ['rev-parse', '--git-dir'], { cwd, stdio: 'ignore' });
    } catch {
      setCache(cwd, '');
      return null;
    }

    try {
      const branch = execFileSync('git', ['branch', '--show-current'], {
        cwd, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'],
      }).trim();

      const staged = execFileSync('git', ['diff', '--cached', '--numstat'], {
        cwd, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'],
      }).trim();

      const modified = execFileSync('git', ['diff', '--numstat'], {
        cwd, encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'],
      }).trim();

      const stagedCount = staged ? staged.split('\n').length : 0;
      const modifiedCount = modified ? modified.split('\n').length : 0;

      let result = branch || 'HEAD';
      if (stagedCount > 0) result += ` +${stagedCount}`;
      if (modifiedCount > 0) result += dim(`~${modifiedCount}`);

      setCache(cwd, result);
      return result;
    } catch {
      setCache(cwd, '');
      return null;
    }
  },
};
