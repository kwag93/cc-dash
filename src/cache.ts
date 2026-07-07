import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as crypto from 'crypto';

interface CacheEntry {
  data: string;
  timestamp: number;
}

const TTL_MS = 5000;

export function getCached(cwd: string): string | null {
  const cachePath = getCachePath(cwd);
  try {
    const raw = fs.readFileSync(cachePath, 'utf-8');
    if (!raw.trim()) return null;
    const entry: CacheEntry = JSON.parse(raw);
    if (Date.now() - entry.timestamp < TTL_MS) return entry.data;
  } catch { /* miss */ }
  return null;
}

export function setCache(cwd: string, data: string): void {
  const cachePath = getCachePath(cwd);
  const lockPath = cachePath + '.lock';

  try {
    // Atomic lock with O_CREAT | O_EXCL | O_WRONLY
    const lockFd = fs.openSync(lockPath, 'wx');
    fs.writeFileSync(lockFd, String(process.pid));
    fs.closeSync(lockFd);

    try {
      const entry: CacheEntry = { data, timestamp: Date.now() };
      fs.writeFileSync(cachePath, JSON.stringify(entry));
    } finally {
      try { fs.unlinkSync(lockPath); } catch {}
    }
  } catch (err: any) {
    if (err.code === 'EEXIST') {
      // Lock contention — check if stale (>10s)
      try {
        const stat = fs.statSync(lockPath);
        if (Date.now() - stat.mtimeMs > 10000) {
          try { fs.unlinkSync(lockPath); } catch {}
        }
      } catch { /* lock already gone */ }
    }
    // Non-blocking: don't throw, just skip cache write
  }
}

function getCachePath(cwd: string): string {
  const hash = crypto.createHash('sha256').update(cwd).digest('hex').slice(0, 16);
  return path.join(os.tmpdir(), `cc-dash-git-${hash}.json`);
}
