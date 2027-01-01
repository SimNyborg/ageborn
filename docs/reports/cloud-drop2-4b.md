# Cloud report: DROP2-PLAY-REVIEW (PLAN-2 steps 4b and 4c, play)

Brief: `docs/briefs/drop2-play-review.md` on `main-ipy06f` f3e0b07c. Branch `drop2-play-review`. Read-only: only new
files under `docs/reviews/drop2-play-review.md`, `docs/signatures/reports/drop2-review-play/` and this report. No
`src/**`, `tools/sim-cli.ts`, DESIGN, content, save or sim file touched, so live behaviour and every hash are
unchanged. The review itself is `docs/reviews/drop2-play-review.md`.

The session was stopped by the account's weekly usage limit on 2026-12-28 at about 09:03 UTC, with the first 4b batch
at 90%. It resumed on 2027-01-01 at 19:20 UTC, pushed what it had, re-ran that batch from the start and finished.

## What was done

1. **4b, the War Path check.** All 20 Gunpowder (W4) and Industrial (W5) levels at Normal, drop 2 (`401860da`)
   against drop 1 (`d4973043`), GATES' stand-in and the starter deck, 200 seeds × 2 sides a row, with
   `sim-cli sigrows --signatures 2` (its War Path rows only: `--short-seeds 0 --level-seeds 0 --mirror 0`). Two runs
   of 16,000 matches, none crashed. Then the PLAN 10.9 lever (the level's bot level) and card diagnoses on the two
   levels out.
2. **The seed scan for `wp.gunpowder.l02`**, and the same scan over every Gunpowder and Industrial level, with a new
   headless tool (`docs/signatures/reports/drop2-review-play/tools/eventScan.ts`) that plays the real sim and AI and
   counts drop-2 events per side and card.
3. **4c, the play review:** 12 real battles in the dev build, three again at 1280 × 720, two in Lite and two in
   Reduce motion; the bots' use of each drop-2 mechanic (headless, with a control); and War Cry, Shield Wall (with
   its glance) and the Steam Tractor's stagger through the 18-cell matrix.

## 4b: the War Path table

New player's win rate, drop 2 against drop 1, 200 seeds × 2 sides a row (400 matches a deck and content), 95% CI of
the paired difference. Bot at the content's bot level, player at the level's live bot level; level modifiers and
boss bases not applied (as in every War Path row). Outputs:
`docs/signatures/reports/drop2-review-play/w4w5/sigrows-l01-05.md` and `sigrows-l06-10.md` (with their JSON).

| Level | General (tier), window | Bot (player) | Stand-in: drop 1 → drop 2 | Drop 2 − drop 1 | Starter: drop 1 → drop 2 | Drop 2 − drop 1 | Within ±10 |
|---|---|---|---|---|---|---|---|
| gunpowder L1 | Moss (2), w1.gunpowder | 4 (4) | 6.3 → 7.9 | +1.6 [−1.7, 5.0] | 5.6 → 8.5 | +2.9 [−0.5, 6.2] | yes |
| gunpowder L2 | Ledger (3), w2.medieval | 4 (4) | 57.4 → 63.3 | +5.9 [−0.2, 11.9] | 59.0 → 64.8 | +5.8 [0.1, 11.4] | yes |
| gunpowder L3 | Kettle (3), w2.medieval | 4 (4) | 6.0 → 7.3 | +1.3 [−1.2, 3.7] | 8.5 → 9.5 | +1.0 [−1.6, 3.6] | yes |
| gunpowder L4 | Moss (3), w2.medieval | 4 (4) | 3.3 → 3.9 | +0.6 [−1.4, 2.6] | 3.3 → 3.4 | +0.1 [−2.2, 2.4] | yes |
| gunpowder L5 | Twins (4), short.bronze | 4 (4) | 51.8 → 54.0 | +2.3 [−3.3, 7.8] | 55.9 → 55.0 | −0.9 [−6.2, 4.4] | yes |
| gunpowder L6 | Pip (2), w1.gunpowder | 4 (4) | 36.5 → 37.8 | +1.3 [−4.0, 6.5] | 37.8 → 38.5 | +0.8 [−4.3, 5.8] | yes |
| gunpowder L7 | Ledger (3), w2.medieval | 4 (4) | 57.4 → 63.3 | +5.9 [−0.2, 11.9] | 59.0 → 64.8 | +5.8 [0.1, 11.4] | yes |
| gunpowder L8 | Twins (4), w2.medieval | 4 (4) | 59.8 → 62.5 | +2.8 [−2.8, 8.3] | 50.1 → 56.6 | +6.5 [0.4, 12.6] | yes |
| gunpowder L9 | Kettle (4), w2.medieval | 4 (4) | 7.1 → 7.1 | +0.0 [−2.4, 2.4] | 9.8 → 7.8 | −2.0 [−4.9, 0.9] | yes |
| gunpowder L10 (boss) | Boomsworth (5), w4.stone | 5 (5) | 6.8 → 10.0 | +3.3 [0.1, 6.4] | 8.3 → 4.9 | −3.4 [−6.2, −0.6] | yes |
| industrial L1 | Boomsworth (3), w1.industrial | 5 (5) | 27.6 → 24.9 | −2.8 [−8.0, 2.5] | 29.9 → 26.1 | −3.8 [−9.4, 1.9] | yes |
| industrial L2 | Ledger (4), w2.gunpowder | 5 (5) | 39.6 → 56.1 | **+16.5** [10.2, 22.8] | 38.5 → 55.3 | **+16.8** [10.4, 23.1] | **no: easier** |
| industrial L3 | Moss (4), w2.gunpowder | 5 (5) | 12.6 → 7.4 | −5.3 [−9.0, −1.5] | 13.4 → 6.8 | −6.6 [−10.7, −2.6] | yes |
| industrial L4 | Kettle (4), w2.gunpowder | 5 (5) | 43.5 → 36.9 | −6.6 [−13.2, −0.1] | 42.6 → 39.1 | −3.5 [−9.9, 2.9] | yes |
| industrial L5 | Rook (5), short.medieval | 5 (5) | 5.9 → 5.5 | −0.4 [−3.5, 2.8] | 5.9 → 4.9 | −1.0 [−3.9, 1.9] | yes |
| industrial L6 | Pip (3), w1.industrial | 5 (5) | 21.6 → 28.5 | +6.9 [0.7, 13.1] | 26.4 → 25.6 | −0.8 [−7.0, 5.5] | yes |
| industrial L7 | Boomsworth (4), w2.gunpowder | 5 (5) | 20.1 → 17.5 | −2.6 [−7.8, 2.5] | 24.6 → 14.6 | −10.0 [−15.1, −4.9] | on the line |
| industrial L8 | Rook (5), w2.gunpowder | 5 (5) | 5.5 → 6.8 | +1.3 [−1.9, 4.4] | 4.8 → 5.6 | +0.9 [−2.3, 4.1] | yes |
| industrial L9 | Ledger (5), w2.gunpowder | 5 (5) | 13.3 → 32.1 | **+18.9** [13.3, 24.4] | 12.9 → 43.0 | **+30.1** [24.3, 35.9] | **no: easier** |
| industrial L10 (boss) | Twins (6), w4.bronze | 6 (6) | 3.5 → 5.5 | +2.0 [−0.9, 4.9] | 6.8 → 11.3 | +4.5 [0.8, 8.2] | yes |

**17 of 20 levels are within ±10 on both decks; Industrial L7 sits on the line** (−10.0 on the starter deck, "more
than 10" not met). **Ledger's two Industrial levels, L2 and L9, are 17-30 points easier on both decks.** Gunpowder L2
and L7 play the same matches (same General, tier, window and plans; L7's Fast Forward modifier is not applied), as
Stone L2 and L3 did in drop 1's table.

**The lever (PLAN 10.9; a level that ends more than 10 points easier is reported, with the lever read):**

| Variant on Industrial L2 | Stand-in: drop 2 | Drop 2 − drop 1 | Starter: drop 2 | Drop 2 − drop 1 |
|---|---|---|---|---|
| as is (bot level 5) | 56.1 | +16.5 [10.2, 22.8] | 55.3 | +16.8 [10.4, 23.1] |
| **bot level 6** (`wpbot.wp.industrial.l02+1`) | 41.8 | **+2.1** [−5.2, 9.4] | 42.8 | **+4.3** [−2.6, 11.1] |
| `revert.sapper` | 56.4 | +16.8 [10.4, 23.1] | 55.3 | +16.8 [10.4, 23.1] |
| `revert.steam_golem` | 57.8 | +18.1 [11.3, 24.9] | 57.4 | +18.9 [12.8, 25.0] |
| `revert.riveter` | 59.9 | +20.3 [14.6, 25.9] | 57.0 | +18.5 [11.7, 25.3] |
| `revert.carbineer` | 54.4 | +14.8 [8.3, 21.2] | 53.6 | +15.1 [8.6, 21.7] |
| `revert.steam_tractor` | 55.9 | +16.3 [9.9, 22.6] | 54.8 | +16.3 [9.9, 22.6] |
| `revert.fusilier` | 56.6 | +17.0 [10.8, 23.2] | 55.0 | +16.5 [10.2, 22.8] |
| `links.off.firingLine` (both sides) | 54.8 | +15.1 [8.7, 21.6] | 55.1 | +16.6 [10.3, 22.9] |
| bot level 7 (`+2`) | 25.4 | −14.2 [−20.7, −7.8] | 32.9 | −5.6 [−12.0, 0.8] |

| Variant on Industrial L9 | Stand-in: drop 2 | Drop 2 − drop 1 | Starter: drop 2 | Drop 2 − drop 1 |
|---|---|---|---|---|
| as is (bot level 5) | 32.1 | +18.9 [13.3, 24.4] | 43.0 | +30.1 [24.3, 35.9] |
| bot level 6 (`wpbot.wp.industrial.l09+1`) | 23.6 | +10.4 [5.3, 15.4] | 27.9 | +15.0 [9.6, 20.4] |
| **bot level 7** (`+2`) | 11.4 | **−1.9** [−6.3, 2.5] | 12.8 | **−0.1** [−4.5, 4.2] |

- **Industrial L2 ships best at bot level 6** (5 → 6): both decks land within ±10 (+2.1, +4.3). It is a
  `warPathLevels` entry in `drop2.ts` (`'wp.industrial.l02': { botLevel: 6 }`), which moves the drop-2 hash, so it
  waits for merge15 as the teaching node does. Bot level 7 overshoots (−14.2 on the stand-in).
- **Industrial L9 ships best at bot level 7** (5 → 7): −1.9 and −0.1. At 6 the starter deck is still 15 points
  easier. Two steps is more than drop 1 ever moved a level, so the lead may prefer 6 and report the rest; by 10.9's
  rule (both decks within ±10) only 7 qualifies.
- **No single Industrial card explains it:** reverting any one of Ledger's drop-2 Industrial cards leaves the level
  15-20 points easier. Nor does the Fusilier, nor the Firing Line switched off on both sides (15-17 points). The gain is spread over
  the drop's changes in Ledger's two-age plan and the new player's decks; the bot level is the lever, as 10.9 says.

**Wall time:** 2027-01-01 19:20:50 → 19:46:42 UTC for L1-L5 (25.9 min) and 19:46:42 → 20:13:23 for L6-L10 (26.7 min),
4 workers on a 4-core machine shared with the browser runs. Each diagnosis row (1,600 matches) took 3-4 minutes. The
first attempt on 2026-12-28 (3 workers) was killed at 90% by the usage stop; none of its output was kept.

## The seed scan: does Ledger send a charge on `wp.gunpowder.l02`?

**No.** 100 seeds × 2 sides × 2 decks (400 matches): Ledger trains a Cuirassier in 2 matches, his charges are all
Destrier Knight runs in the Medieval Age (in 13 matches of each deck), no charge hits a Fusilier or a Carbineer, and
**the player's Square forms in 0 of 400**. The Firing Line forms in 161 of 200 (stand-in) and 177 of 200 (starter).

Over every Gunpowder and Industrial level (30 seeds × 2 sides × 2 decks, 120 matches a level), the Square forms most
on Gunpowder L5 (Twins, 44 of 120) and L8 (Twins, 42 of 120, a fair 48% for the new player). **Recommendation:** teach
the Firing Line on L2 and, if a second node is wanted, the Square on L8. The full table is in the review (S2-2).
`scans/scan-l02.json.gz`, `scans/scan-levels.json.gz`.

## 4c measurements

**The 12 battles** (the player is the dev autopilot, the Balanced brain at tier V; events per side as counted in the
battle; "burn" counts troops set burning on that side):

| # | Format | Your deck | Opponent (tier) | Result | Your drop-2 tells | The bot's |
|---|---|---|---|---|---|---|
| s1 | short | showpieces | Kettle (3) | won, 399 s | spoiled 3 | burning 34, spoiled 11 |
| s2 | short | showpieces | Ledger (5) | lost, 417 s | spoiled 7 | burning 6, spoiled 7 |
| s3 | short | showpieces | Rook (7) | lost, 436 s | spoiled 2 | burning 76, spoiled 10 |
| s4 | short.medieval | line (Gunpowder) | Kettle (3) | won, 353 s | Backstep 9, War Cry 21 | - |
| s5 | short.medieval | line (Gunpowder) | Ledger (5) | lost, 437 s | Backstep 3, Firing Line 2 | Tunnel 3, Firing Line 6 |
| s6 | short.medieval | diggers (Industrial) | Twins (7) | lost, 480 s | Focus 4 ×17, Backstep 6 | Focus 4 ×9, Tunnel 2, Firing Line 4 |
| s7 | short.medieval | diggers (Industrial) | Boomsworth (5) | lost, 467 s | Focus 4 ×18, Tunnel 2 | Firing Line 1 |
| s8 | short.medieval | tractor | Rook (6) | lost, 449 s | Firing Line 7, spoiled 5 | spoiled 3 |
| s9 | standard | showpieces | Kettle (4) | won, 542 s | Rampage 2, Firing Line 16, Square 2, Focus 4 ×2, Tunnel 1 | spoiled 14 |
| s10 | standard | diggers | Moss (6) | lost, 666 s | Focus 4 ×6, Backstep 3, Tunnel 3, Firing Line 3, spoiled 14 | burning 24, Firing Line 11, spoiled 13 |
| s11 | standard | line | Twins (7) | lost, 297 s | spoiled 24 | spoiled 7 |
| s12 | short.medieval | starter | Ledger (3) | won, 476 s | Firing Line 15, Square 3 | - |

**The bots' use of drop-2 mechanics** (headless; a bot at tier III, V and VII with the card added to the age's
baseline tray against the Balanced bot at tier V on the baseline, one-age war, 10 seeds × 2 sides a tier):

| Mechanic (card) | Card trained | The tell fired | Bot's wins (control without the card) |
|---|---|---|---|
| Overrun (Matriarch) | 59 of 60 | 59 of 60 | 57 of 60 (25 of 60) |
| Rampage (Hydra) | 56 of 60 | 48 of 60 | 28 of 60 (23 of 60) |
| Burn (Lindworm) | 54 of 60 | 54 of 60 | 25 of 60 (24 of 60) |
| Backstep (Voltigeurs) | 28 of 60 | 16 of 60 | 27 of 60 (31 of 60) |
| War Cry (Grand Marshal) | 51 of 60 | 51 of 60 | 27 of 60 (31 of 60) |
| Focus 4 (Steam Driller) | 3 of 60 | 2 of 60 | 23 of 60 (23 of 60) |
| Tunnel (Sapper) | 8 of 60 | 5 of 60 | 21 of 60 (23 of 60) |
| Spotting (Flare Spotter) | 19 of 60 | 2 of 60 | 23 of 60 (23 of 60) |
| Shield Wall (Iron Mantlet) | 60 of 60 | 50 of 60 | 31 of 60 (23 of 60) |
| Stagger (Steam Tractor) | 15 of 60 | 7 of 60 | 25 of 60 (23 of 60) |

The Fusilier, Cuirassier and Carbineer are already in the baseline trays, so their rows equal the control (Firing
Line in 44 of 60 Gunpowder and 52 of 60 Industrial matches; Square in 8 and 12). Each row is 60 matches: CIs about
±12 points, so only the Matriarch's row is a clear difference. `scans/scan-bots.json.gz`, `scans/scan-control.json.gz`.

**The 18-cell matrix** (2 builds × 3 sizes × 3 modes, 72 frames at device scale 2, four picks re-scanned on f3e0b07c
with Kettle at Easy): War Cry seed 1 tick 1399 at 721 lu; Shield Wall seed 1 tick 316 at 950 lu; the first glance
tick 323; the first spoiled swing seed 6 tick 899 at 684 lu (a Riveter's). Every cell shot its beat on the same tick.
Sheet: `docs/signatures/reports/drop2-review-play/matrix-sheet.webp` (six of the 18 cells per row).

## Decisions where the brief left a choice

- **All 20 levels, not only 1-5.** Drop 1's table measured levels 1-5 per region; the brief says "the W4 and W5
  levels, about 20,000 matches". Levels 1-5 alone are 16,000; the last five cost 27 minutes more and found the
  biggest gap (Industrial L9), so both halves are in.
- **The War Path rows only.** `sigrows` also plays the raid report and G8's mirror; both are drop-wide rows GATES
  already ran at release size (d2rel2), so they were switched off with flags.
- **The player in the battles is the dev autopilot.** A cloud session cannot play by hand; the Balanced brain at
  tier V uses every control and is the game's own stand-in for a player. Decks were cut to 3-5 cards so the drop-2
  cards get trained.
- **"18 cells" = 2 builds × 3 sizes (667, 844, 1280) × 3 modes**, as DROP2-STEP4's README counts them.
- **Severity.** Ledger's Industrial levels are S2, not S1: easier is the safe direction and the fix is one number.
  The L2 teaching node is S2 because the proposed node would teach a rule the level never shows.
- **Committed images kept few and small:** five webp files, 320 KB together. Full frames stay out of the repo.

## Not done

- The bot levels are read, not set: `drop2.ts` is out of scope (and moves the drop-2 hash merge15 pins).
- The art and UI reviews were not redone (the critic's ruling: they exist, and drop2-fix closed their S2).
- No sound check (the cloud browser has no audio out).

## Questions for the orchestrator

1. Industrial L2 at bot level 6 and L9 at bot level 7: should the lead add them to `drop2.ts`'s `warPathLevels`
   with the teaching node once merge15 lands?
2. The teaching node: the Firing Line on Gunpowder L2, the Square on Gunpowder L8, or both?
3. S3-1 (the bots seldom field the Steam Driller, Sapper and Steam Tractor): a question for SIG-AI's next round, or
   accepted as the AI's card choice?

## Checks before push

On f3e0b07c plus this package (no code change): `npm run typecheck` pass, `npm run lint` pass, the whole vitest suite
pass (631 files passed, 1 skipped; 12,118 tests passed, 3 skipped), `npm run build` pass. Then merged `main-ipy06f`
db33625 (HUD and i18n only: no sim, AI or content file, so every number above holds). Screenshots at 844 × 390 and
1280 × 720 (and 667 × 375 in the matrix) are the battles and the matrix above.

## Summary

4b: 17 of 20 Gunpowder and Industrial levels are within ±10 of drop 1 on both decks, Industrial L7 on the line;
Ledger's Industrial L2 and L9 are 17-30 points easier and land within ±10 at bot level 6 and 7. The L02 seed scan says
no: Ledger never sends a charge there and the Square forms in 0 of 400, so teach the Firing Line on L2 and the Square
on L8. 4c: drop 2 plays fun, readable and fair; no S1, the two S2 are those War Path data points, five S3 (the bots
seldom field the Driller, Sapper and Tractor; the War Cry ring in Lite; no own Shield Wall tell; the Matriarch's known
debt; small fights at 1280).

READY FOR REVIEW 500fcd3
