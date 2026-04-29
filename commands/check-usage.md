---
name: check-usage
description: Display current rate limit status in detail
---

# Check Usage

Display the user's current Claude Code rate limit status in a readable format.

## What to Show

Read the rate limit information that Claude Code provides in the statusline JSON. Present it like this:

```
cc-dash Usage Report
─────────────────────
5h Rate Limit:  {pct}% used — resets in {countdown}
7d Rate Limit:  {pct}% used — resets in {countdown}
Context Window: {pct}% used
```

## Severity Levels

Color the percentages based on usage:

- 0-49% → green (ok)
- 50-79% → yellow (warn)
- 80%+ → red (critical)

## Note

Rate limit data is only available after the first API interaction in a session. If no data is available yet, inform the user they need to send at least one message first.
