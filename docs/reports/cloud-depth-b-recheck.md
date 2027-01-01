# Cloud report: DEPTH-B-RECHECK (item 58 phase B on SIM 10.1.0)

Builder DEPTH-B-RECHECK, branch `depth-b-recheck` from `main-ipy06f` f3e0b07c. The brief: re-measure every phase B
number on the A2.7 tree (SIM 10.1.0), compare it row by row with depth-b round 4 (`docs/reports/cloud-depth-b.md`,
measured on SIM 10.0.0), and say which values in `src/content/levelStep.ts` fall outside their new intervals. No
`src/**` change: LEVEL-STEP applies any data change.

## Summary

- **SK10 at +3% now lands in the band.** L5 +1 is 66.9% [63.5, 70.0] in Short and 69.7% [66.5, 72.8] in Standard
  (66-74%); L5 +2 is 82.6% and 84.9% (≤ 85%). Round 4 had Short just under (65.1%). `levelStepBp` 300 stays.
- **The stored anchors are stale above tier V.** Tier VII's stored 1,351 is outside the new interval (1,443 ± 49),
  VI-X sit 33-92 points under the new fit, and the stored VI-VII gap (28) is outside the new pair's interval [52, 122].
  Tiers 0-V and all three `levelPoints` bands are inside.
- **Criterion 3:** the refit passes 12 of 12 (60.0-60.9%, finals 1,290-1,310). The **stored table** against the new
  truth passes only **6 of 12**: the win rate still holds at 60%, but a player with a card edge of +1 or +2 settles
  49-89 points under their strength (finals 1,211-1,251), because the stored anchors under-rate tiers VI-X. So
  LEVEL-STEP should take the refit below before the switch-on.
- **Criterion 2 (60-140 points a tier) still fails** on 6 of 10 pairs, above tier V on V-VI, VII-VIII, VIII-IX and IX-X
  (56, 29, 23, 21); item 58 makes criterion 3 the gate instead (recorded in `docs/decisions.md`).
- **War Path rows:** phase B's paired change is as in round 2 (0 to −7.7 points; the boss now +3.4, inside noise).
- **Think time:** phase B's Ladder bot costs the same per tick as today's (3.7-5.5 ms of bot time per 1,000 ticks,
  within about ±15% of live in every cell; median call 0.002 ms, p99 under 0.07 ms).

## Runs

All on this branch at f3e0b07c plus the two scripts below; content `ae96420f`, change 5's patch adds `+item58-change5`.
0 crashed matches in every run. Batches ran in parallel background processes on a 4-core container.

| Run | Command | Matches | Wall |
|---|---|---|---|
| SK10 | `skill --mode full --rows SK10 --formats short,standard --ai-rules depth-b,floor-home,floor-counter --floor phase-in --seed 58001 --patch tools/patches/item58-change5.json --workers 2` | 6,400 | 824 s |
| Rating refit | `rating --mode full --ai-rules depth-b,floor-home,floor-counter --patch tools/patches/item58-change5.json --workers 2` (seed 1) | 7,600 | 1,043 s |
| War Path roles | `arms --mode full --wp-seeds 20 --a-name live --b-name phaseB --b-rules depth-b,floor-home,floor-counter --b-patch tools/patches/item58-change5.json --workers 1` (seed 58001) | 6,400 | 1,004 s |
| Criterion 3, stored table | `npx tsx tools/depthBRecheck/criterion3.ts reports/dbr/rating/rating.json` (model only) | 0 | 2 s |
| Think time | `npx tsx tools/depthBRecheck/thinkTime.ts --seeds 10` (one thread, idle machine) | 160 | 36 s |

The first SK10 and rating runs were killed by the usage stop on 2026-12-28; both were rerun whole on 2027-01-01 (the
War Path run had finished before the stop). The two full runs together took about 17 minutes of wall time.

## SK10: +3% a level (800 matches a cell, seed 58001)

| Cell | Round 4 (SIM 10.0.0) | **SIM 10.1.0** [95%] | Target |
|---|---|---|---|
| L5 +1, Short | 65.1% [61.8, 68.3] | **66.9%** [63.5, 70.0] | 66-74%: **in** (was just under) |
| L5 +2, Short | 80.6% [77.7, 83.4] | **82.6%** [79.8, 85.2] | ≤ 85%: in |
| L3 +1, Short | 67.5% [64.2, 70.7] | 65.4% [62.0, 68.6] | reported |
| L8 +1, Short | 66.0% [62.6, 69.2] | 69.6% [66.4, 72.8] | reported |
| L5 +1, Standard | 71.4% [68.3, 74.5] | **69.7%** [66.5, 72.8] | 66-74%: in |
| L5 +2, Standard | 82.6% [79.8, 85.2] | **84.9%** [82.2, 87.4] | ≤ 85%: in (point; the interval reaches 87.4) |
| L3 +1, Standard | 71.3% [68.0, 74.3] | 70.9% [67.6, 73.9] | reported |
| L8 +1, Standard | 70.0% [66.7, 73.1] | 68.9% [65.7, 72.1] | reported |
| The edge, every cell pooled | 132 [125, 140] | 139 [131, 146] | reported |

Every cell moved by less than its interval. +3% passes at L5 in both formats; the worse format at L5 +1 is Short,
3.1 points under 70%. No other step was measured: the brief asks only whether +3% still lands, and it does.

## Rating refit (7,600 matches)

| Measure | Round 4 (SIM 10.0.0) | **SIM 10.1.0** [95%] |
|---|---|---|
| Level edge, L3 / L5 / L8 | 165 [145, 187] / 139 [120, 159] / 155 [135, 176] | **152** [132, 173] / **135** [116, 155] / **145** [125, 165] |
| Level edge, pooled | | 144 [133, 155] |
| Pair 0-I | 65 [30, 100] | 81 [46, 116] |
| Pair I-II | 72 [38, 107] | 70 [36, 105] |
| Pair II-III | 308 [260, 356] | 308 [260, 356] |
| Pair III-IV | 72 [38, 107] | 96 [61, 131] |
| Pair IV-V | 189 [149, 228] | 185 [146, 224] |
| Pair V-VI | 23 [−11, 58] | 56 [22, 91] |
| Pair VI-VII | 28 [−6, 62] | **87** [52, 122] |
| Pair VII-VIII | 61 [27, 96] | 29 [−5, 63] |
| Pair VIII-IX | 26 [−8, 60] | 23 [−11, 57] |
| Pair IX-X | 3 [−31, 37] | 21 [−13, 55] |
| Anchors (tier V at 1,300) | 594, 659, 731, 1039, 1111, 1300, 1323, 1351, 1413, 1439, 1442 | **559, 640, 710, 1019, 1115, 1300, 1356, 1443, 1472, 1494, 1515** |

On the A2.7 tree tiers VI and VII measure stronger (VI-VII 28 → 87 points), so tier VII moved up about 90 points and
VIII-X rise with it. Why A2.7 helps the top tiers more is not measured here. Below tier V the fit barely moved.

### Which stored values fall outside

An anchor's interval here is the new anchor ± the pair half-widths between it and tier V, added in quadrature (the
pairs are independent runs; the refit needed no isotonic pooling this time, so the anchors are the pairs' sums).

| Tier | Stored | New [≈95%] | Stored − new | |
|---|---|---|---|---|
| 0 | 594 | 559 [472, 646] | +35 | in |
| I | 659 | 640 [561, 719] | +19 | in |
| II | 731 | 710 [639, 781] | +21 | in |
| III | 1039 | 1019 [966, 1072] | +20 | in |
| IV | 1111 | 1115 [1076, 1154] | −4 | in |
| V | 1300 | 1300 (fixed) | 0 | |
| VI | 1323 | 1356 [1322, 1390] | −33 | in (at the edge) |
| VII | 1351 | 1443 [1394, 1492] | **−92** | **out** |
| VIII | 1413 | 1472 [1412, 1532] | −59 | in (at the edge) |
| IX | 1439 | 1494 [1425, 1563] | −55 | in |
| X | 1442 | 1515 [1438, 1592] | −73 | in (near the edge) |

- The stored pair gap VI-VII (28) is outside the new pair interval [52, 122]; every other stored gap is inside its
  new pair's interval.
- `levelPoints` (L1-L4 170, L5-L6 140, L7-L10 150) are all inside: L3 152 [132, 173], L5 135 [116, 155], L8 145
  [125, 165]. The tool's rounding of the new fit gives L1-L4 **150**, L5-L6 140, L7-L10 150, so only the first band
  changes (170 → 150).
- `levelStepBp` 300 (economy, behind the switch): inside, see SK10.
- `range` 2, `liftCost` 30 and `aim` 70 are rules, not fits; nothing to re-measure.

**Proposed values for LEVEL-STEP** (`src/content/levelStep.ts`, data only, nothing reads it while the switch is off):
`anchors: [559, 640, 710, 1019, 1115, 1300, 1356, 1443, 1472, 1494, 1515]`, `levelPoints: [150, 150, 150, 150, 150,
140, 140, 150, 150, 150, 150]` (index 0 unused), and the comment's source line to this run (2027-01-01, SIM 10.1.0,
L3 152 [132, 173], L5 135 [116, 155], L8 145 [125, 165]). The refit is not cosmetic: the next section shows the
stored table fails criterion 3 on the new tree.

## Criterion 3 (200 model players of 1,300 a case, 600 battles, L3/L5/L8 × card edge −1 to +2)

| Rule (truth: the SIM 10.1.0 run) | Cases at 1,300 ± 40 and 60 ± 3% | Win rates | Finals | Sweep 900-1,700 (L5, edge 0) |
|---|---|---|---|---|
| Round 4 for comparison (truth and rule both SIM 10.0.0) | 12 of 12 | 59.8-60.7% | 1,297-1,309 | 59.9-60.9% |
| **The refit as the rule**, level step ±2, lift cost 30, K 48 while settling | **12 of 12** | 60.0-60.9% | 1,290-1,309 | 59.9-60.9% |
| The same with K 32 throughout | **12 of 12** | 60.0-60.9% | 1,290-1,310 | 59.9-60.9% |
| **The stored table as the rule** (today's `levelStep.ts`), K 48 while settling | **6 of 12** | 59.9-60.7% | **1,211-1,322** | 59.8-60.9% |
| The stored table, K 32 throughout | 6 of 12 | 60.0-60.8% | 1,211-1,322 | 59.8-60.9% |

- The refit rows are `rating`'s own phase B fallback rows; `criterion3.ts` reproduces them exactly (the same seeds),
  which checks the script.
- The stored table fails every case with a card edge of +1 or +2 (finals L3 1,235 / 1,211, L5 1,251 / 1,221, L8
  1,247 / 1,225): matchmaking still finds a 60% opponent, but the shown ratings of tiers VI-X are too low, so the
  player's rating settles under their strength. Edge −1 and 0 pass. This is what the switch-on would ship if the table
  stayed as it is.
- How often the bot steps (the 12 cases, after the climb), with the refit: its level differs from the arena's in 26% of
  battles, by two in 0.0%, up in 13% (round 4: 43%, 1.1%, 29%). The new anchors are closer together around tier V's
  neighbours, so a tier change fits more often than a level step.

## Criterion 2 (60-140 points a tier)

Still fails: II-III 308, IV-V 185, V-VI 56, VII-VIII 29, VIII-IX 23, IX-X 21 (0-I, I-II, III-IV and VI-VII pass).
Above tier V it fails on four of five pairs (round 4: V-VI 23, VI-VII 28, VIII-IX 26, IX-X 3). Item 58 makes
criterion 3 the gate instead (change 3 step 6; item58-strategic-depth.md:308 and :470), and phase C's step 4b is the
lever for the top tiers. Recorded in `docs/decisions.md`.

## War Path role rows (S1-1 and section W; 20 seeds × 2 seats a level, 160 seeds a role, seed 58001)

Arm A live, arm B `depth-b,floor-home,floor-counter` with change 5's patch, paired per seed. The stand-in is the board's
(proxy `balanced` against each level's General at Normal, both at the level's bot level); it misses every band on
live, so only the paired column judges phase B. Since depth-b round 4 the War Path keeps today's bots with the switch
on; these rows say what phase B's bots would do there.

| Role (band) | Live, round 2 → **SIM 10.1.0** | Phase B, round 2 → **SIM 10.1.0** | B − A paired, round 2 → **SIM 10.1.0** [95%] |
|---|---|---|---|
| Intro (85-95%), S1-1 | 37.5% → **39.8%** [33.1, 46.6] | 36.6% → **38.1%** [31.0, 45.2] | −0.9 → **−1.7** [−5.4, +1.9] |
| Practice (65-80%) | 50.8% → 50.5% [43.8, 57.1] | 45.3% → 45.5% [39.0, 52.0] | −5.5 → −5.0 [−9.6, −0.4] |
| Mix (65-80%) | 25.0% → 28.3% [22.1, 34.5] | 20.6% → 23.6% [17.8, 29.4] | −4.4 → −4.7 [−9.2, −0.2] |
| Feature (60-75%) | 40.3% → 40.0% [33.5, 46.5] | 38.9% → 35.9% [29.6, 42.3] | −1.4 → −4.1 [−7.5, −0.6] |
| Lieutenant (40-55%) | 25.0% → 29.2% [23.1, 35.4] | 21.9% → 21.6% [16.4, 26.7] | −3.1 → **−7.7** [−12.9, −2.4] |
| Relief (80-90%) | 43.1% → 43.1% [36.1, 50.2] | 43.0% → 43.0% [36.1, 49.9] | −0.2 → −0.2 [−3.0, +2.6] |
| Ramp (60-75%) | 32.5% → 33.1% [27.0, 39.2] | 27.8% → 29.4% [23.5, 35.2] | −4.7 → −3.8 [−9.0, +1.5] |
| Puzzle (50-65%) | 28.9% → 29.1% [23.0, 35.1] | 27.7% → 27.5% [21.5, 33.5] | −1.3 → −1.6 [−5.3, +2.2] |
| Spike (35-50%) | 23.8% → 21.9% [16.8, 26.9] | 20.5% → 18.9% [14.1, 23.7] | −3.3 → −3.0 [−7.1, +1.2] |
| Boss (25-40%) | 16.4% → 15.9% [11.1, 20.8] | 14.4% → 19.4% [14.4, 24.4] | −2.0 → +3.4 [−0.6, +7.5] |

(Round 4 did not rerun these rows; round 2 is the last measurement, same command and seeds.) The picture holds: phase
B makes most roles 0-8 points harder, four now beyond noise (practice, mix, feature, lieutenant), relief is unchanged
and the sawtooth's shape is kept. The boss turning +3.4 is inside its interval. None of it reaches players while the
War Path keeps today's bots.

## The Ladder bot's think time

`tools/depthBRecheck/thinkTime.ts`: side 0 stands in for the player (today's tier V bot, not timed); side 1 is the
Ladder bot, every `onTick` timed. `live` is `liveBot(…, false)` on shipped content; `phaseB` is `liveBot(profile with
arena 3 and matchesPlayed 20, …, true)` on change 5's content, i.e. what `createBot` plays with `DEPTH_B_LIVE` on.
Level 5, seeds 58501-58510, the two arms interleaved per seed, one thread after a warm-up, on an idle machine.

| Format | Tier | Arm | Per call median / p95 / p99 / max (ms) | Bot per match median / p95 (ms) | Bot ms per 1,000 ticks |
|---|---|---|---|---|---|
| Short | II | live / phaseB | 0.002 / 0.006 / 0.047 / 1.22 · 0.002 / 0.006 / 0.050 / 1.76 | 24 / 45 · 32 / 52 | 4.2 · 4.3 |
| Short | V | live / phaseB | 0.002 / 0.006 / 0.031 / 1.12 · 0.002 / 0.010 / 0.035 / 10.86 | 28 / 34 · 31 / 51 | 3.4 · 3.7 |
| Short | VIII | live / phaseB | 0.002 / 0.022 / 0.057 / 0.96 · 0.002 / 0.023 / 0.067 / 1.16 | 44 / 54 · 46 / 74 | 4.9 · 5.5 |
| Short | X | live / phaseB | 0.002 / 0.022 / 0.045 / 1.04 · 0.002 / 0.021 / 0.041 / 0.87 | 43 / 70 · 41 / 53 | 5.0 · 4.8 |
| Standard | II | live / phaseB | 0.002 / 0.005 / 0.033 / 1.02 · 0.002 / 0.006 / 0.041 / 1.21 | 19 / 44 · 42 / 68 | 3.6 · 4.1 |
| Standard | V | live / phaseB | 0.002 / 0.008 / 0.035 / 1.32 · 0.002 / 0.007 / 0.035 / 1.01 | 49 / 68 · 52 / 70 | 3.9 · 3.8 |
| Standard | VIII | live / phaseB | 0.002 / 0.020 / 0.043 / 4.86 · 0.002 / 0.020 / 0.048 / 1.13 | 64 / 81 · 60 / 106 | 4.7 · 4.7 |
| Standard | X | live / phaseB | 0.002 / 0.023 / 0.046 / 2.84 · 0.002 / 0.023 / 0.042 / 1.59 | 66 / 94 · 69 / 86 | 5.5 · 5.3 |

Per tick, phase B's bot costs what today's does (within about ±15%, both ways). A whole match costs a little more
where the match runs longer (tier II Standard: phase B's bot defends at home, so matches last about 40% more ticks).
The single 10.9 ms call (tier V Short, phase B) is one outlier in 91,292 calls (p99 0.035 ms), most likely a garbage collection;
every other cell's maximum is under 5 ms. At 50 ms a tick none of this is near a frame budget. No
request to `src/ai` is needed.

## Decisions where the brief left a choice

- **Criterion 3 with the stored table.** The critic noted that rerunning criterion 3 on old anchors proves nothing
  new. `rating` runs it with the new refit as truth and rule; I added the stored table as the rule against the new
  truth (`tools/depthBRecheck/criterion3.ts`, model only), because that is what the switch-on would ship if
  LEVEL-STEP kept the numbers. It is the finding that matters most here.
- **New files.** The two scripts live in `tools/depthBRecheck/` (the critic's rule 7: new tools in their own files,
  no edit to `tools/sim-cli.ts` or `tools/rating.ts`). No `tools/patches/depth-b-recheck-*.json` was needed: +3% lands,
  and the level-step table is not compiled content, so a patch cannot change it.
- **Think time** read as the bot's compute cost per tick in a Ladder match (one bot, the player stood in by a bot),
  the same method ECON-MEASURE used (`docs/requests/done/econ-measure-ai-think-time.md`).
- **Run outputs** stay in `reports/dbr/` (ignored by git); the tables above are their summaries.

## What is not done

- The data change itself (LEVEL-STEP's, `src/**`).
- A step other than +3% (not needed).
- The War Path bands themselves: the stand-in misses every band on live, as before.

## Questions for the orchestrator

- **Q1.** Should LEVEL-STEP take the refit above before the level step's call sites land? My advice: yes; with the
  stored table criterion 3 fails 6 of 12 on the A2.7 tree, with the refit it passes 12 of 12.
