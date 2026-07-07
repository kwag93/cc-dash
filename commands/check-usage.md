---
name: check-usage
description: Show current 5h/7d rate limit usage, context, and session cost from the cc-dash snapshot
allowed-tools: Read, Bash, Glob
---

# Check Usage

Display the user's current Claude Code rate limit status, context usage, and session cost by reading the snapshot file that cc-dash writes on every statusline render. You cannot read the statusline's stdin JSON directly — it is piped only to the statusline process — so use the snapshot file instead.

## Step 1: Resolve the temp directory

The snapshot lives in the OS temp directory:

- macOS: `$TMPDIR` (fall back to `/tmp` if unset)
- Linux: usually `/tmp`

Resolve it reliably with either:

```bash
node -e "console.log(require('os').tmpdir())"
```

or:

```bash
echo "${TMPDIR:-/tmp}"
```

## Step 2: Read the snapshot

The expected path is:

```
<tmpdir>/cc-dash-status-${CLAUDE_SESSION_ID}.json
```

`${CLAUDE_SESSION_ID}` is substituted by Claude Code with the current session's ID. Read that file.

If it does not exist (e.g. cc-dash isn't installed, or no statusline render has happened yet this session), use Glob to find `<tmpdir>/cc-dash-status-*.json` and fall back to the most recently modified match.

If no snapshot file exists at all, tell the user: rate limit data is only available after the first API interaction in a session, so they need to send at least one message first (and confirm cc-dash is installed as their statusline).

## Step 3: Present the report

The snapshot JSON has this shape:

```json
{
  "session_id": "...",
  "model": "Opus 4.6",
  "rate_limits": { "five_hour": { "used_percentage": 23, "resets_at": 1234567890 }, "seven_day": { ... } },
  "context_window": { "used_percentage": 58 },
  "cost": { "total_cost_usd": 0.42 },
  "updated_at": 1234567890123
}
```

Compute each countdown as `resets_at` (epoch seconds) minus the current time, and format it as days/hours or hours/minutes. Present it like this:

```
cc-dash Usage Report
─────────────────────
5h Rate Limit:  {pct}% used — resets in {countdown}
7d Rate Limit:  {pct}% used — resets in {countdown}
Context Window: {pct}% used
Session Cost:   ${cost}
```

If `rate_limits` is null in the snapshot, omit the 5h/7d lines and note that rate limit data isn't available yet.

## Severity Levels

Color the percentages based on usage:

- 0-49% → green (ok)
- 50-79% → yellow (warn)
- 80%+ → red (critical)

## Note

Rate limit and cost data are only available after the first API interaction in a session — the snapshot file is written by cc-dash each time the statusline renders. If no snapshot is available yet, inform the user they need to send at least one message first.
