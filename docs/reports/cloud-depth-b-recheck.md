# Cloud report: DEPTH-B-RECHECK (item 58 phase B on SIM 10.1.0)

Builder DEPTH-B-RECHECK, branch `depth-b-recheck` from `main-ipy06f` f3e0b07c. The brief: re-measure every phase B
number on the A2.7 tree (SIM 10.1.0), compare it row by row with depth-b round 4 (`docs/reports/cloud-depth-b.md`,
measured on SIM 10.0.0), and say which values in `src/content/levelStep.ts` fall outside their new intervals. No
`src/**` change: LEVEL-STEP applies any data change.

## Summary

Push 2 answers the orchestrator's feedback on push 1: the rating fit from two independent runs, pooled, criterion 3
with the pooled fit as the truth, and the block LEVEL-STEP can paste.

- **SK10 at +3% now lands in the band.** L5 +1 is 66.9% [63.5, 70.0] in Short and 69.7% [66.5, 72.8] in Standard
  (66-74%); L5 +2 is 82.6% and 84.9% (≤ 85%). Round 4 had Short just under (65.1%). `levelStepBp` 300 stays.
- **`--seed 2` replays seed 1** (the tool seeds a cell's matches `seed + i`), so the second run is `--seed 10001`.
- **The stored table is stale.** Against the pooled fit of seeds 1 and 10001, tier VII's stored anchor (1,351) and
  tier III's (1,039) are outside their intervals (1,429 [1,394, 1,464], 996 [958, 1,034]), and L1-L4's 170 points a
  level is outside L3's pooled edge (147 [133, 161]). VI-VII's jump (28 → 87 points) shows in both seeds alone.
- **Criterion 3 (truth: the pooled fit):** the pooled table passes 12 of 12 (59.7-61.5%, finals within 7 points);
  seed 1's table alone 10 of 12 (the +2 cases settle up to 46 high); seed 10001's alone 12 of 12 but 10-25 low; the
  stored table 6 of 12 (−62 to +41). LEVEL-STEP should take the pooled block in the rating section.
- **Criterion 2 (60-140 points a tier) still fails** on 7 of 10 pooled pairs, above tier V on V-VI, VII-VIII, VIII-IX
  and IX-X (42, 7, 4, 13); item 58 makes criterion 3 the gate instead (recorded in `docs/decisions.md`).
- **War Path rows:** phase B's paired change is as in round 2 (0 to −7.7 points; the boss now +3.4, inside noise).
- **Think time:** phase B's Ladder bot costs the same per tick as today's (3.7-5.5 ms of bot time per 1,000 ticks,
  within about ±15% of live in every cell; median call 0.002 ms, p99 under 0.07 ms).

## Runs

All on this branch at f3e0b07c plus the two scripts below; content `ae96420f`, change 5's patch adds `+item58-change5`.
0 crashed matches in every run. Batches ran in parallel background processes on a 4-core container.

| Run | Command | Matches | Wall |
|---|---|---|---|
| SK10 | `skill --mode full --rows SK10 --formats short,standard --ai-rules depth-b,floor-home,floor-counter --floor phase-in --seed 58001 --patch tools/patches/item58-change5.json --workers 2` | 6,400 | 824 s |
| Rating refit, seed 1 | `rating --mode full --ai-rules depth-b,floor-home,floor-counter --patch tools/patches/item58-change5.json --workers 2` (seed 1) | 7,600 | 1,043 s |
| Rating refit, seed 2 (set aside: replays seed 1's seeds) | the same with `--seed 2 --workers 2` | 7,600 | 1,147 s |
| Rating refit, seed 10001 | the same with `--seed 10001 --workers 3` | 7,600 | 632 s |
| Pool | `npx tsx tools/depthBRecheck/pool.ts reports/dbr/pooled.json reports/dbr/rating/rating.json reports/dbr/rating3/rating.json` | 0 | 1 s |
| War Path roles | `arms --mode full --wp-seeds 20 --a-name live --b-name phaseB --b-rules depth-b,floor-home,floor-counter --b-patch tools/patches/item58-change5.json --workers 1` (seed 58001) | 6,400 | 1,004 s |
| Criterion 3 | `npx tsx tools/depthBRecheck/criterion3.ts reports/dbr/pooled.json reports/dbr/pooled.json reports/dbr/rating/rating.json reports/dbr/rating3/rating.json` (model only; push 1 ran it with seed 1 as the truth) | 0 | 4 s |
| Think time | `npx tsx tools/depthBRecheck/thinkTime.ts --seeds 10` (one thread, idle machine) | 160 | 36 s |

The first SK10 and rating runs were killed by the usage stop on 2026-12-28; both were rerun whole on 2027-01-01 (the
War Path run had finished before the stop). Push 1's two full runs together took about 17 minutes of wall time; push
2's two rating runs ran one after the other (the first alongside the whole vitest suite).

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

## Rating refit: two independent runs and the pool (7,600 matches each)

Push 2 (the orchestrator's feedback on push 1): the fit from two runs, pooled. **`--seed 2` is not a second sample.**
`tools/rating.ts` gives each cell's matches the seeds `seed + i` (level edges) and `seed + 5000 + j` (tier pairs), so
seed 2 replays 99 of seed 1's 100 seeds a cell; its numbers came out within a few matches of seed 1's (II-III, V-VI
and VII-VIII identical). I ran it (1,147 s, 0 crashed) and set it aside. The second sample is **`--seed 10001`**
(seeds 10,001-10,100 and 15,001-15,100, no overlap with seed 1's 1-100 and 5,001-5,100; 632 s with 3 workers, 0
crashed). The pool sums the raw counts of both runs and reruns `tools/rating.ts`'s own fits on the sums
(`tools/depthBRecheck/pool.ts`; fed the same run twice it gives seed 1's values back exactly).

| Measure [95%] | Round 4 (SIM 10.0.0) | Seed 1 | Seed 10001 | **Pooled** |
|---|---|---|---|---|
| Level edge L3 | 165 [145, 187] | 152 [132, 173] | 141 [122, 161] | **147** [133, 161] |
| Level edge L5 | 139 [120, 159] | 135 [116, 155] | 132 [113, 151] | **133** [120, 147] |
| Level edge L8 | 155 [135, 176] | 145 [125, 165] | 139 [120, 158] | **142** [128, 156] |
| Level edge, all levels | | 144 [133, 155] | 137 [126, 148] | 140 [133, 148] |
| Pair 0-I | 65 [30, 100] | 81 [46, 116] | 81 [46, 116] | 81 [57, 106] |
| Pair I-II | 72 [38, 107] | 70 [36, 105] | 33 [−1, 67] | 52 [27, 76] |
| Pair II-III | 308 [260, 356] | 308 [260, 356] | 319 [270, 368] | 314 [279, 348] |
| Pair III-IV | 72 [38, 107] | 96 [61, 131] | 100 [65, 135] | 98 [73, 123] |
| Pair IV-V | 189 [149, 228] | 185 [146, 224] | 228 [186, 269] | 206 [177, 234] |
| Pair V-VI | 23 [−11, 58] | 56 [22, 91] | 28 [−6, 62] | 42 [18, 66] |
| Pair VI-VII | 28 [−6, 62] | 87 [52, 122] | **88** [53, 123] | **87** [63, 112] |
| Pair VII-VIII | 61 [27, 96] | 29 [−5, 63] | −16 [−50, 18] | 7 [−18, 31] |
| Pair VIII-IX | 26 [−8, 60] | 23 [−11, 57] | −14 [−48, 20] | 4 [−20, 28] |
| Pair IX-X | 3 [−31, 37] | 21 [−13, 55] | 5 [−29, 39] | 13 [−11, 37] |
| Anchors (tier V at 1,300) | 594, 659, 731, 1039, 1111, 1300, 1323, 1351, 1413, 1439, 1442 | 559, 640, 710, 1019, 1115, 1300, 1356, 1443, 1472, 1494, 1515 | 539, 620, 654, 972, 1072, 1300, 1328, 1398, 1398, 1398, 1398 (VII-X pooled flat) | **550, 631, 683, 996, 1094, 1300, 1342, 1429, 1436, 1440, 1453** |
| `levelPoints` L1-L10 | 170 ×4, 140 ×2, 150 ×4 | 150 ×4, 140 ×2, 140 ×4 | 140 ×4, 130 ×2, 140 ×4 | **150 ×4, 130 ×2, 140 ×4** |

- **VI-VII's jump is real:** seed 10001 alone measures 88 [53, 123] (seed 1: 87), against 28 on SIM 10.0.0. Tier VII
  is about 75-90 points stronger than the stored table says on both seeds.
- What the second seed moved most: VII-X. Seed 10001 measures VIII, IX and X no stronger than VII (the isotonic refit
  pools them flat at 1,398); pooled, VII to X span only 24 points. IV-V (185 / 228) and I-II (70 / 33) also differ by
  about their intervals; the pool narrows every interval by about 30%.
- The pooled level edges are 6-10 points under seed 1's. Rounded, L5-L6 become 130 (133.3) and L7-L10 140 (141.6);
  L1-L4 stay 150 (146.7). (Push 1 said L7-L10 would round to 150; seed 1's L8 is 144.9, which rounds to 140, as the
  rating tool's own rule column shows. Corrected here.)

### Which stored values fall outside the pooled fit

An anchor's interval is the pooled anchor ± the pooled pair half-widths between it and tier V, added in quadrature
(the pool needed no isotonic pooling, so the anchors are the pairs' sums).

| Tier | Stored | Pooled [≈95%] | Stored − pooled | |
|---|---|---|---|---|
| 0 | 594 | 550 [488, 612] | +44 | in |
| I | 659 | 631 [574, 688] | +28 | in |
| II | 731 | 683 [632, 734] | +48 | in (at the edge) |
| III | 1039 | 996 [958, 1034] | **+43** | **out** |
| IV | 1111 | 1094 [1066, 1122] | +17 | in |
| V | 1300 | 1300 (fixed) | 0 | |
| VI | 1323 | 1342 [1318, 1366] | −19 | in |
| VII | 1351 | 1429 [1394, 1464] | **−78** | **out** |
| VIII | 1413 | 1436 [1394, 1478] | −23 | in |
| IX | 1439 | 1440 [1391, 1489] | −1 | in |
| X | 1442 | 1453 [1399, 1507] | −11 | in |

- Stored pair gaps outside the pooled pairs' intervals: VI-VII (28 against [63, 112]) and VII-VIII (62 against
  [−18, 31]). The rest are inside.
- `levelPoints`: stored L1-L4 170 is outside the pooled L3 edge [133, 161]; L5-L6 140 and L7-L10 150 are inside
  (L5 [120, 147], L8 [128, 156]).
- `levelStepBp` 300: inside (SK10). `range`, `liftCost` and `aim` are rules, not fits.

### The block for LEVEL-STEP (`src/content/levelStep.ts`, data only)

```ts
  // `rating --mode full --ai-rules depth-b,floor-home,floor-counter --patch tools/patches/item58-change5.json`,
  // seeds 1 and 10001 pooled (2027-01-01, SIM 10.1.0, +3% a level, 15,200 matches; depth-b-recheck push 2): the
  // refit with tier V at 1,300; VII-X measure within 24 points of each other (phase C's step 4b retunes them).
  // Every seat had the whole floor; in the game Arena 1's tiers 0-II play `depth-b-a1` without the counter floor
  // (today's counter depth), so their true strength there may sit a little below these anchors (not measured).
  anchors: [550, 631, 683, 996, 1094, 1300, 1342, 1429, 1436, 1440, 1453],
  // The same pool's level edge: L3 147 [133, 161], L5 133 [120, 147], L8 142 [128, 156]; each arena level takes the
  // nearest measured level's (L4 ties to L3, as `tools/rating.ts` does), rounded to 10 (index 0 is unused).
  levelPoints: [150, 150, 150, 150, 150, 130, 130, 140, 140, 140, 140],
```

`range: 2`, `liftCost: 30` and `aim: 70` stay. The header comment's "the +3% level step (depth-b round 4)" becomes
"(depth-b round 4, refitted on SIM 10.1.0 by depth-b-recheck)".

## Criterion 3 (200 model players of 1,300 a case, 600 battles, L3/L5/L8 × card edge −1 to +2)

Truth: the pooled fit (`npx tsx tools/depthBRecheck/criterion3.ts reports/dbr/pooled.json reports/dbr/pooled.json
reports/dbr/rating/rating.json reports/dbr/rating3/rating.json`). Each rule: the level step ±2, lift cost 30, the
table's anchors and its rounded level edges. K 48 while settling and K 32 throughout give the same counts and ranges
(within 0.1 point and 1 rating point), so one row a rule:

| Rule (truth: the pooled fit) | Cases at 1,300 ± 40 and 60 ± 3% | Win rates | Finals (drift) | Sweep 900-1,700 | Bot steps / by two / up |
|---|---|---|---|---|---|
| **The pooled table** (the block above) | **12 of 12** | 59.7-61.5% | 1,295-1,307 (−5 to +7) | 59.8-61.6% | 35% / 0.2% / 23% |
| Seed 1's table alone | 10 of 12 | 59.8-61.1% | 1,308-1,346 (**up to +46**) | 59.8-61.1% | 33% / 0.1% / 19% |
| Seed 10001's table alone | 12 of 12 | 60.1-60.7% | 1,275-1,290 (−10 to −25) | 58.9-60.9% | 51% / 2.1% / 35% |
| The stored table (SIM 10.0.0) | 6 of 12 | 60.0-60.8% | 1,238-1,341 (**−62 to +41**) | 59.8-60.9% | 38% / 0.1% / 21% |
| Push 1 for comparison: seed 1's table, truth seed 1 | 12 of 12 | 60.0-60.9% | 1,290-1,310 | 59.9-60.9% | 26% / 0.0% / 13% |

- **What one noisy run costs a player.** Seed 1's table fails the two +2 cases (L3 1,342, L8 1,346): a player whose
  cards are two levels above the arena's bots is shown a rating about 45 points above their strength. Seed 10001's
  table passes but shows every player 10-25 points low and steps the bot's level in half the battles. The pooled table
  keeps every case within 7 points.
- The stored table fails six cases both ways: +1 and +2 at L3 and L8 and +2 at L5 settle 41-62 points low (tier VII
  and VIII under-rated), and L3 −1 settles 41 high (L3's 170 points a level over-counts the card edge).
- The win rate holds at 60% under every table: the level step finds a 60% opponent whatever the anchors say. What the
  tables change is the rating the player is shown, which is what criterion 3's ±40 guards.

## Criterion 2 (60-140 points a tier)

Still fails on the pool: II-III 314, IV-V 206, V-VI 42, VII-VIII 7, VIII-IX 4, IX-X 13 (0-I 81, I-II 52 just under,
III-IV 98 and VI-VII 87 pass; so I-II fails too, 7 of 10 in all). Above tier V it fails on four of five pairs (round 4:
V-VI 23, VI-VII 28, VIII-IX 26, IX-X 3). Item 58 makes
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
- **The second seed** is 10001, not 2: `rating` seeds a cell's matches `seed + i`, so seed 2 shares 99 of 100 seeds
  with seed 1. 10001 keeps both the edge seeds (10,001-10,100) and the pair seeds (15,001-15,100) clear of seed 1's.
- **Pooling** sums the raw counts of the runs and refits, rather than averaging the two fits: the same estimator
  `rating` would give on one 15,200-match run with both seed ranges.
- **Run outputs** stay in `reports/dbr/` (ignored by git); the tables above are their summaries.

## What is not done

- The data change itself (LEVEL-STEP's, `src/**`).
- A step other than +3% (not needed).
- The War Path bands themselves: the stand-in misses every band on live, as before.

## Questions for the orchestrator

- **Q1** (answered in push 1's feedback: yes, from two seeds). The pooled block is in the rating section.
- **Q2.** `rating --seed N` overlaps seed N−1's matches almost wholly. Worth a note in the tool's help (or seeding
  cells from a hash of the seed and the index) so the next two-seed check does not repeat it? That is `tools/rating.ts`,
  outside this package.

Checks: typecheck, lint, the whole vitest suite (631 files, 12,118 tests passed, 3 skipped) and `npm run build` after
push 1's merge; after push 2's merge of main-ipy06f (docs, HUD and e2e files only) typecheck and eslint on
`tools/depthBRecheck`. No `src/**` file is changed by this branch.

READY FOR REVIEW 3a2fcd083efe3cd3ec311e5bccb2e5805036f4a1
