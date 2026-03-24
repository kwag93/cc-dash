import * as fs from 'fs';
import * as path from 'path';
import { Config } from './types';

export const DEFAULT_CONFIG: Config = {
  layout: 'normal',
  theme: 'minimal',
  separator: 'dot',
};

export function loadConfig(filePath?: string | null, rawJson?: string): Config {
  let parsed: Partial<Config> = {};
  if (rawJson) {
    try { parsed = JSON.parse(rawJson); } catch { /* ignore */ }
  } else {
    const configPath = filePath || path.join(process.env.HOME || '~', '.claude', 'cc-dash.json');
    try {
      const content = fs.readFileSync(configPath, 'utf-8');
      if (content.trim()) parsed = JSON.parse(content);
    } catch { /* file missing or invalid */ }
  }
  return { ...DEFAULT_CONFIG, ...parsed };
}
