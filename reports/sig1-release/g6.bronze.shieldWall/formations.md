# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-25T08:20:57.985Z in 134.8 s by `tools/formations`.

**Checks:** 2 pass, 1 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["shieldWall"] |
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
| FAIL | shieldWall: its value to shield_bearer (bronze, card row) | +2 to +8 points | -1.4 pts [-3.9, 1.2] |  |
| info | shieldWall: mean value over its 1 cards | reported, not gated | -1.4 points |  |
| info | shieldWall (bronze): its value against javelineer (neutral) | reported, not gated | 4.1 points (on 74.2%, off 70.1%) |  |
| PASS | shieldWall (bronze): cretan_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.1 | value 0.0, cut 4.1 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | shield_bearer | bronze | card row | 4000 | -1.4 pts [-3.9, 1.2] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | bronze | javelineer | neutral | 74.2% | 70.1% | 4.1 | - | neutral |
| shieldWall | bronze | cretan_archer | arcs | 46.1% | 46.1% | 0.0 | 4.1 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
