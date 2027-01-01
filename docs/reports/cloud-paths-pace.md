# Cloud builder PATHS-PACE: item 12 gate 3 and gate 6 on SIM 10.1.0 (report)

Branch `paths-pace`, started from `main-ipy06f` at `f3e0b07c` on 2026-12-28 and merged with it before each push
(the account's usage limit paused the session from 2026-12-28 to 2027-01-01; no batch was lost). Brief:
`docs/briefs/paths-pace.md`. `LIVE_UPGRADE_PATHS` stays off; `src/content/upgradePaths.ts`, `src/ai/**`,
`SIM_VERSION`, goldens, the live content hash and the save version are unchanged.

**Kort til ejeren (dansk):** Med opgraderingsstierne bliver Full War 32 sekunder længere end i dag, og Final Bell
kommer næsten dobbelt så ofte. Tempotrinnet (Overdrive og Siege 30 sekunder tidligere) retter begge dele sikkert: over
3.000 kampe er krigen 1 sekund længere end i dag (usikkerhed -7 til +9 s), og Final Bell kommer lidt sjældnere. Jeg
anbefaler, at standardopsætningen tager trinnet. Tænketiden (gate 6) ligger med trinnet lige på grænsen på 850 ms,
men ikke sikkert under; resten af ekstraomkostningen ligger nu mest i simulatorens visning for botterne, og det er
sendt videre som en anmodning.

## 1. What changed in the code

- `tools/lib/patch.ts`: the patched content's cache key names the pace step (`upgradesPace()`), as
  `docs/requests/econ-measure-patch-cache-pace.md` proposed. No measurement changed: no tool switched the env between
  two `--patch` calls.
- `tools/sim-cli.ts`: one flag, `--upgrades-pace fullWar|none` (a common flag; needs `--upgrades 1`; sets
  `AGEBORN_UPGRADES_PACE`, which worker threads inherit). The usage line names it. Nothing else in the file moved.
- `tools/lib/upgrades.ts`: `parseUpgradesPace` takes the name of its source for the error message; the header says
  the flag exists.
- `tools/test/upgrades.switch.test.ts`: the cache-key test (a `--patch` run, then the pace step: a different object and
  hash, `<paced hash>+probe`; back to none: the first hash) and the flag test (refused without `--upgrades 1`, a bad
  value refused). The cache-key test fails with the old key (checked by reverting the line). The afterEach also
  restores `AGEBORN_UPGRADES_PACE`.

## 2. Gate 3: Full War length and Final Bell on SIM 10.1.0

Three arms, the brief's rows: paths off (`--upgrades 0`), paths on, paths on with `fullWar` pace. 1,000 tier V Full
War mirrors per arm and seed (level 7, the balance smoke's mirror jobs: seed pairs with swapped random streams), three
seeds chosen so their seed ranges do not overlap (101, 5101, 9101; each run uses seeds s to s+499). 9,000 matches, none
crashed, bots from `src/ai`. Intervals: bootstrap (2,000 resamples) for the median and mean differences, Wilson for
the Bell share, normal approximation for the Bell difference. Gate 3: median within ±30 s of today and no more Final
Bells than today.

| Seeds | Arm | Content | Matches | Median length [95% CI] | Median vs off [95% CI] | Mean vs off [95% CI] | Final Bell [95% CI] | Bell vs off, points [95% CI] | Side 0 score | Crashed |
|---|---|---|---|---|---|---|---|---|---|---|
| 101 | off | ae96420f | 1000 | 14:45 [14:35, 14:58] |  |  | 3.50% [2.5, 4.8] |  | 47.1% | 0 |
| 101 | on | 8410ad4a | 1000 | 15:13 [15:05, 15:21] | +28 s [+13, +40] | +19 s [-3, +41] | 4.90% [3.7, 6.4] | +1.40 [-0.36, +3.16] | 50.3% | 0 |
| 101 | pace | 59f260e1 | 1000 | 14:40 [14:30, 14:47] | -5 s [-21, +8] | -1 s [-22, +20] | 1.90% [1.2, 2.9] | -1.60 [-3.02, -0.18] | 50.6% | 0 |
| 5101 | off | ae96420f | 1000 | 14:30 [13:46, 14:40] |  |  | 2.30% [1.5, 3.4] |  | 49.9% | 0 |
| 5101 | on | 8410ad4a | 1000 | 15:12 [14:58, 15:21] | +42 s [+25, +88] | +28 s [+8, +50] | 5.60% [4.3, 7.2] | +3.30 [+1.60, +5.00] | 50.2% | 0 |
| 5101 | pace | 59f260e1 | 1000 | 14:42 [14:30, 14:51] | +12 s [-5, +57] | +10 s [-12, +32] | 2.60% [1.8, 3.8] | +0.30 [-1.06, +1.66] | 49.5% | 0 |
| 9101 | off | ae96420f | 1000 | 14:40 [14:27, 14:50] |  |  | 2.70% [1.9, 3.9] |  | 50.7% | 0 |
| 9101 | on | 8410ad4a | 1000 | 15:08 [15:00, 15:16] | +28 s [+14, +43] | +16 s [-6, +39] | 4.90% [3.7, 6.4] | +2.20 [+0.53, +3.87] | 48.7% | 0 |
| 9101 | pace | 59f260e1 | 1000 | 14:38 [14:29, 14:49] | -2 s [-15, +13] | -1 s [-22, +19] | 1.60% [1.0, 2.6] | -1.10 [-2.37, +0.17] | 50.1% | 0 |
| pooled | off | ae96420f | 3000 | 14:39 [14:33, 14:45] |  |  | 2.83% [2.3, 3.5] |  | 49.2% | 0 |
| pooled | on | 8410ad4a | 3000 | 15:11 [15:05, 15:15] | +32 s [+24, +39] | +21 s [+8, +34] | 5.13% [4.4, 6.0] | +2.30 [+1.31, +3.29] | 49.7% | 0 |
| pooled | pace | 59f260e1 | 3000 | 14:40 [14:35, 14:45] | +1 s [-7, +9] | +3 s [-10, +15] | 2.03% [1.6, 2.6] | -0.80 [-1.58, -0.02] | 50.1% | 0 |

Content hashes: `ae96420f` today, `8410ad4a` the overlay, `59f260e1` the overlay with the pace step (the live
content changed since ECON-MEASURE, so the hashes differ from its report's).

**Reading.** Without the step the paths fail gate 3 in every sample: +28 to +42 s per seed and pooled +32 s [+24, +39],
over the ±30 s band and 5.1% Final Bells against 2.8%
(+2.3 points, interval clear of zero). With the step, pooled +1 s [-7, +9] and 2.0% Bells (-0.8 points [-1.58, -0.02]):
the median's interval now sits well inside ±30 s (the earlier -12 to +76 s was one seed of 1,000 on the old sim) and
the Bell share is below today's in two seeds and +0.3 points (noise) in the third. The worst single seed (5101) is +12 s [-5, +57]: that
seed's baseline median has a wide interval of its own (14:30 [13:46, 14:40]),
which is why pooling matters. The side 0 score stays at 49-51% in every arm.

## 3. Gate 6: Full War time with both bots thinking, on the tip

80 tier V Full War mirrors (level 7, seeds 1-40, each played both ways), one thread, idle machine (nothing else ran),
three warm-up matches first, twice per arm. Time is the whole match with both bots (`JobResult.ms`).

| Arm | Median (run 1 / 2) | p95 (run 1 / 2) | p95, best of 2 per match | Over 850 ms (best of 2) | Length median | ms per game second |
|---|---|---|---|---|---|---|
| paths off | 481 / 492 ms | 655 / 632 ms | 625 ms | 0 of 80 | 14:37 | 0.559 |
| paths on | 710 / 701 ms | 917 / 946 ms | 857 ms | 6 of 80 | 15:23 | 0.768 (+37%) |
| paths on, `fullWar` pace | 645 / 659 ms | 870 / 811 ms | 807 ms | 1 of 80 | 14:47 | 0.743 (+33%) |

**Reading.** The research index (e9f8aeb4) helped: before it the paths' p95 was 1,134-1,284 ms against 765-775 ms off
(+48-66%); now it is 917-946 against 632-655 (+40-45%). The paths alone still fail gate 6 (p95 over 850 ms in both
runs). With the pace step the wars are shorter and p95 is at the line (811 and 870 ms; 807 ms best of two): a pass
on one run, a miss on the other, so not a clear pass. What is left is cost per game second (+33%). A CPU profile
(20 matches per arm, inlining off) puts most of it in `src/sim` now (+30% per game second; the bots' view in
`src/sim/observe.ts` +34%, `stepTick`'s own body ×2.6) and little in `src/ai` (+7%). That is outside this
package: filed as `docs/requests/paths-pace-think-time.md` with the profile table. Machine note: this machine's off
numbers are faster than UPGRADES-12's (p95 632-655 against 765-775 ms), so the ratios are the safer reading.

## 4. Recommendation: the default overlay should take the `fullWar` pace step

Yes. Gate 3 now passes with a clear interval (pooled +1 s [-7, +9], Bells 2.0% against 2.8%) and fails clearly
without it; the step touches only Full War formats (Short and Standard unchanged) and shortens Full Wars, which also
brings gate 6 from a clear miss to the line. The ruling and the change in `src/content/upgradePaths.ts` are the
orchestrator's (this package must not edit it). Gate 6 should stay open until the request above lands or the
orchestrator accepts p95 ≈ 850 ms.

## 5. Checks

- `npx vitest run tools/test/upgrades.switch.test.ts`: 13 passed (the two new tests included).
- `npm run typecheck`, `npm run lint`: clean. The whole vitest suite: 12120 passed | 3 skipped (12123); `npm run build`: passed.

## 6. Method and how to re-run

The balance smoke reports medians but not per-match rows, so intervals need the rows. Two scratch scripts next to
the checkout (not committed; they import only `tools/balance.ts`, `tools/lib/patch.ts`, `tools/lib/runner.ts` and
`tools/lib/jobs.ts`):

- `mirrors.mts <seed> <n> <out>`: `balanceJobs(patchedGameContent(), { ...balanceDefaults('smoke'), mirror: true,
  mirrorMatches: n, mirrorFormats: ['full'], tier: 5, seed }, [])` run on 4 workers; writes each match's ticks / 20,
  `finalBell` and `winner`. Checked against the balance smoke: 100 mirrors at seed 101 with the pace step give the
  same median (886.2 s), Bell share (2.0%) and hash (`59f260e1`) as `sim-cli balance --mirror 100`.
- `gate6.mts <n> <out>`: the same jobs at seed 1, played by `createExecutor().run(job)` in one thread after three
  warm-ups; writes `JobResult.ms`.

The arms are `AGEBORN_UPGRADES` unset, `=1`, and `=1` with `AGEBORN_UPGRADES_PACE=fullWar` (with sim-cli:
`--upgrades 0`, `--upgrades 1`, `--upgrades 1 --upgrades-pace fullWar`). The summary table of `sim-cli balance
--mode smoke --mirror 1000 --matches 0 --no-scenarios --no-gate --formats full --tier 5 --seed <s> --workers 4` gives
the same medians without intervals.

## 7. Not done

- The sim alone was not re-timed for gate 6 (it passed far under 850 ms before and the question was the bots).
- The profile's line numbers were lost in tsx's source maps; the request names functions only.
- No screenshots: nothing visual changed.

## 8. Questions for the orchestrator

1. Take the `fullWar` step into the default overlay (my recommendation, §4)?
2. Gate 6 with the step is at the line (p95 807-870 ms). Accept it, or hold switch-on for
   `docs/requests/paths-pace-think-time.md`?


READY FOR REVIEW 48d90b97
