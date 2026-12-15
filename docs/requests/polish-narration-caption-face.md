# Request: the narrator's subtitles in the text face

- **From:** Track POLISH (queue item 55, T-U1: the game's own fonts now ship).
- **Why:** `--ui-font-display` used to fall back to the device's font, so choosing it cost nothing. It is now
  "Ageborn Display" (Lilita One), a heavy face meant for titles, buttons, numbers and banners only (the orchestrator's
  rule for the type plan, `docs/ui-plan.md` 3.3). The narrator's subtitles are full sentences at title size, so in the
  display face they read loud and slow; sentences belong in "Ageborn Text" (Signika).
- **Change** in `src/app/narration/narration.css`, `.nar-caption` (line 29):

```css
  font-family: var(--ui-font-text);
```

  The size (`clamp(var(--ui-fs-title-s), 2.5vw, var(--ui-fs-title))`) and weight 700 can stay: Signika's 700 is its
  boldest weight.
- **Check:** a tutorial line on screen at 844 x 390 and 1280 x 720 (the caption wraps to at most two lines).
