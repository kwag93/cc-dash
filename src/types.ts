export interface StatusLineData {
  model: { id: string; display_name: string };
  workspace: { current_dir: string; project_dir: string };
  context_window: {
    used_percentage: number | null;
    remaining_percentage: number | null;
    context_window_size: number;
    total_input_tokens: number;
    total_output_tokens: number;
  };
  rate_limits?: {
    five_hour?: RateLimitEntry;
    seven_day?: RateLimitEntry;
  };
  cost: { total_cost_usd: number; total_duration_ms: number };
  session_id: string;
  cwd: string;
}

export interface RateLimitEntry {
  used_percentage: number;
  resets_at: number;
}

export type ColorLevel = 'ok' | 'warn' | 'critical';

export interface Theme {
  name: string;
  separator: string;
  color(text: string, level: ColorLevel): string;
  dim(text: string): string;
  accent(text: string): string;
  accentBold(text: string): string;
}

export interface Widget {
  name: string;
  render(data: StatusLineData, theme: Theme): string | null;
}

export type ThemeName = 'minimal' | 'catppuccin' | 'nord' | 'tokyonight' | 'gruvbox';

export interface Config {
  layout: 'normal' | 'compact';
  theme: ThemeName;
  separator: 'dot' | 'pipe' | 'space';
  showCost: boolean;
}
