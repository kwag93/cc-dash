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
5h Rate Limit:  {icon} {pct}% used — resets in {countdown}
7d Rate Limit:  {pct}% used — resets in {countdown}
Context Window: {pct}% used
```

## Icons

Use these icons based on 5h usage:
- ☕ 0-25% (relaxed)
- ⏳ 26-50% (moderate)
- ⚡ 51-75% (active)
- 🔥 76-89% (caution)
- 🚨 90%+ (nearly exhausted)
- ⏰ resets within 30 minutes

## Note

Rate limit data is only available after the first API interaction in a session. If no data is available yet, inform the user they need to send at least one message first.
