import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Config } from './types';

export const DEFAULT_CONFIG: Config = {
  layout: 'normal',
  theme: 'minimal',
  separator: 'dot',
  showCost: true,
};

const VALID_LAYOUTS = new Set(['normal', 'compact']);
const VALID_SEPARATORS = new Set(['dot', 'pipe', 'space']);
const VALID_THEMES = new Set(['minimal', 'catppuccin', 'nord', 'tokyonight', 'gruvbox']);

export function loadConfig(filePath?: string | null, rawJson?: string): Config {
  let parsed: Partial<Config> = {};
  if (rawJson) {
    try { parsed = JSON.parse(rawJson); } catch { /* ignore */ }
  } else {
    const configPath = filePath || path.join(os.homedir(), '.claude', 'cc-dash.json');
    try {
      const content = fs.readFileSync(configPath, 'utf-8');
      if (content.trim()) parsed = JSON.parse(content);
    } catch { /* file missing or invalid */ }
  }

  const merged = { ...DEFAULT_CONFIG, ...parsed };

  return {
    layout: VALID_LAYOUTS.has(merged.layout) ? merged.layout : DEFAULT_CONFIG.layout,
    theme: VALID_THEMES.has(merged.theme) ? merged.theme : DEFAULT_CONFIG.theme,
    separator: VALID_SEPARATORS.has(merged.separator) ? merged.separator : DEFAULT_CONFIG.separator,
    showCost: typeof merged.showCost === 'boolean' ? merged.showCost : DEFAULT_CONFIG.showCost,
  };
}
