# Cloud report: item 61, P4 (Army, Card detail and Album)

**Til ejeren:**
Army har nu én alderslinje "‹ Stone Age ›" i stedet for en række faner, og Fortryd og Auto-udfyld vises kun, når de kan gøre noget.
Kortsiden viser højst Opgrader, Brug og Lav kopi; "Vis odds" er væk, og et kort, du mangler, viser Lav som hovedknap og hvor det findes.
Album har én aldersvælger og Filtre i stedet for 16 knapper; alt kan stadig nås, bare med færre knapper på skærmen.

## What was built

Section "P4. Army, Card detail and Album" of `docs/design-history/item61/simplicity-plan.md`, with Step 0's
correction (Army returning stays at 19 before, so Undo shows only after a change).

- **Army header:** the age stepper (`warplan/AgeStepper.tsx`): arrows with a count of fillable empty slots that way,
  the age's name with "2 empty slots" (or its status) under it, a padlocked next arrow at the last reached age whose
  tap says how the next age opens. Ages are read from content (`ageSteps`, `fillableSlots` in `model/plan.ts`). The
  deck switch without the pencil, Undo only after a change, Auto-fill only while an owned card could fill an empty
  slot, and More (Who beats whom, Rename deck, Copy from). Back and "More ages" are gone.
- **Army board:** slot names on phones (12 px bold, wrapping to two lines), the advisor's warning in words with a 44 px hit, "Average level
  3.9", the locked Fort slot as "War Path Bronze 4", "or", trophy, "400" at 12 px, and one "Album · 8/34 found" button
  in place of the Locked line and the Album button.
- **Army first open** (first visit before the onboarding is done): the board, the hint and the tabs only, until the
  first change.
- **Card detail:** no Show odds anywhere; Craft copy only while copies are short; a card not found yet has Craft as the
  primary ("Unlocks this card") and "Found in Time Capsules" (or "... from Arena N"); the showcase plays with no controls
  over it, and a tap brings the caption and play/pause up for 3 s; "Per enemy" and Card by card under More stats.
- **Album:** the bar is the tabs, the total, one age picker ("Stone Age · 20/34 ▾", a sheet of every age with its
  count; the glide is unchanged and starts once the sheet has closed) and Filters (Have / Missing / All moved inside).
  "No. 001" at 12 px. `chipStrip.ts` and its test are deleted.

## Targets (chrome controls, `tests/e2e/controls.ts`)

| Target | Baseline | Now (phone 844x390 / desktop 1280x720) |
|---|---|---|
| Army header 12 → 6-8 | 12 (q-m11) | 6 (7 with Auto-fill in `army-warn`) |
| Army first open 12 → 5 (tabs) | 11 (r-14) | 5 / 5 |
| Army returning 19 → ≤14 | 19 / 17 (q-m11, g-army-mid) | 12 / 12 (`army-warn`: 14 / 14) |
| Card detail at rest 7 → ≤4, + Craft copy only when copies are missing | 7 / 9 (g-card-bonker) | 4 / 6 (bonker: Back, More stats, Craft copy, Upgrade; desktop adds the two skin options beside the stage) |
| Card detail, a card not found yet: 3 | (new) | 2 / 3 |
| Album 14 → 6 | 14 / 16 | 6 / 6 |

Other screens from the plan's list: q-m12 21 → 14, q-m13 20 → 13, q-m14 3 → 2, q-m33 7 → 3 (phone), g-card-meteor_shower
4 → 3, g-card-archer_tower 7 → 4, g-warPlan-mid (from the War Path, with Back) 14 → 8.

## Decisions (also in `docs/decisions.md`, "Item 61, P4")

- Counts on the stepper and the line under the name count only slots an owned, unplaced card could fill; empty slots
  are named before advice.
- Auto-fill shows while any reached age has a fillable slot (it fills every age), not only the shown age.
- First open = first visit while `tutorial.step < 4` and `ui-seen.army` unset; the first change or leaving sets it.
- Copy from runs in place in the More sheet (existing copy, toast and Undo); Rename opens the existing deck sheet.
- The desktop keeps the locked grid under the Album row (tiles, no chrome); phones show the silhouettes inside it.
- The showcase controls come up on a stage tap and fade after `SHOWCASE_CONTROLS_MS` (3,000); they stay while paused,
  under Reduce motion and during a signature beat.
- The Album's glide starts after the age sheet has closed: started at once, the focus returning mid-glide stopped the
  smooth scroll and the landing check finished it instantly (the e2e glide test caught it).
- Slot names on phones are 12 px, not the plan's 11 px: `ui-budget` allows 11 px only inside a `[data-tag]`, and the
  name lives in the shared `CardTile` (not mine). At 12 px they wrap to two lines inside the slot.
- `ui.card.craftUnlock` now reads "Unlocks this card" (it sits under Craft's price).

## Strings

Added: `ui.army.more`, `ui.army.ageEmpty.one/other`, `ui.army.avgLevel`, `ui.army.albumRow`, `ui.army.agePrev`,
`ui.army.ageNext`, `ui.army.ageLocked`, `ui.army.renameDeck`, `ui.card.foundIn`, `ui.dex.agePick`. Changed:
`ui.army.fortLockedPath` ("War Path Bronze 4"), `ui.card.craftUnlock`. **Now unused (not deleted, as asked):**
`ui.army.avg`, `ui.army.avgShort`, `ui.army.moreAges`, `ui.army.moreAgesReason`, `ui.army.undoNone`,
`ui.armyAge.albumShort`, `ui.armyAge.lockedNone`, `ui.armyAge.lockedOwned`, `ui.card.oddsTitle`, `ui.card.showOdds`.
They are listed in `strings.test.ts`'s retired set so the unused-key check stays green.

## Shared files touched (only what my screens need)

- `src/dev/screens/page.tsx`: one block appended (`army-first-open`, `card-unowned`).
- `src/ui/screens/test/interactions.test.tsx`, `strings.test.ts`, `army.test.ts`, `collectPlaces.test.tsx`,
  `cardDetail/test/counterCards.test.tsx`: assertions about my screens only.
- e2e: `army.spec.ts`, `album.spec.ts`, `album-jump-engines.spec.ts`, `albumSteps.ts` (a jump is now picker + age),
  `showcase.spec.ts`; new `simple-army.spec.ts`. The album strip-stability test is rewritten for the picker (only the
  picked age is named during a jump; Filters does not move).
- `docs/ui-plan.md` 4.2, 4.3, 4.4: an "Item 61, P4" block each.

## For the orchestrator

- **ui-budget rows:** no change needed. `card-locked` (friar on a new save) now has one primary (Craft), which
  `primary: false` allows.
- **DESIGN edits (not applied):** "age tabs" becomes "an age stepper" at lines 921 (A9 builder), 5369 and 6048
  (A18.9.3); DESIGN has no Show odds line for Card detail (that lives in ui-plan 4.4, updated).
- **P2:** no request; `DeckSwitch` is used without `onEdit`.
- `flow2.mjs` (the audit script) still clicks `army-legend` directly; it now sits in the More sheet, so that one shot
  (m15) is skipped by the script's own timeout. Not changed (not my file).

## Tests run

- `npm run typecheck`, `npm run lint`: clean.
- `npx vitest run`: the whole suite ran once (11,815 passed, 3 skipped, 1 failed: an integrity check on a focus ring
  outside keyboard mode in my CSS). Fixed, and `tests/integrity` rerun green.
- e2e (local config, Chromium, my preview): `simple-army`, `army`, `showcase`, `forts`, `album`, `album-jump-engines`
  all green; `ui-budget` for every army, card and collection row green (after the 12 px name fix).
- New unit test `src/ui/screens/test/simple-army.test.tsx` (stepper with 5 and 9 ages, Auto-fill and Undo rules,
  first open, More, card bar, album bar).

## Committed shots

`docs/design-history/item61/p4/`: army-returning, army-first-open, army-more, card-detail, card-unowned, album,
album-age-picker (all 844x390, 256 colours).

## Not done

- WebKit and Firefox e2e were not run here (no browsers for them in this container); CI runs WebKit.

## Questions

None.

READY FOR REVIEW 54bd8ab
