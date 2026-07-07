---
name: setup
description: Configure cc-dash statusline (layout, theme, separator, cost display)
---

# cc-dash Setup

Help the user configure their cc-dash statusline. Follow these steps:

## Step 1: Choose Layout

Ask the user:
> **Layout** — how many lines should the statusline use?
> - **normal** (default): 2 lines — model/git/context/cost on line 1, rate limits with progress bars on line 2
> - **compact**: 1 line — everything condensed

## Step 2: Choose Theme

Ask the user:
> **Theme** — what colors should cc-dash use? All themes are plain ANSI/truecolor — no Nerd Font or special glyphs required.
> - **minimal** (default): basic terminal colors (green/yellow/red, cyan accents) — works everywhere
> - **catppuccin**: soft pastel palette (Mocha flavor)
> - **nord**: cool, muted arctic-inspired blues and greens
> - **tokyonight**: vibrant blues and purples on a dark theme
> - **gruvbox**: warm, retro contrast palette

Note: the four non-minimal themes use 24-bit truecolor escape codes, which need a truecolor-capable terminal (most modern terminals qualify).

## Step 3: Choose Separator

Ask the user:
> **Separator** — what style between sections?
> - **dot** (default): ` · `
> - **pipe**: ` │ `
> - **space**: `   `

## Step 4: Show Session Cost?

Ask the user:
> **Session Cost** — show the running `$` cost for the current session at the end of line 1?
> - **yes** (default): shows the cost (dropped automatically in narrow/split panes to keep percentages visible)
> - **no**: never show it

## Step 5: Write Config

Write the chosen settings to `~/.claude/cc-dash.json`:

```json
{
  "layout": "<chosen_layout>",
  "theme": "<chosen_theme>",
  "separator": "<chosen_separator>",
  "showCost": <chosen_showCost>
}
```

## Step 6: Register Statusline

Resolve the plugin's absolute installation path — do not write the literal string `${CLAUDE_PLUGIN_ROOT}` into the user's settings.json. That variable is only guaranteed to be available while this setup command itself runs; it is not guaranteed to exist in the environment that Claude Code later uses to invoke the statusline command, so a literal `${CLAUDE_PLUGIN_ROOT}` baked into settings.json can silently fail to expand.

Instead:

1. Run `echo $CLAUDE_PLUGIN_ROOT` (available now, while this command executes) to get the plugin's absolute installation directory.
2. Use that resolved absolute path when writing the statusLine command.

Add this to the user's `~/.claude/settings.json` under the `statusLine` key, substituting the real resolved path:

```json
{
  "statusLine": {
    "type": "command",
    "command": "node /resolved/absolute/path/to/cc-dash/scripts/index.js"
  }
}
```

## Step 7: Confirm

Tell the user: "cc-dash is configured! Send a message to see your new statusline. You can re-run `/cc-dash:setup` anytime to change settings."
