---
name: setup
description: Configure cc-dash statusline (layout, theme, separator)
---

# cc-dash Setup

Help the user configure their cc-dash statusline. Follow these steps:

## Step 1: Choose Layout

Ask the user:
> **Layout** — how many lines should the statusline use?
> - **normal** (default): 2 lines — model/git/context on line 1, rate limits with progress bars on line 2
> - **compact**: 1 line — everything condensed

## Step 2: Choose Separator

Ask the user:
> **Separator** — what style between sections?
> - **dot** (default): ` · `
> - **pipe**: ` │ `
> - **space**: `   `

## Step 3: Write Config

Write the chosen settings to `~/.claude/cc-dash.json`:

```json
{
  "layout": "<chosen_layout>",
  "theme": "minimal",
  "separator": "<chosen_separator>"
}
```

## Step 4: Register Statusline

Add this to the user's `~/.claude/settings.json` under the `statusLine` key:

```json
{
  "statusLine": {
    "type": "command",
    "command": "node ${CLAUDE_PLUGIN_ROOT}/scripts/index.js"
  }
}
```

## Step 5: Confirm

Tell the user: "cc-dash is configured! Send a message to see your new statusline. You can re-run `/cc-dash:setup` anytime to change settings."
