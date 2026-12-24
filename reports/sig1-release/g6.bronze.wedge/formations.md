# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T15:36:51.468Z in 145.0 s by `tools/formations`.

**Checks:** 3 pass, 1 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["wedge"] |
| ages | ["bronze"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| breakerSeeds | 5 |
| forcedGroup | 3 |
| contentHash | 8222bb3c |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | wedge: its value to war_chariot (bronze, swap-out row vs war_elephant) | +2 to +8 points | 0.4 pts [-0.0, 0.9] |  |
| info | wedge: mean value over its 1 cards | reported, not gated | 0.4 points |  |
| info | wedge (bronze): its value against hoplite (neutral) | reported, not gated | 14.9 points (on 67.5%, off 52.6%) |  |
| PASS | wedge (bronze): phalangite (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 14.9 | value 5.7, cut 9.3 |  |
| PASS | wedge (bronze): tragic_chorus (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 14.9 | value 0.0, cut 14.9 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | war_chariot | bronze | swap-out (war_elephant) | 4000 | 0.4 pts [-0.0, 0.9] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | bronze | hoplite | neutral | 67.5% | 52.6% | 14.9 | - | neutral |
| wedge | bronze | phalangite | braced | 15.7% | 10.0% | 5.7 | 9.3 | value ≤ 0 or cut ≥ 5 |
| wedge | bronze | tragic_chorus | a slow | 94.5% | 94.5% | 0.0 | 14.9 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
