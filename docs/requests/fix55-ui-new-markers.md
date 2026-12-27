# Request from FIX55-UI (item 55 P3, ui-11): one look for every "New" marker

**Status: applied (R5 review R3/R9, 2026-12-26).** All four files changed as requested; `ui.card.new` reads "New" with its pin updated. The card tile's label keeps its drop shadow under the 1.5 px inset ink rim, and the Customize and General labels keep their 2 px ink border (the ink rim already). `.ui-tag--new` is in sentence case too.

To: the owners of `src/ui/components/cardTile.css`, `src/i18n/ui.en.json` (with its pin in
`src/ui/components/test/components.test.tsx`), `src/ui/screens/customize/customize.css` and
`src/ui/screens/customize/general.css`.

Revised 2026-12-26 after the orchestrator's round 2 note. The first version asked for green; green already means
"in use" in Customize (the check badge, "Equipped", "In wheel"), so a green New next to a green Equipped would say
the same thing twice. Red means danger or remove everywhere else, gold means equipped or tried on, and the rarity
frames own cyan, amethyst and gold. New now takes none of them: it is a paper label, `var(--ui-new)` (the warm paper
white of the text, `#f4efe4`), with ink text and an ink rim. On the dark tiles it is the brightest small thing on
screen, so it still pulls the eye, and it reads as a fresh label rather than a state.

## Already done on fix55-ui (my own files)

- `src/ui/theme.css`: the token `--ui-new: var(--ui-text);` in the reserved colours, and `.ui-tag--new` uses it
  (paper, ink text, a 1.5 px inset ink rim).
- `src/ui/screens/warPath/warPath.css`: `.wp-unlock__new` (the "Unlocked" label on Home) uses the same look.

## Requested (colour and case only; sizes, motion and placement unchanged)

```css
/* src/ui/components/cardTile.css */
.ui-card__new {
  background: var(--ui-new);
  color: var(--ui-ink);
  box-shadow: inset 0 0 0 1.5px var(--ui-ink);
}

/* src/ui/screens/customize/customize.css and src/ui/screens/customize/general.css
   (.gen-tile__new is the same red pill on frames and banners) */
.cos-tile__new,
.gen-tile__new {
  background: var(--ui-new);
  color: var(--ui-ink);
  text-shadow: none; /* the dark shadow was for white text */
  text-transform: none; /* sentence case, as ui-11 did for the other tags */
  letter-spacing: 0.01em;
}

/* customize.css: the tab dot marks the same thing, so it follows */
.cust-newdot {
  background: radial-gradient(circle at 35% 30%, #fff 0 22%, var(--ui-new) 23%);
}
```

And the card string, which is the one marker still in capitals:

- `src/i18n/ui.en.json` `ui.card.new`: `"NEW"` becomes `"New"` (the Customize marker, `cosmetic.ui.new`, already
  says "New").
- `src/ui/components/test/components.test.tsx:207`: `toBe('NEW')` becomes `toBe('New')`.

Not part of this request: the Capsule show's stamps (`capsule.new`, `capsule.newBang`, `capsule.skinStamp`,
`capsule.legendary`) are set as stamps in capitals on purpose, so they stay.

## Seen at game scale

`docs/reports/fix55-ui/new-markers-paper.png` (844 x 390, CSS injected on the dev screens): the Album row with
Common, Rare, Epic and Legendary frames, the Customize backdrop tiles next to the green Equipped check and the
locked tiles, and Home's "Unlocked" label. Ink on `#f4efe4` is about 16:1.
