# A27-CONFIRM-A: the A2.7 retarget rows at four times the smoke size (part A: mirror and exploit rows)

**Kort på dansk (til ejeren):**
Jeg har gentaget de målinger, der så ud til at overskride grænser efter A2.7-rettelsen, med fire gange så mange kampe.
Ingen af de tre overskridelser holder: Final Bell, kræfternes andel af hæren og kampe uden forskning flytter sig ikke
mere, end tilfældigheder kan forklare. Til gengæld ligger den gamle version (før rettelsen) selv over to af grænserne,
når man måler med flere kampe, så de grænser var allerede overskredet. Den eneste reelle ændring er, at flere
Standard-kampe nu ender inden for den ønskede længde (71 % → 76 %). Du skal ikke gøre noget.

Measurement only: no game code, tool code or content was changed. Base = `01189a3` (merge-base of
`origin/a2-7-retarget` and `origin/main-ipy06f`, live content hash 7261ed9b). After = `origin/a2-7-retarget` head
`4dcab798` (live content hash ae96420f). Both ran the same commands, seeds and settings, one job at a time on all 4
cores (`--workers 4`). No match crashed in any run.

## Method

**Mirror rows.** The balance tool's mirror job at 4 times the smoke size: 800 matches a format (400 seeds, each played
twice with the bots' random streams swapped, as the tool does), seeds 1-400, tier V, L7, deck 5. The 800-match job
contains the smoke's 200 matches as its first 100 seed pairs.

To get an interval for a median (armyShare) I needed the per-match records, which the tool's report does not keep.
So the mirror ran through a small driver, `docs/reports/a27-confirm/mirror-raw.mts`, that calls the worktree's own tool
functions exactly as `runBalance` does (`balanceDefaults('smoke')`, `balanceJobs`, `runJobs`, `mirrorStats`,
`mirrorChecks`) and also writes one record per match. Two checks that it is the same job:

- At 40 matches on base, all 45 mirror check values from the driver equal those of
  `npx tsx tools/sim-cli.ts balance --mode smoke --mirror 40 --cards bonker --no-scenarios --workers 4 --no-gate`.
  (`bonker` is a baseline card, so `--cards bonker` adds no card rows: the smallest balance job that holds the mirror.)
- The first 200 matches of each 800-match run reproduce every smoke value in the A2.7 report exactly (7.5 / 9.0,
  37.5 / 40.6, 32.3 / 38.2, 54.0 / 51.0, 70.5 / 80.0, short window 91.5 / 96.0).

Interval: a paired cluster bootstrap (10,000 resamples, seed 27). Each resample draws seed pairs with replacement and
uses the same seed pairs for base and after, keeping a seed's two games together.

**Exploit rows.** The exploit tool itself, at 400 matches a row (4 times the smoke's 100), seeds 1-200, each seed
played with the proxy on both sides, tier VII, L7. The tool has no option for one row alone, so I ran the smallest jobs
that contain the rows: one proxy (`balanced`, which has no control), formats short and standard, lane rows off; once
with the A18 rows (the duel and difficulty rows) and power rows off, and once with the power rows and A18 rows off.
The same commands at `--matches 100` reproduce the smoke values exactly (27 / 37, 51 / 42, 11 / 16, 42 / 36), so the
configuration is the smoke's. Interval: two-sample normal interval on the win rates (draws count half, as in the tool).
Base and after games on the same seed diverge within seconds, so treating them as independent costs almost nothing.

**Commands** (`docs/reports/a27-confirm/run.sh`; run from each worktree, `$S` = the folder holding `mirror-raw.mts`):

```
npx tsx $S/mirror-raw.mts <worktree> 800 mirror-800-<side>.json 4
npx tsx tools/sim-cli.ts exploits --mode smoke --matches 400 --proxies balanced --formats short,standard --no-power-rows --no-lane --workers 4 --no-gate --out exploits-a18-400-<side>
npx tsx tools/sim-cli.ts exploits --mode smoke --matches 400 --proxies balanced --formats short,standard --no-a18 --no-lane --workers 4 --no-gate --out exploits-power-400-<side>
# configuration check at smoke size:
npx tsx tools/sim-cli.ts exploits --mode smoke --matches 100 ... (same flags) --out check-a18-100-<side> / check-power-100-<side>
python3 analyse.py > analysis.json
```

Run times: mirror 2 minutes a side, A18 exploit job 3 minutes, power exploit job 6 minutes.

## Results

Differences are after minus base, in points.

| Row | Bar | Smoke base → after | 4× base → after (matches) | Difference, 95% interval | Reading |
|---|---|---|---|---|---|
| `mirror.standard.finalBell` | ≤ 8% | 7.5% → **9.0%** | **8.5%** (68/800) → **8.25%** (66/800) | −0.25 [−2.9, +2.5] | Inside noise. Base sits at or above the bar too. |
| `mirror.standard.power.armyShare` | ≤ 40% | 37.5% → **40.6%** | **42.6%** (904 casts) → **41.2%** (921 casts), 800 matches each | −1.4 [−3.7, +1.8] | Inside noise. Both sides fail at this size. |
| `mirror.short.power.armyShare` | ≤ 40% | 32.3% → 38.2% | 35.0% (595 casts) → 37.7% (531 casts), 800 each | +2.7 [−1.6, +5.6] | Inside noise (leans up); both pass. |
| `mirror.standard.firstMover` | 47-53% | **54.0%** → 51.0% | 50.1% → 49.0% (800 each) | −1.1 [−5.4, +3.4] | Inside noise; both pass. The smoke's 54.0% was noise. |
| `mirror.standard.window` | ≥ 80% | **70.5%** → 80.0% | **70.75%** → **75.75%** (800 each) | +5.0 [+0.9, +9.1] | Real move up, but after still fails (75.8% < 80%). |
| `exploit.duel.no_research.standard` | wins ≤ 30% | 27.0% → **37.0%** | **32.0%** → **36.5%** (400 each) | +4.5 [−2.1, +11.1] | Inside noise. Base also fails at this size. |
| `exploit.duel.no_research.short` | wins ≤ 30% | **51.0%** → **42.0%** | **45.25%** → **44.75%** (400 each) | −0.5 [−7.4, +6.4] | Inside noise; both fail. |
| `exploit.power.no_power.standard` | wins 20-40% | **42.0%** → 36.0% | **40.5%** → 37.5% (400 each) | −3.0 [−9.8, +3.8] | Inside noise; base just over the band, after inside. |
| `exploit.diff.few_then_evolve.4.short` | wins ≤ 10% | **11.0%** → **16.0%** | **11.25%** → **12.25%** (400 each) | +1.0 [−3.5, +5.5] | Inside noise; both fail. |

Bold = fails its bar. Rows from the same jobs, for information:

| Row | Bar | 4× base → after | Difference, 95% interval |
|---|---|---|---|
| `mirror.short.window` | ≥ 80% | 92.6% → 94.9% | +2.25 [−0.1, +4.6] |
| `mirror.short.finalBell` | ≤ 10% | 3.25% → 3.1% | −0.1 [−1.9, +1.6] |
| median length, short | 7:00 ± 30 s | 7:20 → 7:24 | +4.1 s [−1.0, +8.0] |
| median length, standard | 10:30 ± 30 s | 10:28 → 10:34 | +5.8 s [−9.0, +18.8] |
| `exploit.diff.few_then_evolve.4.standard` | wins ≤ 10% | 10.25% → 9.4% | −0.9 [−5.0, +3.2] |
| `exploit.power.no_power.short` | wins 20-40% | 35.6% → 39.1% | +3.5 [−3.2, +10.2] |

The smoke's longer matches (+8 s short, +20 s standard) shrink to +4 s and +6 s at this size, and neither interval
excludes zero.

## Summary

None of the three crossings holds up at the larger sample.

- **Standard Final Bell** does not move (8.5% → 8.25%). At 800 matches the base itself is at 8.5%, over the 8% bar,
  so the smoke's 7.5% pass on base was luck, not a margin the rule used up.
- **Standard armyShare** does not move either (42.6% → 41.2%, interval −3.7 to +1.8). Base is already over 40% at
  this size. The smoke's "both formats move the same way" reading does not survive: standard moves down, short moves
  up by an amount inside noise.
- **No-research duel, standard** moves +4.5 points, inside noise (interval −2.1 to +11.1). Base is at 32%, over the
  30% bar, at 400 matches. The short row moves −0.5.

So these three bars fail on base as well (or sit on the line) once the sample is large enough; the rule did not cause
them. The one real move in part A is in the rule's favour: more Standard matches end inside the 8:30-12:30 band
(70.75% → 75.75%), though the row still fails its 80% bar. The smoke's side-bias fail on base (54.0%) was noise:
both sides read about 50% at 800 matches.

Caveat: at 4× smoke the exploit intervals are still about ±7 points, so a true move of 5 points on the no-research
standard row cannot be ruled out. What is clear is that the row fails on base without the rule.

The eight cards that moved more than 6.4 points are not part A's rows and were not run here.

## Files (`docs/reports/a27-confirm/`)

- `mirror-800-base.json`, `mirror-800-after.json`: the tool's mirror checks and stats over 800 matches a format, plus one
  record per match (seed, winner, ticks, Final Bell, the army shares of casts with army ≥ 750).
- `exploits-a18-400-*.json`, `exploits-power-400-*.json`: the exploit tool's reports at 400 matches a row.
- `check-a18-100-*.json`, `check-power-100-*.json`: the same jobs at smoke size (configuration check).
- `analysis.json`: every number in the tables, from `analyse.py`.
- `mirror-raw.mts`, `analyse.py`, `run.sh`: the driver, the analysis and the batch as run (paths are the cloud
  container's).
