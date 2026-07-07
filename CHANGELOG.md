# Changelog

All notable changes to cc-dash are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versioning follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2026-07-07

### Added

- **Theme packs**: `catppuccin`, `nord`, `tokyonight`, and `gruvbox`, alongside the existing `minimal` theme, selectable via `"theme"` in `~/.claude/cc-dash.json`. Every widget now renders through the `Theme` interface (`color`, `dim`, `accent`, `accentBold`) instead of importing raw ANSI helpers directly, so themes apply consistently across model, cwd, git, context, and rate-limit widgets. The four new themes use 24-bit truecolor escape codes; `minimal` keeps the same palette as prior releases, with one intentional change: the model label now uses the theme accent color (`\x1b[38;5;31m`, formerly basic ANSI cyan `\x1b[36m`) since all widgets render through the Theme interface.
- **Session cost widget**: shows the running `$` cost for the session (`cost.total_cost_usd`) at the end of line 1 in normal layout and inline in compact layout. Formats as `$X.XX` under $10, `$X.X` from $10–$99, and whole dollars at $100+. Dropped automatically in narrow/auto-collapsed layouts to keep percentages visible. Gated by new `showCost` config key (default `true`).
- **Untracked file count** in the git widget (`?N`), sourced from a single `git status --porcelain=v2 --branch` call.
- **Status snapshot file**: after each render, cc-dash best-effort writes a small JSON snapshot (model, rate limits, context %, cost, timestamp) to `<tmpdir>/cc-dash-status-<session_id>.json`, so `/cc-dash:check-usage` can actually read real data instead of asking Claude to read statusline stdin it has no access to. Includes opportunistic hourly garbage collection of snapshot/git-cache files older than 24h.
- `pretest` npm script so `npm test` always rebuilds `scripts/` from `src/` first, preventing silent source/output drift.
- GitHub Actions CI (`.github/workflows/ci.yml`): build + drift-guard + test on Node 22.x and 24.x for every push and pull request.

### Fixed

- The README's documented install path (`/plugin marketplace add kwag93/cc-dash`) failed with "Marketplace file not found" because the repo shipped only `.claude-plugin/plugin.json`; added `.claude-plugin/marketplace.json` (single-plugin marketplace, `source: "./"`) so the three-step plugin install actually works. ([#4](https://github.com/kwag93/cc-dash/pull/4))
- `buildProgressBar` could throw `RangeError` and crash the entire statusline when `used_percentage` was ≥ 110% (e.g. transient API overshoot); filled-bar width is now clamped to `[0, width]`.
- Rate-limit widget produced doubled spaces around the separator (the separator already includes its own spacing) in both the "no data" placeholder and the 5h/7d join; single-spacing is now used consistently with the rest of the statusline.
- Rate-limit widget silently rendered `0%` when `used_percentage` was missing/non-finite instead of treating that bucket as absent.
- cwd widget could mis-shorten sibling directories that merely share a string prefix with `$HOME` (e.g. `HOME=/Users/bh` mangling `/Users/bharat/...`); home-relative shortening now requires an exact match or a `/` path boundary.
- Context widget rendered `ctx 0%` when `used_percentage` was `null` (which the Claude Code docs specify happens early in a session and right after `/compact`); it now renders a dimmed `ctx --` placeholder, and valid values are clamped to `[0, 100]`.
- The statusline process could linger up to ~500ms after stdin closed because the stdin-read fallback timer was never cleared; the timer is now cleared on `end` (and the promise also resolves on stdin `error`), so the process exits promptly.
- With `CC_DASH_DEBUG` set, caught top-level errors are now written to stderr before the `[cc-dash] waiting...` fallback is printed, instead of failing silently.

### Changed

- Git widget now issues a single `git status --porcelain=v2 --branch` call (with a 1500ms timeout) instead of four separate `git` spawns (`rev-parse`, `branch --show-current`, two `diff --numstat` calls), reducing process overhead and adding a hang guard for slow filesystems. Detached HEAD now renders as `@<short-oid>` instead of falling back to a bare `HEAD`.
- Git status cache moved from a hardcoded `/tmp` path to `os.tmpdir()`, and the cache key now uses a 16-hex-char SHA-256 hash instead of MD5.
- Config now validates `layout`, `theme`, `separator`, and `showCost` after merging with defaults; invalid or missing values silently fall back rather than propagating bad state into the renderer.
- `HOME`-based paths (`config.ts`, `cwd.ts`) now resolve via `os.homedir()` instead of `process.env.HOME`, which is more reliable across shells/launchers.
- `engines.node` bumped to `>=20` (Node 18 is EOL).
- `commands/check-usage.md` rewritten to read the new status snapshot file (with a "newest snapshot" fallback) instead of instructing Claude to read statusline stdin JSON it cannot access.
- `commands/setup.md` adds theme and cost-display steps, and now has Claude resolve and write the plugin's absolute installation path into `settings.json` instead of the literal `${CLAUDE_PLUGIN_ROOT}` string, which isn't guaranteed to be defined in the environment that later invokes the statusline command.

### Documentation

- README: unified all repository references to `kwag93/cc-dash`; fixed progress-bar examples that didn't match `buildProgressBar`'s rounding (23% is `▰▱▱▱▱`, not `▰▰▱▱▱`; 41% is `▰▰▱▱▱`, not `▰▰▰▰▱`); added Themes, Session Cost, and "no Nerd Font required" callouts to Features; documented `theme`/`showCost` config keys; rewrote the auto-narrow width-detection section to reflect that Claude Code v2.1.153+ officially sets `COLUMNS` for the statusline process; updated Requirements and layout examples.

## [1.1.0] - 2026-04-29

### Added

- Auto-narrow mode: when the terminal is narrower than 100 columns (e.g. split panes), the statusline automatically collapses to a single compact line and drops the cwd widget so context/rate-limit percentages stay visible instead of being truncated by the host.
- Terminal width detection helper (`getTerminalWidth`) with `COLUMNS` → `process.stdout.columns` fallback chain.

### Removed

- Decorative status icons (☕ ⌛ ⚡ 🔥 🚨 ⏰) from the rate-limit widget. Severity is still conveyed via color coding (green / yellow / red) on the percentage values.
- `getStatusIcon()` from `colors.ts` (no longer used).

### Fixed

- Test glob in `package.json` script silently matched only `tests/widgets/**` because the original `tests/**/*.test.js` glob wasn't expanded by `npm`'s `sh` invocation. Switched to `node --test "tests/**/*.test.js"` so Node performs its own recursive glob, picking up all 60 tests instead of 16.

### Documentation

- README updated with the new color-coded severity table and an "Auto-narrow" section describing the width detection chain.
- Removed `export COLUMNS` advice that would cause stale width readings after pane resize.
- `commands/check-usage.md` updated to drop the icon legend.

## [1.0.0]

Initial release.
