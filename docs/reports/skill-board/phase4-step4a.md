# Ageborn item 58 change 3: opponents that punish (trace, floor, Last Stand, tier A/B)

Generated 2026-12-25T08:41:19.555Z in 227.0 s by `tools/punish`.

**Checks:** 1 pass, 0 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| parts | ["step4a"] |
| traceMatches | 100 |
| guardMatches | 200 |
| abMatches | 800 |
| rules | ["floor"] |
| floorLevel | 1 |
| level | 7 |
| format | short |
| seed | 58301 |
| workers | 3 |
| contentHash | 7261ed9b |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2400 |  |
| info | Step 4a: tier VIII with one base turret vs tier VIII live | reported (the first A/B: 56.6% for the one-turret side) | 56.6% [53.2, 60.0] (n 800) |  |
| info | Step 4a: 8v7 with step 4a minus 8v7 live, same seeds (points for tier VIII) | about +6.6 (the lead: 8v7 should rise by about what the second turret cost) | +10.8 [6.5, 15.1] (n 400 seeds); 8v7 55.6% [52.1, 59.0] (n 800) with step 4a, 44.8% [41.3, 48.2] (n 800) live |  |

## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| step4a.8 | 800 | 56.6% [53.2, 60.0] (n 800) | 3% | 453 s |
| step4a.live.8v7 | 800 | 44.8% [41.3, 48.2] (n 800) | 4% | 458 s |
| step4a.on.8v7 | 800 | 55.6% [52.1, 59.0] (n 800) | 3% | 450 s |



2400 matches.
