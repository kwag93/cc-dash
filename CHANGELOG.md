# Changelog

All notable changes to cc-dash are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versioning follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
