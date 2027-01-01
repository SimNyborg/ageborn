**Done (ITEM61-WRAP, 2026-12-28):** `useStripFade` is exported from `components/Tabs.tsx` and used by `Tabs` and General's part strip (the local copy is gone); `Button` has `stacked` (`.ui-btn--stack` in `theme.css`), used by Shuffle and Undo with the same size as before.

# Request: share General's edge-fading strip and a stacked small button (from I61-P6)

- **From:** I61-P6 (Customize in four groups), reviewer round 1 nits 7 and 11.
- **Owner of the files:** `src/ui/components/` (Tabs, Button, theme.css).

## 1. Export the strip behaviour that `Tabs` already has

`src/ui/screens/customize/GeneralPanel.tsx` keeps a local `useEdgeFade(ref)` because General's part tabs are a
custom `role="tablist"` (icon over a 12 px label, the parts' own look), not the shared `Tabs`. It repeats what `Tabs`
does inside: it sets `data-fade-start` / `data-fade-end` on scroll and resize, maps a vertical wheel to sideways
scroll, and scrolls the selected tab into view with a 44 px margin (instant the first time and under reduce motion,
smooth after). Please export it from `components/Tabs.tsx` (for example `useStripFade(ref, selectedKey)`) and use
it inside `Tabs`, so both strips behave the same. P6 then deletes its copy (one import; no visual change).

## 2. A stacked small button (icon over a word)

Shuffle and Undo on General's stage are `Button kind="secondary" size="s"` restyled locally in
`customize/general.css` (`.gen-stage__tools .gen-tool`: column face, 54 px tall, 12 px word, radius 14) so the
pair fits beside the portrait frame. A `layout="stacked"` option on `Button` (or a `ui-btn--stack` class in
`theme.css`) would make this a shared style; other screens with two small tools over art could use it too.

Neither change is needed for P6 to work; both remove local copies.
