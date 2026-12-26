# Request from FIX55-UI (item 55 P3, ui-11): the live "new" markers off the destructive red

To: the owners of `src/ui/components/cardTile.css` and `src/ui/screens/customize/customize.css`.

ui-11 moved `.ui-tag--new` (`theme.css`) from the destructive red to `var(--ui-good)` with `var(--ui-ink)` text: red
means "danger" or "remove" everywhere else in the game, and a new card or cosmetic is good news. The reviewer
(REVIEW round 1, nit 2) found that `.ui-tag--new` is used only on the dev components page; the markers a player sees
are still red:

- `src/ui/components/cardTile.css` `.ui-card__new`: `background: var(--ui-destructive);`
- `src/ui/screens/customize/customize.css` `.cos-tile__new`: `background: linear-gradient(180deg, #ff7a6a, #e5413a);`

Requested change, colour only (sizes, motion and placement unchanged):

```css
/* cardTile.css */
.ui-card__new {
  background: var(--ui-good);
  color: var(--ui-ink);
}
/* customize.css */
.cos-tile__new {
  background: linear-gradient(180deg, #7fe0a0, var(--ui-good));
  color: var(--ui-ink);
  text-shadow: none; /* the dark shadow was for white text */
  text-transform: none; /* sentence case, as ui-11 did for the other tags */
}
```

Check the text contrast at game scale (844 x 390) next to the rarity frames, and keep `.cust-newdot` in step if it
marks the same thing.
