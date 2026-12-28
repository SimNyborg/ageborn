## Item 61 P2 round 2 (570201e9): PASS

Reviewer: cloud reviewer REV-I61-p2, 2026-12-28. Branch `origin/item61-p2` at `570201e9` (code `d59a1461`), compared with round 1's `f908f076`. Both were built and served with `vite preview`; widths, counts and shots were taken with Playwright and `tests/e2e/controls.ts`.

### Summary

The round 1 FIX is done. The Skirmish setup's difficulty and length pickers now share the full width of the options column, every segment is at least 62 px wide and 44 px tall on phones (91 x 52 on a desktop), and the builder's hit-area test checks width as well as height. The three nits are taken: the length chip and its menu both say "Last Base Standing", all five Modes rows are in view at 844x390 and 667x375, and the desktop setup uses the medium size so it no longer looks like a stretched phone screen. The change since round 1 is small (two CSS blocks, one chip label, two test edits), stays in P2's paths, and moves no other target. All gates are green apart from the four expected `ui-budget` UA-01 rows, and the builder's replacement row makes them pass. One small nit is new (finding 1 below), and it does not block.

### Round 1 items

| # | Round 1 item | Status |
|---|---|---|
| 1 FIX | Skirmish difficulty buttons under 44 px wide; the test checked only height | **Fixed.** Measured widths, all five the same: 67 px at 844x390 (DPR 2) and 844x340, 62 at 800x360, 65 at 667x375, 91 at 1280x720 (height 44, 52 on desktop). Length segments 105-154 px. Every segment is hit at its centre, no sideways overflow, Play on screen at every size. `simple-home.spec.ts` now filters on `x.w < 44` and runs at 667x375 too. The check bites: the same width rule fails on the round 1 build (Easy 30, Hard 31, Expert 41 px) |
| 2 nit | Chip said "No clock", menu said "Last Base Standing" | **Fixed.** The chip shows the row's own name (`formatName`), at 844x390, 1280x720, 667x375, 844x340 and 745x250 (36 px chip) without overflow. The unit test asserts it and that "No clock" is gone. The menu row keeps "7 ages · no clock" as its detail line |
| 3 nit | Skirmish row below the fold in the Modes panel on phones | **Fixed.** A short-screen rule (`max-height: 420px`: 50 px rows, tighter headings) puts all five rows in view at 844x390 and 667x375 (last row ends at 368 px). At 800x360 and 844x340 Skirmish is half cut, which shows that the panel scrolls. The e2e test now asserts all rows in view and at least 44 px tall at 844x390 and 1280x720 |
| 4 nit | Desktop Skirmish setup looked sparse | **Fixed.** Above 480 px of height the pickers are the medium size (52 px) and fill the column next to a wider label. The screen now reads as a finished page. The empty band under the General grid is still there, because the grid holds ten Generals; that is fine |
| 5 | `ui-budget.spec.ts` UA-01 red until its row changes | **Still red as expected, and the replacement works.** In a scratch copy (not committed) with the report's row (segments `skirmish-difficulty` and `skirmish-format`, `toBe(8)`, width pushed and filtered with `x.w < 44`) all four sizes pass on `570201e9`, and the same copy fails on `f908f076` with the old 30/31/41 px widths. The orchestrator should apply it on merge |
| 6, 7 | Ladder · vs AI reward line; filed requests | Unchanged, no action asked in round 1 |

### Targets (chrome, `controls.ts`, 844x390 / 1280x720)

| State | Target | Round 1 | Round 2 |
|---|---|---|---|
| Home, Ranked | 17 | 17 / 17 | 17 / 17 |
| Home, Ladder · vs AI | 17 | 17 / 17 | 17 / 17 |
| Home, Quick | 17 | 17 / 17 | 17 / 17 |
| Home, Daily | 17 | 17 / 17 | 17 / 17 |
| Home, Last Base Standing | 17 | 17 / 17 | 17 / 17 |
| Home, Skirmish | 17 | 17 / 17 | 17 / 17 |
| Home, the War Path card's visit | 16 | 16 / 16 | 16 / 16 |
| Home, first visit after onboarding (real flow) | 16 | 16 | not re-walked: no code on that path changed since round 1 (only CSS and the chip label), and `onboarding.spec.ts` is green |
| Modes panel | 6 | 5 rows + Close | 6 at every size, all five rows in view at 844x390 |
| Skirmish setup (1280x720) | 11 (14 − 3) | 9 own root, 11 page | 9 own root, 11 page |

No control under 44 px on any Home state at either size. Starting a battle, changing mode, length and deck cost the same taps as in round 1 (the flows did not change). The A/B/C deck switch is still on Home's plate (owner item 24), Ladder · vs AI is still its own row in the Modes panel, and nothing is cut off apart from the optional row in finding 1.

### Gates

| Check | Result |
|---|---|
| `npm run typecheck`, `npm run lint` | clean |
| `npx vitest run src/ui src/app tests/integrity` | 172 files passed (1 skipped); 1,928 tests passed, 2 skipped |
| e2e, Chromium, `--workers=1`, against the `570201e9` preview: `simple-home`, `homeLive`, `modes`, `onboarding`, `army`, `flows`, `darkMode`, `ux`, `controls`, `boot`, `tester`, `ui-budget` | 408 passed, 1 skipped, 4 failed. The 4 are `ui-budget` UA-01 at its four sizes (item 5 above); the replacement row passes them |

### New findings

**FIX:** none.

**Nits**

1. **At 667x375 the Standard levels row starts exactly where the action bar begins.** The labels now sit above the pickers below 700 px of width, which pushes the options column 18 px further down. In round 1 the toggle's top half showed above the bar (a hint that the column scrolls); now it is fully hidden until the player scrolls (toggle top 315 px, bar top 316 px). It is an optional setting that starts off, the column scrolls fine and the toggle is a full-size target once in view, so this does not block. A cheap fix if wanted: a little less space between the Format caption and the row, or the 50 px rows trick from the Modes panel on short screens. 844x390, 800x360 and 844x340 are unchanged from round 1 (toggle fully in view at 844x390).
2. **Scope check:** the code change touches `home/lobby.css`, `home/plate.tsx` (label and its table comment), `modeSelect/modeSelect.css`, plus P2's own tests (`interactions.test.tsx`, `simple-home.spec.ts`), its report and shots. No package.json, lockfile, sim, AI, meta, save or string change. The removed `.skirmish__row--diff` class is still on the row in the TSX but now has no rule; harmless.

### Images for the owner

- `docs/reviews/item61-p2/skirmish-setup_r1-r2_phone.png`: the Skirmish setup at 844x390, round 1 (narrow Easy and Hard) beside round 2 (five even buttons that fill the column).
- `docs/reviews/item61-p2/modes-sheet_r1-r2_phone.png`: the Modes panel at 844x390, round 1 (Skirmish below the fold) beside round 2 (all five rows in view).
