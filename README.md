# cc-dash

Compact, informative Claude Code statusline with rate limit monitoring and split-pane-friendly layout.

```text
[Opus 4.6] · main +2~1 · ctx 58%
5h ▰▰▱▱▱ 23% 2h14m left · 7d ▰▰▰▰▱ 41% 5d2h left
```

## Features

- **Rate Limit Monitoring** — 5h/7d usage with progress bars and reset countdown
- **Context Window** — current context usage percentage with color-coded severity
- **Git Info** — branch name, staged/modified file counts (cached for performance)
- **Model Display** — current Claude model name
- **Layout Options** — 2-line normal or 1-line compact
- **Auto-Narrow Mode** — automatically collapses to 1 line and drops cwd in narrow split panes so percentages stay visible
- **Theme Support** — minimal (default), with separator customization

## Severity Color Coding

Percentages are colored based on usage level (no decorative icons):

| Usage | Color |
|-------|-------|
| 0-49% | green (ok) |
| 50-79% | yellow (warn) |
| 80%+ | red (critical) |

## Install

```bash
/plugin marketplace add woody/cc-dash
/plugin install cc-dash
/cc-dash:setup
```

Or manually:

```bash
git clone https://github.com/kwagyoo/cc-dash.git ~/.claude/plugins/cc-dash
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

## Configuration

Run `/cc-dash:setup` or edit `~/.claude/cc-dash.json`:

```json
{
  "layout": "normal",
  "theme": "minimal",
  "separator": "dot"
}
```

| Option | Values | Default |
|--------|--------|---------|
| `layout` | `normal`, `compact` | `normal` |
| `theme` | `minimal` | `minimal` |
| `separator` | `dot` (·), `pipe` (│), `space` | `dot` |

## Commands

- `/cc-dash:setup` — interactive configuration wizard
- `/cc-dash:check-usage` — detailed rate limit report

## Layout Examples

**Normal (2 lines, wide terminal):**

```text
[Opus 4.6] · main +2~1 · ~/projects/app · ctx 58%
5h ▰▰▱▱▱ 23% 2h14m left · 7d ▰▰▰▰▱ 41% 5d2h left
```

**Compact (1 line):**

```text
[Opus 4.6] · main · ~/projects/app · ctx 58% · 5h 23% 2h14m · 7d 41%
```

**Auto-Narrow (terminal < 100 cols, e.g. split pane):**

The statusline automatically collapses to 1 line and drops cwd so the percentages remain visible:

```text
[Opus 4.6] · main · ctx 58% · 5h 23% 2h14m · 7d 41%
```

**Critical state (red percentages):**

```text
[Opus 4.6] · main · ctx 92%
5h ▰▰▰▰▰ 95% 5m left · 7d ▰▰▰▰▱ 88% 1d0h left
```

### How auto-narrow detects width

The renderer checks, in order:

1. `process.env.COLUMNS` — if your shell exports it, this is used
2. `process.stdout.columns` — only set when stdout is a TTY (rare for statusLine, since Claude Code pipes the command)

If width can't be determined, the configured layout is used as-is. The 100-column threshold is fixed; if you always want compact, set `"layout": "compact"` in `~/.claude/cc-dash.json`.

> **Note:** Exporting `COLUMNS` globally (e.g. in `~/.zshrc`) is *not* recommended — most shells set `COLUMNS` per-prompt but don't export it, which is the right behavior. Forcing it via `export` makes the value sticky across resizes and child processes, which can produce stale widths after the pane is resized.

## Development

```bash
npm install
npm run build    # TypeScript → scripts/
npm test         # Run all tests
```

## Requirements

- Claude Code v2.1.80+ (for `rate_limits` in statusline JSON)
- Node.js 18+

## License

MIT
