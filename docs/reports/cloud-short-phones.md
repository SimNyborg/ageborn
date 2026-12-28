# SHORT-PHONES: every list screen fits a short phone (cloud report)

Branch `short-phones`, from `main-ipy06f`. Brief: `docs/briefs/short-phones.md`.

## What I did

1. **Sweep.** In a production build (`vite build` + `vite preview`, the real game through `?dev=1&game=1` past
   onboarding; the screens gallery for the Result, Mode select, Profile, Settings and a mid-game Army) I opened every tab
   root and list screen at 844 x 340, 800 x 360, 667 x 375 and 844 x 390 in Chromium, measured where the first row of
   tiles ends against the tab bar (or the scrolling box that holds it), and ran the item 59 overlap collector
   (`tests/e2e/overlap/collect.js`) on each for cut text and overlaps. The table is below.
2. **Fixes**, each at its cause and only at short heights (844 x 390 and 1280 x 720 look as before, except the skin
   tiles, which were cut at 844 x 390 too):
   - **Customize** (`customize.css`, `CustomizeScreen.tsx`): at 380 px of height and less, as a tab root, the head band
     folds away. The title stays for screen readers and the screen's focus on open, out of sight; the found count
     ("8/491 found") stands at the right end of the group row, where the row had empty room. That gives the list 40 px
     back, so every group and segment shows its first row whole, and the cards keep the 3:2 windows they have at
     844 x 390 instead of the flatter 9:5 windows the old 380 px rule used (which cropped the bases too small to read).
     One rule for Bases, Backdrops, Flags, Decorations, Emotes, Quotes, Troops and General. With Back (Customize opened
     as a sub-screen, no tab bar) or under 600 px of width the head stays as it was.
   - **Skin tiles** (`collection.css`, Customize > Troops and Album > Skins): on phones (480 px tall and less) a tile
     lies on its side: the portrait (88 px) at the left; name, troop, rarity and Craft (or Equipped) stacked at its right.
     Upright, a tile stood 248 px tall, so the first row's Craft was cut at every phone height, 844 x 390 included.
   - **Army** (`warplan.css`): at 370 px and less the "Available · N" heading stands left of the class headings instead
     of on its own line, the band's slots are 50 px instead of 58 (still 44+ px targets) and the paddings pack a few px
     tighter. The pool's first row now shows its names and gems whole at 844 x 340 (it was 29 px short) and 800 x 360
     (4 px short). 667 x 375 already fit and keeps its layout (its narrow pool needs the heading's width).
   - **Army's locked Fort slot** (found by the sweep): at 800 x 360 its trophy route ("or 🏆 400") was cut off under
     "War Path Bronze 4". In the narrow slot the padlock gives way (the dashed rim and the routes say it is locked) and
     the trophy route packs a pixel tighter, so both routes show.
3. **Guard**: `tests/e2e/short-phones.spec.ts` (new). At 844 x 340, 800 x 360, 667 x 375 and 844 x 390 it opens the
   real game and checks that the first row of every Customize group and segment ends at least 6 px above the tab bar,
   and that Army's pool row (a new player's, in the game, and the gallery's mid-game pool in the tab shell) ends at least
   6 px above the pool's edge and the tab bar; the band's slots stay 44 px targets where this rule sets their size.

## Decisions where the brief left a choice

- **Fold the head band instead of moving the age chip onto the segment row.** The segment row has about 95 px free
  beside its four tabs at 844 px: too little for the age chip (138 px) and its found count, and dropping the segment
  icons would cost recognition (U9). Folding the head band frees 40 px for every group at once, not only Battlefield,
  and follows Army's precedent (its title is hidden on phones because the lit tab says where we are). The count moves
  instead of disappearing.
- **A class hook (`cust-root`) instead of `:has(.ui-screen__back)`**: clearer and cheaper; the frame gets it only as a tab
  root.
- **Container queries (`@container ui-root`)** for the new rules, not `@media`: the screens gallery frames the UI root
  smaller than the window, so a media query there sees the wrong height (the old 9:5 rule never applied in the budget
  spec's 844 x 340 frames).
- **Skin tiles change at 480 px, not 380 px**: they were cut at 844 x 390 too, so the fix belongs to every phone height.
  The Album's Skins tab uses the same tile, so it changes with it (one tile design in both places).
- **Army threshold 370 px**: 667 x 375 already fit, and there the "Available" heading beside the groups would cost a
  card per row.

## What I measured

The first row's room above what cuts it off, in px, before → after (Chromium; negative = cut). Customize and Army in the
real game (a new player's save); Army's floor here is the tab bar, the spec also checks the pool's own edge (8.9 px at
844 x 340).

| Screen | 844x340 | 800x360 | 667x375 | 844x390 |
|---|---|---|---|---|
| Army (pool) | -29 → 14.9 | -4.1 → 35.9 | 17.7 → 17.7 | 13 → 13 |
| Customize > General | 68.2 → 108.2 | 88.2 → 128.2 | 95.2 → 139.2 | 110.2 → 110.2 |
| Customize > Troops | -104.5 → 58.4 | -84.5 → 78.4 | -77.5 → 89.4 | -62.5 → 60.4 |
| Customize > Bases | -10.4 → 20.1 | 12.9 → 44.1 | 19.5 → 54.6 | 14.1 → 14.1 |
| Customize > Backdrops | -0.3 → 27.6 | 23.1 → 51.8 | 25.9 → 57.6 | 21.6 → 21.6 |
| Customize > Flags | 15.2 → 45.7 | 38.5 → 69.7 | 45.1 → 80.2 | 39.7 → 39.7 |
| Customize > Decorations | -2.3 → 28.2 | 21 → 52.2 | 27.6 → 62.7 | 22.2 → 22.2 |
| Customize > Emotes | -13.8 → 16.7 | 9.5 → 40.7 | 16.1 → 51.2 | 12.7 → 12.7 |
| Customize > Quotes | -9.1 → 30.9 | 10.9 → 50.9 | 1.4 → 45.4 | 24.9 → 24.9 |
| Capsules (stage buttons) | 30 | 30 | 30 | 30 |
| Progress (first quest) | 106 | 127 | 118 | 149 |

Checked and fine before and after (no change needed): Home (Battle and the plate), Capsules, Progress, Profile and
Settings (scrolling pages, nothing cut at the edges), the Result (win, loss, War Path), Mode select (Play in its action
bar), the capsule summary (a Silver Capsule with four stacks: Done and every tile whole at 844 x 340 and 800 x 360).

Screenshots (before above, after below, 844 x 340):
`docs/reports/cloud-short-phones/customize-bases-844x340-before-after.jpg`,
`docs/reports/cloud-short-phones/customize-troops-844x340-before-after.jpg`,
`docs/reports/cloud-short-phones/army-mid-844x340-before-after.jpg`. I also looked at 800 x 360, 667 x 375, 844 x 390
and 1280 x 720 for every changed screen; 844 x 390 and 1280 x 720 are unchanged except the skin tiles.

## Verification

- `npm run typecheck`, `npm run lint`: clean.
- `npx vitest run src/ui src/app tests/integrity`: 182 files, 2060 tests passed.
- Playwright, Chromium: `short-phones` (12), `ui-budget`, `overlap`, `simple-customize`, `simple-army`, `customize`,
  `army`, `forts` (445 passed); `darkMode`, `simple-home`, `simple-profile`, `simple-capsules`, `simple-result`,
  `flows`, `album`, `ux` (84 passed).
- Before the push, after merging `origin/main-ipy06f`: typecheck, lint and `npm run build` clean; the whole vitest
  suite 630 files, 12066 tests passed (3 skipped).

## Not done, and why

- **WebKit**: not installed in this cloud container (only Chromium; I may not run `playwright install`), so the WebKit
  runs are left to CI. The 6 px margin is there for WebKit's taller font metrics; the tightest case is Army's pool at
  844 x 340 with 8.9 px.
- **Army with two-line names and copies bars** (found, not fixed): a pool card whose name takes two lines ("Hunting
  Wolves", "Mammoth Matriarch") and that shows its copies bar ("1/1 ↑") is 30 px taller than a one-line card. In the
  gallery's `army-warn` pool that row's second name line and bar are cut at the pool's edge at 844 x 390 already
  (pre-existing) and at every shorter height. No padding answer fits it: it needs a layout decision for Army on phones,
  for example the band as a narrow left column, or the copies bar over the card's foot. Proposal for the orchestrator.
- **Army's band at 667 px wide** (pre-existing, not a height issue): the band's width shrinks its slots to 38 px wide,
  under the 44 px target rule. Not touched here.
- **Card Album > Cards**: a scrolling page with no tab bar; its first row's names end below the screen at every phone
  height (844 x 390 included), as before. It reads as a scroll list; not changed.

## Questions for the orchestrator

1. Army with two-line names and copies bars (above): which direction do you want for Army on phones?
2. Is folding Customize's head band on short phones acceptable as the house pattern for other tab roots that need room
   later (Army already hides its title there)?

READY FOR REVIEW 6423bfac (the work and the merge of origin/main-ipy06f; this report line is the commit on top)
