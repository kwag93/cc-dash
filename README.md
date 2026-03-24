# cc-dash

Cute & informative Claude Code statusline with rate limit monitoring.

```text
[Opus 4.6] · main +2~1 · ctx 58%
⏳ 5h ▰▰▱▱▱ 23% 2h14m left · 7d ▰▰▰▰▱ 41% 5d2h left
```

## Features

- **Rate Limit Monitoring** — 5h/7d usage with progress bars and reset countdown
- **Status Icons** — cute icons that change with usage level
- **Context Window** — current context usage percentage
- **Git Info** — branch name, staged/modified file counts (cached for performance)
- **Model Display** — current Claude model name
- **Layout Options** — 2-line normal or 1-line compact
- **Theme Support** — minimal (default), with separator customization

## Session Status Icons

| 5h Usage | Icon | Meaning |
|----------|------|---------|
| 0-25% | ☕ | Relaxed |
| 26-50% | ⏳ | Moderate |
| 51-75% | ⚡ | Active |
| 76-89% | 🔥 | Caution |
| 90%+ | 🚨 | Nearly exhausted |
| Reset < 30min | ⏰ | Resetting soon |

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

**Normal (2 lines):**

```text
[Opus 4.6] · main +2~1 · ctx 58%
⏳ 5h ▰▰▱▱▱ 23% 2h14m left · 7d ▰▰▰▰▱ 41% 5d2h left
```

**Compact (1 line):**

```text
[Opus 4.6] main · ctx 58% · ⏳ 5h 23% 2h14m · 7d 41%
```

**Critical state:**

```text
[Opus 4.6] · main · ctx 92%
🚨 5h ▰▰▰▰▰ 95% 5m left · 7d ▰▰▰▰▱ 88% 1d0h left
```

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
