import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { render } from './renderer';
import { loadConfig } from './config';
import { StatusLineData } from './types';

function readStdin(): Promise<string> {
  return new Promise((resolve) => {
    let data = '';
    let settled = false;

    const finish = (value: string) => {
      if (settled) return;
      settled = true;
      clearTimeout(fallback);
      resolve(value);
    };

    const fallback = setTimeout(() => finish(data), 500);
    fallback.unref?.();

    process.stdin.setEncoding('utf-8');
    process.stdin.on('data', (chunk) => { data += chunk; });
    process.stdin.on('end', () => finish(data));
    process.stdin.on('error', () => finish(data));
  });
}

function sanitizeSessionId(id: unknown): string | null {
  if (typeof id !== 'string' || !id) return null;
  const cleaned = id.replace(/[^A-Za-z0-9_-]/g, '');
  return cleaned || null;
}

const GC_INTERVAL_MS = 60 * 60 * 1000;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

function runGarbageCollection(): void {
  const markerPath = path.join(os.tmpdir(), 'cc-dash-gc.marker');
  try {
    const stat = fs.statSync(markerPath);
    if (Date.now() - stat.mtimeMs < GC_INTERVAL_MS) return;
  } catch {
    // marker missing — proceed with GC
  }

  try {
    fs.writeFileSync(markerPath, String(Date.now()));
  } catch { /* ignore */ }

  try {
    const dir = os.tmpdir();
    const entries = fs.readdirSync(dir);
    const now = Date.now();
    for (const entry of entries) {
      if (!/^cc-dash-(status|git)-.*\.json$/.test(entry)) continue;
      const fullPath = path.join(dir, entry);
      try {
        const stat = fs.statSync(fullPath);
        if (now - stat.mtimeMs > MAX_AGE_MS) fs.unlinkSync(fullPath);
      } catch { /* ignore individual failures */ }
    }
  } catch { /* ignore */ }
}

function writeStatusSnapshot(data: StatusLineData): void {
  try {
    const sessionId = sanitizeSessionId(data?.session_id);
    if (!sessionId) return;

    const snapshot = {
      session_id: sessionId,
      model: data?.model?.display_name ?? null,
      rate_limits: data?.rate_limits ?? null,
      context_window: { used_percentage: data?.context_window?.used_percentage ?? null },
      cost: { total_cost_usd: data?.cost?.total_cost_usd ?? null },
      updated_at: Date.now(),
    };

    const filePath = path.join(os.tmpdir(), `cc-dash-status-${sessionId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(snapshot));
  } catch { /* best-effort only — never affects statusline output */ }

  try {
    runGarbageCollection();
  } catch { /* ignore */ }
}

async function main(): Promise<void> {
  try {
    const input = await readStdin();
    const data: StatusLineData = JSON.parse(input);
    const config = loadConfig();
    const output = render(data, config);
    process.stdout.write(output);
    writeStatusSnapshot(data);
  } catch (err) {
    if (process.env.CC_DASH_DEBUG) {
      process.stderr.write(`[cc-dash] ${err instanceof Error ? err.stack || err.message : String(err)}\n`);
    }
    process.stdout.write('[cc-dash] waiting...');
  }
}

main();
