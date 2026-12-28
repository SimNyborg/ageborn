I Bases og Backdrops er rækken med otte alder-knapper erstattet af én knap med alderens navn, der åbner en liste, og kortene står nu helt over fanebjælken på alle telefoner.
Tastaturet mister ikke længere fokus, når man skifter samling, og i General kan man se alle syv ansigtsdele på smalle telefoner og nå resten med musen på en computer.
Fortryd og Shuffle er nu ens knapper med ord, og Fortryd er rettet, så den er mindst 44 px bred og ikke rører portrættet.

# Item 61, package P6: Customize in four groups (cloud report)

Branch `item61-p6`, from `origin/main-ipy06f` at `99bd700`. Plan section: `docs/design-history/item61/simplicity-plan.md`,
"P6. Customize (finding 10)". Round 0 was `f21affd` (reviewed at `d4d9ee2`, verdict FIX). This report covers round 1;
the round 0 build is summarised at the end.

## Round 1: every FIX and nit

| # | Review point | What I did |
|---|---|---|
| FIX 1 | Bases and Backdrops over 13, cards under the tab bar | The age row (8 tabs) is now **one chip** on the heading line: the age's glyph, its name and a caret, with a NEW dot when another age holds new items. It opens the shared `Sheet` with one row per age (dot, check on the current one); a row picks the age and closes the sheet. The repeated "Base skin · Age" heading is gone; Backdrops keeps "Scene" before the chip. The chip's line takes the chip's visible height only (its 44 px hit area reaches into the gaps), and phones 380 px tall and less get 6 px less panel padding and flatter card windows. The first card row now ends above the tab bar at 844 x 390 (Bases 320 / Backdrops 324 vs bar 328), 800 x 360 (295 / 295 vs 302) and 667 x 375 (299 / 305 vs 313). Chrome 14, 15 with the live stage's damage toggle (was 21). |
| FIX 2 | Keyboard focus dropped to the body on a segment change | The segment row is **rendered once**: the screen owns one node (`groups.ts` `SegmentContext`) and renders the row into it with `createPortal`; each segment's `MockLayout` hosts that node at the head of its list column and wraps its list in its own tabpanel (`#cust-seg-panel`, labelled by the segment tab). After a keyboard change, focus goes back to the new segment tab. e2e asserts `document.activeElement.id` is `cust-seg-tab-backdrops`, then `cust-seg-tab-flags`, after ArrowRight; a unit test asserts the row is the same DOM node across changes. |
| FIX 3 | The panel no longer faded on a segment change | The segment's panel and the preview fade in (`ui-fade` 200 ms, 150 ms under reduce motion); e2e checks the animation is set. |
| FIX 4 | A mouse could not reach Backdrop, Frame, Banner, Title, Portrait | The selected part tab scrolls into view on every change (44 px margin; instant the first time and under reduce motion), a vertical mouse wheel scrolls the strip sideways, and a thin scrollbar shows under `pointer: fine`. |
| FIX 5 | The face row cut parts at 800 and 667 | Part tabs share the strip width (`container-type: inline-size`, `clamp(46px, …, 72px)`, 6 px gaps), so the seven face parts show whole at 844, 800 and 667 px with Hat peeking under the edge fade. General after a change: 19 at 844 x 390, 20 at 1280 x 720. |
| FIX 6 | Extend the spec | `simple-customize.spec.ts` now caps Bases and Backdrops (15, after waiting for the live stage) and General after a change (19 phone, 22 desk); checks the first seven part tabs sit whole in the strip at 844, 800 and 667; checks the first card row of Bases and Backdrops ends above the tab bar; checks focus and fade on ArrowRight; opens the age sheet (chip ≥ 44 px, one pressed row, a row picks and closes). |
| 7 | Undo and Shuffle in one style | Both are `Button kind="secondary" size="s"` with icon over word ("Undo", "Shuffle"). Request for a shared stacked variant: `docs/requests/i61-p6-edgefade.md`. While measuring I found Undo was only 38 px wide (32 px at 667): the base rule `min-width: var(--minw)` outranked my plain `min-width`. Fixed through `--minw` (52 px, 46 px under 700 px wide); the spec now checks both buttons are ≥ 44 x 44 px. |
| 8 | Groups share their first segment's icon | New `BattlefieldTabIcon` (hill, sky, pennant) and `EmotesGroupIcon` (speech bubble with a grin) in `customize/icons.tsx`. |
| 9 | Last segment only per visit | Kept per group for the session (module map `lastSegment` in `groups.ts`); a segment with NEW items still wins, so a dot leads to its item in one tap. |
| 10 | Unused class, dead branch | `cust-panel--seg` now carries the fade and the short-phone padding; the `look` branch in `body` is gone (`look` maps to General's Banner slot on entry). |
| 11 | `useEdgeFade` copies `Tabs` | Request filed: `docs/requests/i61-p6-edgefade.md` (export from `components/Tabs.tsx`; P6 then deletes its copy). |
| 12 | New unit tests in their own file | `src/ui/screens/test/simple-p6.test.tsx` (groups and NEW dots, session memory, NEW before memory, one row node, age chip); it resets the session map after each test. |
| 13 | Orchestrator notes | See "Requests for the orchestrator" below. I folded the stale "Phone layout" paragraph of ui-plan 4.5 myself (my section). |
| 14 | Undo and Shuffle on the portrait corners at 667 | Under 700 px wide the pair slims (46 px, 2 px inset): at 667 Undo ends at 78 and Shuffle starts at 209, the frame spans 91-196. The spec checks this at 844 and 667. |
| 15 | Notes for the lead | The age strip that ran 9 px past the edge no longer exists. Troops' 11 px rarity labels and hardware Back with the item-info modal are not P6 changes; left for the lead. |

## Targets (chrome, `tests/e2e/controls.ts`, real flow with the tab bar)

| Screen | Viewport | Baseline (`99bd700`) | Target | Round 0 | Now |
|---|---|---|---|---|---|
| General | 844 x 390 | 22 | ≤ 18 | 18 | **18** |
| General after a change | 844 x 390 | 22 | 19 (review) | 19 | **19** |
| General | 1280 x 720 | 24 | 21/22 (review) | 21 | **19** (20 after a change) |
| Troops | both | 13 | ≤ 9 | 9 | **9** |
| Battlefield › Bases, Backdrops | both | 21 | ≤ 13; lead accepts ~15 | 21 | **14** (15 with the live stage's damage toggle) |
| Battlefield › Flags, Decorations | both | 13 | ≤ 13 | 13 | **13** |
| Emotes › Emotes, Quotes | both | 13 | ≤ 11 | 11 | **11** |
| Clipped group or segment tab at 844, 800, 667 | | Quotes, General cut | none | none | **none** |
| Face parts cut at 800 or 667 | | yes | none | cut | **none** |
| First card row under the tab bar (Bases, Backdrops) | 844, 800, 667 | yes | none | yes | **none** |

Desktop General fell from 21 to 19 because the part tabs no longer have a fixed 58 px width: at 1280 eight tabs and
part of the ninth show (Face to Hat, Top peeking). Hit areas: every group, segment and part tab, the age chip, Undo and
Shuffle are at least 44 px; age rows in the sheet are 48 px.

## Tests and checks (round 1)

- typecheck and lint clean; `npm run build` green.
- Whole vitest suite: 611 files passed (1 skipped), 11,813 tests passed (3 skipped). Customize files:
  `customize.test.tsx` (age clicks go through the chip's sheet; "Scene" heading plus the chip), `simple-p6.test.tsx`
  (new), `general.test.tsx`, `customizeStage.test.tsx`, `customizeIcons.test.tsx`.
- e2e (Chromium, `playwright.local.config.ts` against my preview): `simple-customize.spec.ts`, `customize.spec.ts`
  (picks ages through the chip), `flagAtlas.spec.ts`, `darkMode.spec.ts`, `tester.spec.ts`: 31 passed, and the
  extended `simple-customize.spec.ts` with `tester.spec.ts` again after the Undo fix: 13 passed.
  `memory.spec.ts` "review 2: Customize browsed through every age" (picks ages through the chip): passed.
- `ui-budget.spec.ts -g customize`: 14 passed, 4 failed. The 4 are the item 55 cases on `.ui-tabs--age` in
  Backdrops (rows 507 and 508, with and without the notch): that strip no longer exists. Fix below; I ran the fix in
  a temporary copy of the spec (not committed): 6 of 6 passed.
- AI-tells pass (Part 8) on the new strings: "Scene" and "Choose an age" are plain words that say what the line and
  the sheet do; no em dash; sentence case. The two new group icons follow the existing tab icon style (same stroke,
  palette and size) and were checked at game scale next to Troops' and General's icons.

## Requests for the orchestrator (files I may not edit)

`tests/e2e/ui-budget.spec.ts`, lines 507-508 (verified in a temporary copy, 6 passed):

```ts
    { screen: 'customize-backdrops', strip: '[data-testid="cust-seg-battlefield"]', keys: ['End'] },
    { screen: 'customize-backdrops', strip: '[data-testid="cust-seg-battlefield"]', keys: ['End', 'ArrowLeft'] },
```

- Line 509 (`customize-emotes`, `.ui-tabs--folder`) still passes; it now measures the group strip. The reviewer's
  suggestion `[data-testid=cust-seg-emotes]` (the Emotes/Quotes segment row) also works; either is fine.
- ui-budget rows for desktop General: 19, 20 after a change (ui-plan 4.5 records it).
- DESIGN edit for the lead: A9 Customize row: "Four groups: General, Troops, Battlefield (Bases, Backdrops, Flags,
  Decorations), Emotes (Emotes, Quotes); segments at the top of the list column; Bases and Backdrops pick the age with
  one chip that opens a sheet."
- `docs/requests/i61-p6-edgefade.md`: export the strip fade from `components/Tabs.tsx`, and a stacked small Button.

## Shots

Under `docs/design-history/item61/p6/` (quantised PNG): before `before-general_844.png`, `before-bases_844.png`;
after `after-general_844.png`, `after-general-changed_844.png`, `after-battlefield-bases_844.png`,
`after-backdrops_844.png`, `after-backdrops_800x360.png`, `after-age-sheet_844.png`, `after-emotes_844.png`,
`after-troops_844.png`. I looked at every group and segment at 844 x 390, 800 x 360, 667 x 375 and 1280 x 720, and
at the age sheet at 844 and 667.

## Round 0 in short (`f21affd`)

Four folder group tabs (General, Troops, Battlefield, Emotes) replace eight tabs and fit at 667 px; Battlefield and
Emotes show their collections as a pill segment row at the head of the list column, so the preview keeps its height;
segments drop their icons under 760 px; NEW dots on group and segment; the router's `CustomizeTab` ids are unchanged,
so every deep link lands on its segment; Undo shows only after a change; new strings `ui.customize.groupBattlefield`
and `ui.customize.groupEmotes`. Pill `Tabs` rather than `Segmented`, because the NEW dot needs a tab badge and the tests
a test id per option.

READY FOR REVIEW 0416c66
