# Feedback: item61-p4

## Round 1 (b8e5a2a0): FIX

Orchestrator, 2026-12-27. The cloud review (branch rev-item61-p4, docs/reviews/item61-p4-r1.md, with images under docs/reviews/item61-p4/ on that branch) follows in full. Fix findings 1-3 (the phone card pool must not lose its first row below the fold at 844x390; the advisor text on desktop; the locked Fort slot text), take the cheap nits (Auto-fill acting on ages out of view is worth fixing: show it only when the age on screen has a fillable slot, or say which ages it fills), push and end your report with a new READY FOR REVIEW line. Finding 5 (SkinOptions data-tile) is not your file: list it as a request.


Reviewer: cloud REV-I61-p4, 2026-12-27. Branch `origin/item61-p4` at `b8e5a2a0`, compared with its merge-base on `main-ipy06f` (`99bd7008`). Both sides were built once and served with `vite preview` (head 8474, base 8484). Shots come from the item 61 capture scripts (`gallery.mjs`, `flow.mjs`, `flow2.mjs`) plus small Playwright walks at 844x390 (touch, deviceScaleFactor 2), 667x375 and 1280x720.

## Summary

The package does what the section asks, and it does it well. The Army header is down from 12 controls to 6 or 7: an age stepper, the deck switch without the pencil, Undo only after a change, Auto-fill only while a slot can be filled, and More. Card detail has no odds link, and Craft copy shows only while copies are short. A card the player has not found yet has Craft as its one primary, with "Found in Time Capsules" beside it. The Album bar has the three tabs, one age picker and Filters. Every chrome target is met or justified. The gates and all 61 e2e tests are green, the new tests fail when the key behaviour is broken, and Back, Esc and browser back behave as before.

It is not a PASS, because the phone Army board got taller. On phones the slot names are now shown at 12 px, and they wrap to two lines. That pushes the card pool down, so at 844x390 the first row of pool cards loses its names, levels and progress bars below the fold. The pool is where the player picks cards, the most-used part of the core loop. At 667x375 the names break mid-word. Two smaller problems with clipped text also need fixing. All three are CSS fixes, not a redesign.

## Targets (chrome controls, `tests/e2e/controls.ts`, measured on the after build)

| Target | Baseline (baseline.jsonl) | Measured phone / desk |
|---|---|---|
| Army header 6 to 8 | 12 (q-m11) / 11 | 6 (q-m11, g-army-mid), 7 with Auto-fill (g-army-warn) / 6, 7 |
| Army, first open: 5 (the tabs), tiles 13 | 11, tiles 13 (r-14) | 5, tiles 13 (r-14, real onboarding) / 5 (gallery `army-first-open`) |
| Army, returning ≤ 14 | 19 (q-m11) / 17 (g-army-mid) | 12 (q-m11), 14 (g-army-warn) / 12, 14 |
| Card detail at rest ≤ 4, + Craft copy when copies are short | 7 (g-card-bonker) / 9 | 4 (Back, More stats, Craft copy, Upgrade) / 6 (adds the two skin options, see nit 5) |
| Card detail, a card not found yet: 3 | (new) | 2 (More stats is below the fold) / 3 |
| Album: 6 | 14 (g-collection-mid) / 16 | 6 / 6 |

Other rows from the section's list, phone: q-m12 slot tap 21 → 14, q-m13 card tap 20 → 13, q-m14 card detail 3 → 2, q-m33 upgrade tap 7 → 3, g-card-archer_tower 7 → 4, g-card-meteor_shower 4 → 3, g-card-spear_hunter 6 → 3, g-army-fort 19 → 12, g-warPlan-mid (from the War Path, with Back) 14 → 8. My base build reproduces every baseline row exactly.

## Gates and tests

- `npm run typecheck` and `npm run lint` are clean. `npx vitest run src/ui src/app tests/integrity`: 171 files passed, 1 skipped; 1,927 tests passed, 2 skipped.
- e2e (`tests/e2e/playwright.local.config.ts`, `--project=chromium --workers=1`, `E2E_BASE_URL` at the branch preview): simple-army, army, album, album-jump-engines, showcase, forts, flows, boot, onboarding and controls ran, and all 61 passed. WebKit was not run here (there is no WebKit browser in this container); CI covers it, including the album glide.
- Mutations: with Undo always shown, `simple-army.test.tsx` fails ("shows Undo only after a change ..."). With Craft copy shown even when copies are full, it fails ("an owned card shows Craft copy only while copies are short"). Both changes were reverted.
- Scope: every changed source file is P4's, or it is a shared test or dev file that the section allows (`src/dev/screens/page.tsx` gets one appended block, plus assertions in the shared tests about P4's screens). The string changes stay in `ui.card`, `ui.army` and `ui.dex`, and no keys were deleted (the report lists the unused ones). There are no changes to rules, economy, saves, sim or AI, and no hard-coded visuals. `chipStrip.ts` and its test were removed cleanly, and nothing else imports them.
- Copy: the new strings are in sentence case, with no "free", no emoji and no abbreviations ("Average level", "Found in Time Capsules", "Rename deck Rush", "{age} opens as you win War Path levels or climb arenas"). I found no AI tells.

## Flows walked (844x390, touch)

- Fresh save: the real onboarding reaches Army's first open (r-14) with only the board, the new card's "New" tag and the tabs. The onboarding e2e passes.
- Returning save (the flow2 save): Army tab → More → browser back closes the sheet and stays on Army. Tap a pool card → card info → Card detail → browser back returns to Army. The Album row opens the Album at this age → the age picker opens, and Esc closes it → Esc returns to Army → browser back goes Home. The base build behaves the same way at every step, with no page errors.
- The stepper walks every reached age, one tap per step. At the last reached age the next arrow shows a padlock, and a tap says "Cosmic Age opens as you win War Path levels or climb arenas". The deck switch is still one tap. Rename and Copy from now take two taps (More, then the choice), which is fine for rare actions. The Album is still one tap from Army. Card detail is reached the same way as before.
- Card detail: at rest the showcase plays with its caption and play/pause hidden. A tap brings them up. Because a tap also pauses the loop, the controls then stay until play is pressed, which is the right behaviour for a paused stage.

## Findings

### FIX

1. **The phone Army board grew, and the card pool is now cut off at the fold.** This is in `src/ui/screens/warplan/warplan.css`: the phone slot-name rules that put the names back on phones at 12 px. The names wrap to two lines ("War Chariot", "Rock Thrower", "Standard Bearer"), so the In battle band grows from 113 px to 146 px at 844x390. The first pool row was 79 % visible before (gallery `army-warn`) and is 55 % visible now; in `army` it was 100 % and is now 75 %. Its names, levels and progress bars are hidden below the fold on the main target (see `docs/reviews/item61-p4/army-phone.png`). At 667x375 the names break mid-word, for example "Tuskbac/k", "Rockslid/e" and "Stampe/de" (`army-667.png`). Before, phones showed no names and the pool row was whole. Picking from the pool is the core loop, so this cannot ship.
   Fix: keep each phone slot name on one line (`white-space: nowrap; overflow: hidden; text-overflow: ellipsis`, no `overflow-wrap: anywhere` or `word-break`), at the plan's 11 px if the name can sit in a `[data-tag]`, otherwise at 12 px. The band must be no more than about 4 px taller than before at 844x390 and 667x375. If one line still costs pool space, hide the names below 700 px width, as base did. Add a check to `simple-army.spec.ts`: at 844x390 and 667x375, the first `cand-` tile's bottom is inside its scroll box, and no slot name has `scrollWidth > clientWidth` from a mid-word wrap.

2. **The advisor's words are cut to "Only..." on desktop.** This is in `.army-bandside` (`warplan.css`, `WarPlanScreen.tsx` around the advisor list). At 1280x720 in `army-warn`, the side column holds the "Average level 6.0" box on three lines, and the advisor pill is cut to "Only...". The plan replaced the "!" with words precisely so they can be read. Fix: give the average level one line (or two) on desktop so the column has room, and let the advisor text wrap to two lines instead of using an ellipsis (keep the 44 px hit). Add a check that `.army-issue__text` is not clipped at 1280x720 and at 844x390.

3. **The locked Fort slot's text runs over its dashed border on phones.** This is in `warplan.css`, in the locked Fort slot rules (`fortLockedPath` is now "War Path Bronze 4"). At 844x390 the four lines ("Fort", "War Path", "Bronze 4", "or 🏆 400") fill the slot to its edges. With Future Age shown, "War Path" crosses the slot's side borders. At 667x375, "Bronze 4" overlaps "or" (`army-667.png`). Fix: fit the lines inside the slot. Use a tighter line height (about 1.05) and drop the "Fort" label above them when the slot is short (the padlock and the band's "Fort" title already say it), or let "War Path Bronze 4" wrap inside the slot's width with `overflow: hidden`, keeping 12 px. Add a check that the text box sits inside the slot rectangle at 844x390 and 667x375.

### Nits

4. **Far age jumps take more taps.** The stepper keeps the step to the next age at one tap, and Army opens at the player's current age, so the common path is no slower. Jumping from Stone Age to Future Age now takes 6 taps; before, it took a scroll and one tap. Suggestion for a later round, or for the owner: make the age name in the stepper open the same age list sheet as the Album's picker (two taps to any age, one pattern in both screens). The name would become a control, so the header could reach 9 with Undo and Auto-fill showing, one over the plan's 8; that needs the orchestrator's nod. I am not blocking on this, because the plan chose the stepper deliberately.
5. **Desktop Card detail counts 6 chrome controls.** The two skin options beside the stage count as chrome because `SkinOptions` (`src/ui/screens/shared/SkinPicker.tsx`, not P4's file) has no `data-tile`, although the plan lists skins as tiles. Without them the count is 4. Send a one-line request to its owner to mark the options `data-tile`, then tighten `simple-army.spec.ts` from 6 to 5 at desktop.
6. **Auto-fill can act on ages out of view.** Auto-fill shows while any reached age has a fillable slot, even when the age on screen is full, and a tap then fills ages the player cannot see. When the shown age is full, the toast could name the ages it filled ("Filled Bronze Age and Medieval Age").
7. `docs/design-history/item61/scripts/flow2.mjs` still clicks `army-legend` directly, so its m15 shot times out (the builder reported this). The orchestrator should update the script to tap `army-more` first.

## Images for the owner

- `docs/reviews/item61-p4/army-phone.png`: Army at 844x390, before and after. The header is much calmer, and the pool row is cut off (finding 1).
- `docs/reviews/item61-p4/card-detail-phone.png`: Card detail at 844x390, before and after. No odds link, and fewer buttons in the bar.
- `docs/reviews/item61-p4/album-phone.png`: Album at 844x390, before and after. One age picker and Filters instead of 16 buttons.
- Also: `docs/reviews/item61-p4/army-667.png` (the small phone, findings 1 and 3).

## Round 2: PASS, merged

Orchestrator, 2026-12-28. The cloud review round 2 (branch rev-item61-p4, docs/reviews/item61-p4-r2.md) passed. Merged onto main-ipy06f (tsc clean; vitest src/ui, src/app, src/capsule, src/i18n, tests/integrity: 2,098 passed). Your package is done; the orchestrator handles the retired keys, the DESIGN text and the requests you listed.

DONE item61-p4
