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

# DROP2-NUMBERS (2027-01-01)

Brief: `docs/briefs/drop2-numbers.md` on `main-ipy06f` db33625+ (feedback of 2027-01-01: the review accepted, all
three questions answered). Same branch, `main-ipy06f` merged first. Everything is behind the drop 2 switch: the live
content hash (`ae96420f`), drop 1's (`d4973043`), SIM_VERSION, the live goldens and the save version do not move.
Drop 2's hash moves `401860da` → `a6c6e5b2`.

## What changed

1. **The Grenadier at HP 262** (from 253), `src/content/raw/signatures/drop2.ts`, his row, with the reason in a comment.
2. **Drop 2's `warPathLevels`** in the same file: `wp.industrial.l02` bot level 6, `wp.industrial.l09` bot level 7,
   `wp.gunpowder.l02` teaches `firingLine`, `wp.gunpowder.l08` teaches `square`. Two new tips in
   `src/i18n/warpath.en.json`: `warPath.teach.firingLine` "Send two line troops together: side by side they kneel and
   fire harder." and `warPath.teach.square` "Their cavalry charges: keep two line troops together and they close into
   a Square."
3. **The three drop 2 counter files regenerated:** `counters.sig2.json` (sig2-4e2b6395 → sig2-35b1dc29),
   `counters.m15.sig2.json` (m15-sig2-e562c30e → m15-sig2-b4ac4919), `counters.shogun.sig2.json`
   (shogun-sig2-79f59a21 → shogun-sig2-46cbca12). All three `--check` clean.
4. **Pins:** the drop 2 hash in `merge15.test.ts`, `signatures.drop3.test.ts` and `shogun.test.ts`. The builds on top of drop 2 in `shogun.test.ts`: merged drop 2 5bda8648 → 3a3149a0, drop 3 b3a996a0 → 449f2134, merged drop 3 3801d534 → 833fc720, drop 2 with the Samurai Age 7c714c7a → 60691516, drop 3 with it dcb51c1a → 9e287832. Two drop-2 rows of `src/ai/test/signatures3.identity.test.ts` re-recorded with the reason on each row, as its header asks (a test pin, not an AI change: that header names the track whose content change moves a row as the one that re-records it): `w1.gunpowder` Ledger V vs Tempest VII now ends the window with side 1 ahead (was side 0), and the Standard War Echo IX vs Warden VII ends at 13,217 ticks (was 13,840), same winner.

## Step 1: the Grenadier at 262

**Lane rows on two fresh seed blocks** (`tools/laneRows.ts`, `w1.gunpowder`, 500 seeds a block, each seed on both
sides; the interval is over seeds):

| Row | Block 40001 | Block 50001 | Bar |
|---|---|---|---|
| Mono Anti-heavy vs mono Heavy, equal level | 72.9% [69.0, 76.8] | 73.4% [69.5, 77.2] | ≥ 70 |
| The same, Heavy one card level up | 70.4% [66.4, 74.4] | 70.0% [66.0, 73.9] | ≥ 70 |
| Mono Heavy vs tier VII | 4.0% [2.7, 5.3] | 4.0% [2.7, 5.3] | ≤ 35 |

At 253 HP the level-up row read 18.0% [10.4, 25.6] on a 100-seed block (30001), as the review found. Both bars pass,
the level-up row by a thin margin (70.4 and 70.0), as the reviewer's 71.5 predicted; 270 HP adds nothing (their
reading), so 262 stands.

- **G1 (his self probe, `balance --today-self`, 2,000 matches):** −1.1 [−2.2, 0.1] against 0, within ±3: pass.
- **G2 (the regenerated matrix, bar 6000):** Corsair 6969 → 6969, Highlander 6763 → 6703, Voltigeurs 6947 → 6947
  against him; he scores 7967 → 7980 against the Cuirassier and 6693 → 6720 against the Dragoon. All pass.

## Step 2: the War Path levels (after step 1)

200 seeds × 2 sides a row, both decks, drop 2 against drop 1 (`numbers/wp-after/sigrows.md`, 9,600 matches, none
crashed):

| Level | Bot (player) | Stand-in: drop 2 − drop 1 | Starter: drop 2 − drop 1 |
|---|---|---|---|
| Gunpowder L2 (teaches the Firing Line) | 4 (4) | +5.5 [−0.7, 11.7] | +4.4 [−1.3, 10.1] |
| Gunpowder L7 | 4 (4) | +5.5 [−0.7, 11.7] | +4.4 [−1.3, 10.1] |
| Gunpowder L8 (teaches the Square) | 4 (4) | +4.3 [−1.5, 10.0] | +7.8 [1.4, 14.1] |
| Industrial L2 | **6** (5) | +1.8 [−5.4, 8.9] | +3.5 [−3.3, 10.3] |
| Industrial L7 | 5 (5) | −3.9 [−9.2, 1.5] | −7.2 [−12.6, −1.9] |
| Industrial L9 | **7** (5) | −1.4 [−5.7, 3.0] | +0.3 [−4.3, 4.8] |

**Every row is within ±10 on both decks.** Industrial L7 moved off the line (−10.0 → −7.2 on the starter deck): the
Grenadier is in the player's Gunpowder decks. Both Level previews were checked at 844 × 390 and 1280 × 720: the tip
fits on one or two lines under the star goals, nothing clips
(`numbers/teach-gunpowder.l02-844.webp`, `-1280.webp`, and the same for L08).

## Step 3: the matrices and the re-duel proof

`tools/grenadierReduel.ts`: every pair whose cell moved is duelled again on today's content (it must give the new
cell) and on the content with the Grenadier at 253 (the old cell); for the item 15 files also with A2.7's reach
retarget off, since they were last made before A2.7. Plus an unchanged sample both ways.

| File | Pairs changed | Of them with the Grenadier | New cell | Old cell | Unchanged sample |
|---|---|---|---|---|---|
| `counters.sig2.json` | 77 | 77 | 77/77 | 77/77 | 134/134 |
| `counters.m15.sig2.json` | 257 | 77 | 257/257 | 257/257 | 131/131 |
| `counters.shogun.sig2.json` | 297 | 91 | 297/297 | 297/297 | 165/165 |

The m15 and Samurai cells without the Grenadier (180 and 206) are A2.7's reach retarget, which the file had not yet taken (the A2.7
review's nit 5); they reproduce with the retarget off.

## Step 4: why the bots seldom field the Steam Driller, the Sapper and the Steam Tractor (report only)

**The cause is the same-group choice, not price.** The train score (`src/ai/brain.ts` `trainCandidates`) is, per
card, the counter value f_counter against the seen army plus terms that are equal for cards of one group (the role
term counts groups, the persona's group bias, push, the clock). So between two cards of the same group and similar
cost the one with the higher matrix cell wins every time, and the other is never trained:

| Card (group, cost) | f_counter vs the Balanced bot's Industrial army | Its same-group rival in the baseline tray |
|---|---|---|
| Steam Driller (Anti-heavy, 100) | 5365 | Harpoon Gunner (Anti-heavy, 100): 5411 |
| Steam Tractor (Heavy, 150) | 5810 | Steam Golem (Heavy, 150): 6049 |
| Sapper (Epic, 200) | 5000 on every foe (the duel matrix cannot measure a tunnel, so every cell is neutral) | none; but −6000 off Charge at V+ (`tunnelTrainBonus`) and the highest price in the tray |

(`numbers/trainDiag.txt`, from `tools/trainDiag.ts`.) **The proof:** put the card in its rival's slot instead of beside
it (tiers III, V, VII against V, 10 seeds × 2 sides each, `scans/scan-swap.json.gz`):

| Row | Card trained | Its tell fired | Wins |
|---|---|---|---|
| Driller in the Harpoon Gunner's slot | 60 of 60 (6.4 a match) | Focus 4 in 58 of 60 | 18 of 60 |
| Tractor in the Steam Golem's slot | 60 of 60 (5.6 a match) | a spoiled swing in 52 of 60 | 32 of 60 |
| Sapper in the Steam Golem's slot | 37 of 60 (0.9 a match) | a surfacing in 34 of 60 | 20 of 60 |

(Beside the rival: Driller 3 of 60, Tractor 15 of 60, Sapper 8 of 60; control wins 23 of 60.) So the matrix, not the
price or the save-up rule, keeps the Driller and the Tractor out; the Sapper is held back by its neutral cells, its
price and the off-Charge penalty. The same happens in the Generals' plans: Rook and the Twins field the Driller beside
a Harpoon Gunner (Focus 4 in at most 1 of 120 War Path matches), while Rook's Tractor has no Golem beside it and
staggers in 119-120 of 120.

**Smallest change, for its own package (no AI file touched here):**
1. **A repeat term in the train score:** a card trained in each of the last two trains scores about 1,000 bp less
   (the idea of `shieldMixBonus`'s run, for every tray). The Driller's gap to the Harpoon Gunner is 46 bp of
   f_counter (about 50 bp of score at counter weight 1), the Tractor's to the Golem 239 bp, so the rival's third
   train in a row goes to the other card. Estimate: the Driller and the Tractor in most matches where they share a
   tray, at roughly a third of their group's trains; the bots' G1 rows move little, because both rivals score within
   a few points of each other in the matrix. It also helps every other same-group pair in the game, so it needs the
   AI's own regression and the G5 rows.
2. **The Sapper's value:** read the Tunnel in the hint instead of the flat cell (for example its cell against the
   enemy's turrets and Hold, as `tunnelOpen` already reads them), and keep the off-Charge penalty. Estimate: from
   8 to about 30 of 60 (the swap row's 37 is its ceiling with today's penalty).

## Checks before push (DROP2-NUMBERS)

`npm run typecheck` pass, `npm run lint` pass, `npm run build` pass. The whole vitest suite: 12,117 passed, 3 skipped, 1 failed (the four shogun.test.ts pins of the builds on top of drop 2, then re-pinned); after the re-pin `shogun.test.ts`, `merge15.test.ts` and `signatures.drop3.test.ts` pass (105 tests), and `src/content`, `src/ai`, `src/i18n` and `tests/integrity` passed in the run before (the identity rows re-recorded). No goldens, SIM_VERSION, live hash or save version moved.

READY FOR REVIEW add88e5

# DROP2-BOTS (2027-01-02)

Brief: `docs/briefs/drop2-bots.md` on `main-ipy06f` dd0318d4; review of DROP2-NUMBERS: `docs/reviews/drop2-numbers-r1.md`
(section 6 and the nits). Same branch, `main-ipy06f` merged first. Everything acts only on content with drop 2's
overlay in it (`CardBook.sig2Active`): live and drop 1 bots, goldens, hashes and decisions do not move.

**Nit 1 of the review, in the DROP2-NUMBERS section above:** Gunpowder L2 and L7 are one job in the stand-in (same
General, tier, level and format; the stand-in plays no modifiers), so L7's row repeats L2's and is not a second
reading. **Nit 3:** DROP2-NUMBERS' ready line named the merge add88e5; the reviewed commit was 88cd85b4.

## What changed

1. **The two tips** (nit 2): `warPath.teach.firingLine` "Send two line troops together: side by side they kneel into a
   Firing Line and fire harder." and `warPath.teach.square` "When their cavalry charges, keep two line troops
   together: they close into a Square." Both Level previews checked at 667 × 375, 844 × 390 and 1280 × 720: two lines
   at most, nothing clipped (`numbers/teach-gunpowder.l0{2,8}-{667,844,1280}.webp`).
2. **The near-tie rule** (`src/ai/signatures2.ts` `nearTieOrder`, one call in `brain.ts` after the train scores):
   when another card of the best train candidate's group scores within `NEAR_TIE_BP` of it and was trained less
   recently (or never), that card takes the train. Deterministic and integer, no random draw; the brain keeps each
   card's last train number (`trainedAt`). Off unless `book.sig2Active`. Rules `near-tie-off`, `near-tie-250` and
   `near-tie-300` (tools only, as every AI rule) switch it off or set the band for the A/B reads.
   - **Why "less recently", not "the card trained last":** the first build gave the tie away only when the best was
     the very last train, and the Driller went from 15 to 22 of 120 only: between two Anti-heavy trains the bot
     trains other groups, so the same-group rival is rarely the last train. Comparing the two cards' own last trains
     is the same idea on the pair it is about.
3. **The Sapper's worth** (`tunnelWorth`, one small function, added to the drop-2 train bonus at every tier): 1,500
   per built enemy turret, 2,000 for an enemy Hold or a built fort, as `tunnelOpen` sees them. The off-Charge penalty
   stays.

## The band

Card beside its rival (the Industrial baseline tray plus the card), tiers III, V and VII against tier V, 20 seeds × 2
sides = 120 matches a row (the bar's "40 of 60" is 80 of 120). Share = the card's trains among its group's two cards.

| Band | Driller trained | Focus 4 | Share vs the Harpoon Gunner | Tractor trained | A spoiled swing | Share vs the Steam Golem |
|---|---|---|---|---|---|---|
| off | 15 | 6 | 2% | 34 | 16 | 6% |
| 250 | 55 | 29 | 9% | 87 | 40 | 19% |
| 300 | 55 | 29 | 9% | 91 | 43 | 22% |
| **400 (chosen)** | 56 | 30 | 9% | **110** | **63** | 37% |

**400 bp is set** (`NEAR_TIE_BP`): only there does the Tractor pass both bars (110 of 120 trained, its tell in 63 of
120); the Golem keeps 63% of the Heavy trains, the Harpoon Gunner 91% of the Anti-heavy ones, so no card falls under a
third of its group.

**The Driller does not reach the bar at any band** (56 of 120, its tell in 30). The 46 bp of the step 4 report was its
gap against the whole Industrial army. Where the bot makes its Anti-heavy choice, against Heavies, its matrix cell is
far below the Harpoon Gunner's (against the Steam Golem 6649 against 7590, `numbers/trainDiag.txt`), so it is not a near
tie and the rule rightly leaves it. Fielding it more needs a number (its cell against Heavies) or an answer of its own
in the hint; both are outside this package (content numbers are not mine, and a Focus hint is more than one small
function). Filed as a question below, not a request, because the lead decides whether the Driller should beat the
Harpoon Gunner against Heavies at all.

## The Sapper

| Version | Sapper trained (of 120) | A surfacing |
|---|---|---|
| before (no worth; the step 4 scan, 10 seeds) | 8 of 60 | 5 of 60 |
| worth 1,500 / 2,000 (set) | 39 | 31 |
| worth 3,000 / 3,000 | 43 | 35 |

**Below the bar (50 of 120).** Doubling the worth adds only 4, and the rate is the same at tier III (no off-Charge
penalty) as at V and VII (13-16 of 40 each at the higher worth), so the limit is neither the worth nor the penalty: it
is the price. At 200 gold the Sapper is rarely affordable when the bot decides, and the bot saves for a card only for
a Legendary or a counter edge of 1,500 bp over the best affordable card (`COUNTER_GOAL_EDGE_BP`, whose f_counter is
the neutral matrix cell for a tunneler). **What it would need** (not built, as the brief asks): count the tunnel's
worth in the counter goal too, so that a tunneler whose worth beats the best affordable card by the edge becomes the
saving goal. That is a second change in `brain.ts`'s goal code, with its own A/B. The smaller set worth stays: it
lifts the Sapper from 8 of 60 to 39 of 120 without touching the penalty.

## Bars

- **The bots do not get worse** (`tools/abRun.ts`: each General's War Plan on both sides, one side `near-tie-off`, 400
  matches a tier, the seven Generals in turn; the A/B switches the near-tie rule only, the worth is on both sides):

| Tier | `w1.industrial` | Standard War |
|---|---|---|
| III | 46.4% [41.5, 51.3]; second block (seeds 1001-1200) 48.3% [43.4, 53.1]; pooled 47.4% | 48.5% [43.6, 53.4] |
| V | 51.9% [47.0, 56.8] | 49.5% [44.6, 54.4] |
| VII | 50.0% [45.1, 54.9] | 53.5% [48.6, 58.4] |
| IX | 51.1% [46.2, 56.0] | 48.5% [43.6, 53.4] |

  Every tier is within ±3 of 50%, tier III on `w1.industrial` only pooled over two blocks (47.4%). (The first
  `w1.industrial` block ran while the worth was briefly at 3,000 / 3,000; it is on both sides, so the A/B still reads
  the near-tie rule alone.)
- **Live and drop 1 identity:** 100 live matches (drop 0, `ae96420f`) and 50 drop 1 matches (`d4973043`), Generals in
  turn, tiers III-IX, Short, Standard and the one-age Gunpowder and Industrial windows: 100 of 100 and 50 of 50 with the
  same final hash, ticks and command count before and after (`tools/hashRun.ts`). The goldens and
  `signatures.live.test.ts` pass in the `src/ai` and `src/sim` runs.
- **The two Gunpowder lane rows:** identical to DROP2-NUMBERS' (the same JSON, both blocks).
- **G1** (`balance --mode full`, 2,000 matches a drop row; the live rows do not move, the rule acts on drop 2 only):
  every drop row is within about 1.4 points of release run 2's (d2rel2) drop value: Matriarch 45.3 (44.9), Hydra
  −3.6 (−3.9), Lindworm +3.2 (+2.0), Bronze Cannon −12.3 (−12.6), Highlander +2.5 (+1.9), Voltigeurs −2.5 (−2.3),
  Dragoon −0.8 (0.0), Wall Gunner +11.3 (+12.1), Grand Marshal −3.3 (−3.4), Sapper −2.4 (−1.0), Iron Mantlet +1.1
  (+0.5), Steam Tractor +4.6 (+3.7), Steam Driller −0.8 (−2.1), Armoured Car +7.8 (+7.5). The Wall Gunner, nearest its
  edge against d2rel2's live row, was read with its live row on today's tree: drop − live −1.4 [−4.2, 1.5], passing.
- **Think time** (`hashRun.ts`, 60 drop 2 `w1.industrial` matches, each run alone): 11.3 and 10.7 µs a decision before,
  10.1 and 9.0 after. The two runs of one build differ by 6%, so the honest reading is "not slower"; the rule is one
  pass over the scored list.
- **The War Path** (eventScan, 30 seeds × 2 sides × 2 decks = 120 matches a level; before = DROP2-PLAY-REVIEW's scan,
  on the content before DROP2-NUMBERS):

| Level | General | Focus 4 | A spoiled swing | A surfacing | Trained: Driller / Tractor / Sapper |
|---|---|---|---|---|---|
| Industrial L2 | Ledger | 0 → 0 | 0 → 91 | 4 → 66 | 0 → 0 / 0 → 110 / 8 → 71 |
| Industrial L9 | Ledger | 0 → 0 | 8 → 87 | 90 → 89 | 0 → 0 / 18 → 118 / 100 → 95 |
| Industrial L5 | Rook | 1 → 1 | 120 → 120 | 0 | 1 → 7 / 120 / 0 |
| Industrial L8 | Rook | 0 → 5 | 119 → 120 | 0 | 1 → 17 / 120 / 0 |
| Industrial L10 | Twins | 1 → 4 | 56 → 58 | 74 → 84 | 3 → 12 / 0 / 88 → 96 |

  Ledger now fields his Steam Tractor and his Sapper; Rook and the Twins show a Focus now and then. The level rows,
  200 seeds × 2 sides, both decks (`runs/wp-bots`, 14,400 matches, none crashed), drop 2 − drop 1: Gunpowder L2 +5.5 /
  +4.4, L5 +3.0 / −1.6, L8 +4.1 / +8.8; Industrial L2 +0.8 / +1.6, L5 −0.1 / −0.4, **L7 −2.9 / −6.8** (read first: it
  was −3.9 / −7.2), L8 −0.5 / +0.8, L9 −0.6 / +2.1, L10 +5.6 / +5.0. **All within ±10.**
- **Pins:** two drop 2 rows of `src/ai/test/signatures3.identity.test.ts` re-recorded with the reason on each row
  (`w1.industrial` Rook VII vs Moss VIII and `w1.modern` Kettle VII vs Rook IX: same winners and lengths). No content
  hash moves (the rule is AI only).

## Bars not met

- The Driller: 56 of 120 trained (bar 80), its tell in 30 (bar 60). Reason and options above.
- The Sapper: 39 of 120 (bar 50). Reason and the change it would need above.

## Questions for the orchestrator

1. The Driller against Heavies: should it beat the Harpoon Gunner there (a content number for the lead, or a Focus
   answer in the hint), or is a Driller in about half the matches enough?
2. The Sapper's saving goal (count the tunnel's worth in the counter goal): build it as its own small package?

## Checks before push (DROP2-BOTS)

`npm run typecheck` pass, `npm run lint` pass, `npm run build` pass. `src/ai`: 473 tests, 471 passed and 2 failed before the two identity rows were re-recorded, then the identity file 7 of 7; `src/content`, `src/sim`, `tools/test` and `tests/integrity`: 188 files, 2,773 passed, 1 skipped. Then merged `main-ipy06f` b2219598 (420 files; in drop 2's play only an Overrun rule for two Overrun troops meeting, and `BURN` exported; all three drop 2 matrices still `--check` clean) and ran the checks again on the merge: typecheck, lint and build pass; `src/ai`, `src/content`, `src/sim`, `tools/test` and `tests/integrity` 228 files, 3,287 passed, 1 skipped.

READY FOR REVIEW 186045b0


# DROP2-LANES (2027-01-02)

Brief: `docs/briefs/drop2-lanes.md` on `main-ipy06f`. Same branch, `main-ipy06f` merged first (one conflict in
`docs/decisions.md`: both blocks kept, main's first). **No content or code change in this package:** the Grenadier is
already at 262 HP in `drop2.ts` (DROP2-NUMBERS, merged), and Modern's row is not drop 2's. Only measurements, a tool
flag and one request. Nothing live moves.

## 1. The Grenadier at 262 HP, on two fresh seed blocks

`tools/laneRows.ts`, `w1.gunpowder`, drop 2 `a6c6e5b2`, blocks 60001 and 70001 (500 seeds each; not used by the
orchestrator, MERGE15 or DROP2-NUMBERS, which used 40001 and 50001), each seed on both sides, interval over seeds:

| Row | Block 60001 | Block 70001 | Bar |
|---|---|---|---|
| Mono Anti-heavy vs mono Heavy, equal level | 73.8% [70.0, 77.6] | 75.8% [72.1, 79.5] | ≥ 70 |
| The same, Heavy one card level up | 70.3% [66.3, 74.3] | 72.3% [68.4, 76.1] | ≥ 70 |
| Mono Heavy vs tier VII | 3.3% | 4.0% | ≤ 35 |

Both pass. Over the four fresh blocks now (40001, 50001, 60001, 70001) the level-up row reads 70.4, 70.0, 70.3 and 72.3:
it passes every time, by a thin margin, as the reviewer's pooled 71.0% said. The rest of the request's list (G1 self
probe −1.1 [−2.2, 0.1]; the five G2 rows; the three matrices with the re-duel proof; the pins) was measured in
DROP2-NUMBERS on the same content and nothing has changed it since (DROP2-BOTS is AI only and leaves the mono lane rows
identical, checked there).

## 2. Modern's level-up row: it is drop 1's, through the sim, not a card

Same tool, `w1.modern`, blocks 60001 and 70001:

| Content | Equal level | Heavy one level up | Mono Heavy vs tier VII |
|---|---|---|---|
| live (ae96420f) | 100.0 / 100.0 | **100.0 / 100.0** | 2.6 / 3.2 |
| drop 1 (d4973043) | 94.3 / 94.5 | **62.3 [58.1, 66.5] / 65.8 [61.7, 69.9]** | 2.5 / 3.2 |
| drop 2 (a6c6e5b2) | 94.3 / 94.5 | **62.3 / 65.8** (identical to drop 1) | 2.5 / 3.2 |

Drop 1 makes it, and drop 2 only carries it. No Modern card differs between live and drop 1 (all five troops, both
turrets and both powers are identical except the derived `weakVs`), so it is not a hit-count breakpoint in a number: at
L8 a Tankette needs 4 hits on an L7 Bazooka Trooper either way (133.65 against 471.9 HP). A content bisection on 60
seeds × 2 sides found the switch: the live content with only drop 1's formation table, or with only drop 1's unit list,
reads 59.2%, and drop 1 with its `links.off` variant still reads 60.0% (200 seeds). Both turn `rules.sigActive` on
(`src/sim/rules.ts` 1582), and for these five cards that changes one path only, the signature content's two-pass
de-phase of attack starts (`src/sim/systems/combat.ts` 41). The full `live` variant of drop 1 reads 100%.

So the brief's two branches do not fit: drop 2 does not make it (no drop 2 number can be the fix) and live content
passes. **Nothing is changed.** The cause and the two options (look at the de-phase's effect, or a live Modern number
in the first balance round after drop 1's switch-on) are in `docs/requests/sig-modern-lane.md`, addressed to the sim's
owner and the lead. The merged drop 2 build's 66.3% (the MERGE15 review) is the same effect.

## 3. All eight ages' level-up rows on drop 2

Block 60001 (Gunpowder and Modern: both blocks, above):

| Age | Equal level | Heavy one level up | Mono Heavy vs tier VII |
|---|---|---|---|
| Stone | 94.6% | 94.2% [92.1, 96.3] | 1.3% |
| Bronze | 94.2% | 100.0% | 0.0% |
| Medieval | 100.0% | 100.0% | 0.0% |
| Gunpowder | 73.8% / 75.8% | 70.3% / 72.3% | 3.3% / 4.0% |
| Industrial | 100.0% | 100.0% | 0.2% |
| Modern | 94.3% / 94.5% | **62.3% / 65.8%** | 2.5% / 3.2% |
| Future | 100.0% | 94.7% [92.8, 96.6] | 0.7% |
| Cosmic | 100.0% | 100.0% | 1.0% |

Every row passes except Modern's level-up row (above). No match crashed.

## Checks before push (DROP2-LANES)

No `src/**` change. `npm run typecheck` and `npm run lint` pass on the merged tree.

READY FOR REVIEW dc3169730

# DROP2-SAPPER-GOAL (2027-01-02)

> **Orchestrator's ruling, 2027-01-02:** the measurement is accepted and the rule is **not merged** (`docs/feedback/drop2-play-review.md`). The Sapper already meets the 25% bar without it (34%), and the rule moves 1 to 9 matches in 300. The code stays on the branch at 6f7f647d.

Brief: `docs/briefs/drop2-sapper-goal.md`; branch `drop2-play-review` started again from `origin/main-ipy06f` 7c1a0b29.
Drop 2 content `effad0e1` on this tree.

## What changed

- **The tunneler in the counter goal** (`src/ai/brain.ts`, after the counter goal's own test in `trainCandidates`):
  when no other counter goal is due, and the tray holds a tunneler the bot cannot afford yet, it saves for it if its
  counter value plus its tunnel worth (`tunnelWorth`, DROP2-BOTS' number, unchanged) beats the best affordable card by
  the counter edge (1,500 bp). The goal then runs and lapses exactly as any counter goal (8 s, foes near the gate, an
  all-in). At most once an age (`tunnelGoalAge`). Drop 2 content only (`sig2Active`); no random draw.
- **The rule:** `sapper-goal-off` in `AI_RULES` switches it off for its A/B; with no rule it is on.

## Measurements

**Fielded and wins, rule on against off** (`tools/abRun.ts`, `w1.industrial`, the War Plans that hold the Sapper,
Ledger and the Twins in turn, both sides the same plan, fresh seeds 5001-5150, each on both sides: 300 matches a tier;
"fielded" = the seat spent gold on the card):

| Tier | Sapper fielded, rule on | Rule off | Rule side's wins | Driller on / off | Tractor on / off |
|---|---|---|---|---|---|
| III | 113 of 300 (38%) | 106 (35%) | 50.2% [44.5, 55.8] | 52 / 52 | 103 / 103 |
| V | 74 of 300 (24.7%) | 73 (24.3%) | 48.7% [43.0, 54.3] | 84 / 85 | 85 / 88 |
| VII | 140 of 300 (47%) | 131 (44%) | 54.2% [48.5, 59.8] | 75 / 89 | 108 / 85 |
| all | **327 of 900 (36%)** | 310 (34%) | | | |

- **The bar:** he shows in 36% of these matches (25% asked) and the rule costs nothing measurable at any tier (the
  worst is tier V at −1.3, inside the 2 points; tier VII gains 4.2). **It ships, on by default for drop 2.**
- **Honest reading:** the rule itself adds little, 1 to 9 matches in 300. In plans that hold him, the Sapper is already
  fielded in a third of the matches since DROP2-BOTS' tunnel worth; the 8 of 60 in the brief came from the baseline tray
  with the Sapper added as a sixth card, not from a General's plan. Tier V sits on the line (24.7% with the rule, 24.3%
  without). Why the goal fires rarely: it needs the worth to carry a neutral cell (5,000) past the best affordable card by
  1,500, so an enemy with two built turrets, or a Hold, and no enemy troop near the bot's gate (the goal's own lapse).
  The worth was not raised, as the brief says.
- **The Driller and the Tractor, read once:** the Driller in 52-89 of 300 matches a tier, the Tractor in 85-108, with
  the Sapper's plans (the Twins hold the Driller, Ledger the Tractor). No change.

**Identity** (`tools/hashRun.ts`, before = the same tree without the change): live 100 of 100 and drop 1 50 of 50
matches with the same final hash, ticks and command count; drop 2 `w1.industrial` 72 of 84 the same, and all 12 that
differ have Ledger or the Twins on a side (the plans that hold the Sapper). No identity pin moved.

## Checks before push (DROP2-SAPPER-GOAL)

`npm run typecheck` and `npm run lint` pass; `src/ai` and `tools/test`: 89 files, 1,102 tests passed (the identity rows unchanged, the new rule test included).

READY FOR REVIEW 6f7f647d1
