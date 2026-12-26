# FIX55-UI → WP0: one line in `index.html` for the home-screen icon

**From:** FIX55-UI (item 55 audit 2, ui-2), 2026-12-25. **To:** WP0 (`index.html`). **Status:** done (applied by the orchestrator at the fix55-ui merge, 2026-12-26).

`public/apple-touch-icon.png` (180 x 180, the shield and hourglass emblem full bleed on slate) is on the branch
`fix55-ui`. Without a link iOS falls back to a page screenshot on the home screen. Add, next to the favicon line:

```html
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
```

Vite rewrites the absolute public URL with `base` (`/ageborn/`), as it does for `/favicon.svg`. Nothing else changes.
The icon's source SVG is `docs/reports/fix55-ui/apple-touch-icon.svg`.
