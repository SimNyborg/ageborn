## Item 61 P5 round 2 (0acbb19c): PASS

Cloud reviewer REV-I61-p5, 2026-12-28. Scope: the five round 1 FIX items and thirteen nits from
`docs/feedback/item61-p5.md`, and everything in `git diff 91d01eeb..origin/item61-p5` outside the merge of
`main-ipy06f` (code commit 761cef64). Both 91d01eeb (before) and 0acbb19c (after) were built and served with
`vite preview`; shots at deviceScaleFactor 2.

**Summary.** All five FIXes are fixed and shown at 844x390, 667x375 and 1280x720. Every target is met except
Progress, which reads 12 with the tab bar instead of 11. That is not a builder defect: round 1 assumed the Quests title
could carry the queue rule's tap "with no extra chrome", but `controls.ts` counts every visible button, so any tap to
the rule costs one control, and the only zero-cost option (the caption) reverses the owner's 2026-10-07 decision.
The orchestrator should accept a budget row of 12 for Progress (13 with the board). Gates are green. Three small
nits, none blocking.

### Round 1 items

| Item | Status | Evidence |
|---|---|---|
| FIX 1 "Show all" on phones | **fixed** | After the tap the row wraps: shelf scrollWidth = clientWidth (500/500 at 844, 323/323 at 667; before 601/500 and 388/323 with one tile off-screen), 0 tiles off to the right. `simple-capsules.spec.ts` checks it at all three sizes. Shot `p5r2-showall_844_before-after.png`. |
| FIX 2 Swap reflows the row | **fixed** | Swap width, row height and bar width do not change when armed: 96/64/214 px at 844, 96/64/114 at 667, 96/68/383 at 1280 (before: 88→150 px wide, bar 122→60 px and row 60→65 px at 667). "1 left today" is 12 px. Shot `p5r2-swap-armed_667_before-after.png`. |
| FIX 3 "Full" on a full Sundial | **fixed** | `capsules-sundial-full` reads "Full: your next 34 battles each bring a capsule, win or lose." at every size (before: no "Full"). Unit test `simple-capsules.test.tsx:60`. Report lists the A15.3 wording under DESIGN edits. Shot `p5r2-sundial-full_844_before-after.png`. |
| FIX 4 caption against the owner decision | **fixed** | `quest-rule` count is 0; the Quests title is a 72x44 (90x44 desk) button that shows the same toast ("…Up to 21 can wait…"). Logged in `decisions.md` and the report as a DESIGN line edit. Progress is 12, not 11 (see the targets table). |
| FIX 5 unused key | **fixed** | `warPath.ui.warPathStars` is in the report's "Unused keys". |
| NIT 1 tests | done | Fake-timer lapse test (`simple-capsules.test.tsx:142`), `matchMedia` stubbed both ways (`:165`). |
| NIT 2 outside tap | done | A tap elsewhere returns the button to "Swap" (checked at all three sizes). |
| NIT 3 Sundial time | done | "Next Sundial capsule at …". |
| NIT 4 dead branch | done | `sundialNone` retired; a null `nextAt` only happens when full (`chargesView`). |
| NIT 5 raw colour | done | `--ui-primary-light` in the new CSS. |
| NIT 6 desktop shelf | done | 1280 shows all 6 tiles, no "+N". |
| NIT 7 Settings at 1280 | done in part | "Graphics" heading added (y = 617 of 720); rows not moved, which follows the plan. Fine. |
| NIT 8 Settings at 667 | done | Two columns at 667x375 (before: one). |
| NIT 9 Swap weight | done | Tertiary text button, 48 px tall on phones and 52 on desk; Claim stays the one emphasised action. |
| NIT 10 album specs | declined with a reason | Keeps the Feats › Cards path because `army-album` presets an age. Reasonable. |
| NIT 11 board shot | done (per the report) | Not re-checked; it is a report shot. |
| NIT 12, 13 | orchestrator / older tickets | Not P5. |

### Targets (measured with `tests/e2e/controls.ts` on the dev gallery, after build)

| Target | Phone 844 / 667 | Desk 1280 | Result |
|---|---|---|---|
| Capsules tab chrome 8 | 8 / 8 | 8 | met |
| Shelf tiles at most 5 incl. "+N" (phone) | 5 / 5 | 6, every tile, no "+N" | met |
| Odds entries on the tab: 1 | 1 / 1 | 1 | met |
| Progress at most 11 with the tab bar | gallery 6 (title, Claim, Swap, Trophy Road, Feats, Record); with 5 tabs and 3 Swaps on q-m09 the builder reads 12 | 6 | **12: over by the rule's tap; orchestrator to accept a budget row of 12** |
| Progress with the board (+1) | 7 / 7 | 7 | met (+1) |
| Settings panels 4 / 5 with the board | 4 / 5 | 4 / 5 | met |
| Controls under 44 px on these screens | 0 | 0 | met |
| Horizontal overflow | none | none | met |

### Gates

- `npm run typecheck` exit 0, `npm run lint` exit 0.
- `npx vitest run src/ui src/app tests/integrity`: 172 files passed, 1 skipped; 1,938 tests passed, 2 skipped.
- e2e (`playwright.local.config.ts`, `--project=chromium --workers=1`, `E2E_BASE_URL` at the preview):
  simple-capsules, sundial, flows, onboarding, ux, boot, controls: **42 passed**, no reruns.

### New findings

No FIX.

Nits:
1. **The report contradicts itself.** `docs/reports/cloud-item61-p5.md:107` still says a full Sundial drops the separate
   "Full", and `:111` says Settings uses an ink rule "instead of a 'Graphics' sub-heading". Both are round 0 lines that
   the round 1 changes reversed. Delete or update them in the merge.
2. **The Quests title's accessible name does not contain its visible label.** The button has
   `aria-label="How quests arrive"` while it shows "Quests", so the panel heading reads "How quests arrive" to a screen
   reader (WCAG 2.5.3, label in name). Use visible text plus a hidden suffix, for example the label
   "Quests: how quests arrive".
3. **On phones, "Show all" pushes the Sundial below the fold.** After the tap the Sundial card and the Clay row move
   under the tab bar. They stay reachable by scrolling the side column (`caps-side`, checked at 844 and 667), and the
   player asked to see the shelf, so this is acceptable. If there is a cheap fix, a "Show less" state or keeping the
   wrapped shelf to two rows would bring them back.

### Before/after for the owner

- `docs/reviews/item61-p5/p5r2-showall_844_before-after.png` ("Show all" now wraps every capsule onto the screen)
- `docs/reviews/item61-p5/p5r2-swap-armed_667_before-after.png` (an armed Swap no longer squeezes the quest)
- `docs/reviews/item61-p5/p5r2-sundial-full_844_before-after.png` (a full Sundial says "Full")
