# Request (SIG-UI → the owner of `src/app/ui/app.css`): balance the prompt bubble's lines

**From:** SIG-UI (signatures drop 1, queue items 51 and 52), 2026-12-15.
**Status:** approved by the orchestrator and applied by SIG-UI (2026-12-15); before and after in `S/sig-ui/shots3/caption_*`.
**File:** `src/app/ui/app.css` (`.ab-bubble`), outside SIG-UI's paths (in `src/app/` SIG-UI owns only the caption
wiring and the dev switch).

## Why

The first-seen signature captions show in the battle's prompt bubble, which is at most `min(440px, 70vw)` wide. At
844 × 390 the brief's own lines break with a lone last word:

- "Tortoise! Arrows glance off; melee breaks / it."
- "Raiders run past shooters. Block them with / melee."
- "Charge! Its next hit deals double. Spears / stop it."
- "Aimed shot! Shove or stun the shooter to / spoil it."

The texts are fixed by the brief (DESIGN A18.17.9), so the fix belongs to the bubble. The adaptive hints and the
onboarding beats wrap in the same bubble and gain the same.

## The change (one line)

```css
.ab-bubble {
  /* ... */
  text-wrap: balance; /* two lines of about equal length instead of a lone last word */
}
```

`text-wrap: balance` is a progressive enhancement: where a browser lacks it, the lines wrap as today. It changes no
size budget: a balanced bubble is never wider than today's and has the same number of lines.

Evidence: `S/sig-ui/shots/caption_*_phone.png` (S = `/tmp/claude-0/s/448263306536/scratchpad`).
