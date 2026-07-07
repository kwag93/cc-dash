# cc-dash

Compact, informative Claude Code statusline with rate limit monitoring and split-pane-friendly layout.

```text
[Opus 4.6] · main +2~1 · ctx 58% · $0.42
5h ▰▱▱▱▱ 23% 2h14m left · 7d ▰▰▱▱▱ 41% 5d2h left
```

## Features

- **Rate Limit Monitoring** — 5h/7d usage with progress bars and reset countdown
- **Context Window** — current context usage percentage with color-coded severity
- **Git Info** — branch name, staged/modified/untracked file counts (cached for performance)
- **Model Display** — current Claude model name
- **Session Cost** — running `$` cost for the session, dropped automatically in narrow panes
- **Themes** — minimal (default), catppuccin, nord, tokyonight, gruvbox
- **Layout Options** — 2-line normal or 1-line compact
- **Auto-Narrow Mode** — automatically collapses to 1 line and drops cwd in narrow split panes so percentages stay visible
- **No Nerd Font required** — every glyph is plain Unicode/ANSI; no special fonts, icon sets, or glyph patches to install. This is deliberate: statusline glyph-rendering bugs (missing boxes, tofu characters) are the most common complaint with fancy statuslines

## Severity Color Coding

Percentages are colored based on usage level (no decorative icons):

| Usage | Color |
|-------|-------|
| 0-49% | green (ok) |
| 50-79% | yellow (warn) |
| 80%+ | red (critical) |

## Install

```bash
/plugin marketplace add kwag93/cc-dash
/plugin install cc-dash
/cc-dash:setup
```

Or manually:

```bash
git clone https://github.com/kwag93/cc-dash.git ~/.claude/plugins/cc-dash
```

Then add to `~/.claude/settings.json`:

```json
{
  "statusLine": {
    "type": "command",
    "command": "node ~/.claude/plugins/cc-dash/scripts/index.js"
  }
}
```

## Themes

All themes are plain ANSI or 24-bit truecolor — no Nerd Font or special glyphs needed.

| Theme | Description |
|-------|-------------|
| `minimal` (default) | Basic terminal colors (green/yellow/red, cyan-ish accents) — works in any terminal |
| `catppuccin` | Soft pastel palette (Mocha flavor) |
| `nord` | Cool, muted arctic-inspired blues and greens |
| `tokyonight` | Vibrant blues and purples on a dark theme |
| `gruvbox` | Warm, retro high-contrast palette |

The four non-minimal themes use 24-bit truecolor escape codes and need a truecolor-capable terminal (most modern terminals qualify).

## Configuration

Run `/cc-dash:setup` or edit `~/.claude/cc-dash.json`:

```json
{
  "layout": "normal",
  "theme": "minimal",
  "separator": "dot",
  "showCost": true
}
```

| Option | Values | Default |
|--------|--------|---------|
| `layout` | `normal`, `compact` | `normal` |
| `theme` | `minimal`, `catppuccin`, `nord`, `tokyonight`, `gruvbox` | `minimal` |
| `separator` | `dot` (·), `pipe` (│), `space` | `dot` |
| `showCost` | `true`, `false` | `true` |

Invalid or missing values silently fall back to their defaults.

## Commands

- `/cc-dash:setup` — interactive configuration wizard
- `/cc-dash:check-usage` — detailed rate limit, context, and cost report (reads the snapshot cc-dash writes to the OS temp directory on every render)

## Layout Examples

**Normal (2 lines, wide terminal):**

```text
[Opus 4.6] · main +2~1 · ~/projects/app · ctx 58% · $0.42
5h ▰▱▱▱▱ 23% 2h14m left · 7d ▰▰▱▱▱ 41% 5d2h left
```

**Compact (1 line):**

```text
[Opus 4.6] · main · ~/projects/app · ctx 58% · 5h 23% 2h14m · 7d 41% · $0.42
```

**Auto-Narrow (terminal < 100 cols, e.g. split pane):**

The statusline automatically collapses to 1 line and drops cwd and cost so the percentages remain visible:

```text
[Opus 4.6] · main · ctx 58% · 5h 23% 2h14m · 7d 41%
```

**Critical state (red percentages):**

```text
[Opus 4.6] · main · ctx 92% · $12.5
5h ▰▰▰▰▰ 95% 5m left · 7d ▰▰▰▰▱ 88% 1d0h left
```

**Git widget with untracked files:**

```text
[Opus 4.6] · main +2~1 ?3 · ~/projects/app · ctx 58%
```

### How auto-narrow detects width

As of Claude Code v2.1.153+, Claude Code officially sets the `COLUMNS` (and `LINES`) environment variable for the statusline process — this is documented behavior, not a lucky fallback. The renderer checks, in order:

1. `process.env.COLUMNS` — the primary, officially-supported mechanism on v2.1.153+
2. `process.stdout.columns` — only set when stdout is a TTY, which is not the case for statusLine (Claude Code pipes the command's output), so this fallback rarely fires in practice

Note that `tput cols` does **not** work for this purpose, since the statusline command's output is captured rather than attached to a terminal.

If width can't be determined, the configured layout is used as-is. The 100-column threshold is fixed; if you always want compact, set `"layout": "compact"` in `~/.claude/cc-dash.json`.

> **Note:** Exporting `COLUMNS` globally (e.g. in `~/.zshrc`) is *not* recommended — most shells set `COLUMNS` per-prompt but don't export it, which is the right behavior. Forcing it via `export` makes the value sticky across resizes and child processes, which can produce stale widths after the pane is resized. Claude Code's own per-invocation `COLUMNS` (v2.1.153+) doesn't have this problem.

## Development

```bash
npm install
npm run build    # TypeScript → scripts/
npm test         # Run all tests (rebuilds scripts/ first via pretest)
```

## Requirements

- Claude Code v2.1.80+ (for `rate_limits` in statusline JSON)
- Claude Code v2.1.153+ recommended (for automatic width detection via `COLUMNS`)
- Node.js 20+

## License

MIT
