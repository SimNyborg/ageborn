# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-25T08:25:29.262Z in 142.7 s by `tools/formations`.

**Checks:** 2 pass, 2 fail, 0 skipped, 2 info.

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
| contentHash | d20a3fe7 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | wedge: its value to war_chariot (bronze, swap-out row vs war_elephant) | +2 to +8 points | 0.2 pts [-0.4, 0.8] |  |
| info | wedge: mean value over its 1 cards | reported, not gated | 0.2 points |  |
| info | wedge (bronze): its value against hoplite (neutral) | reported, not gated | 4.8 points (on 65.3%, off 60.6%) |  |
| FAIL | wedge (bronze): phalangite (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.8 | value 5.6, cut -0.9 |  |
| PASS | wedge (bronze): tragic_chorus (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.8 | value 0.0, cut 4.8 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | war_chariot | bronze | swap-out (war_elephant) | 4000 | 0.2 pts [-0.4, 0.8] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | bronze | hoplite | neutral | 65.3% | 60.6% | 4.8 | - | neutral |
| wedge | bronze | phalangite | braced | 16.0% | 10.4% | 5.6 | -0.9 | value ≤ 0 or cut ≥ 5 |
| wedge | bronze | tragic_chorus | a slow | 94.5% | 94.5% | 0.0 | 4.8 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
