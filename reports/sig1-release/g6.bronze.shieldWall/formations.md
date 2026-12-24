# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T09:23:41.272Z in 222.9 s by `tools/formations`.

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
| contentHash | 01fd449e |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | shieldWall: its value to shield_bearer (bronze, card row) | +2 to +8 points | -3.0 pts [-5.6, -0.5] |  |
| info | shieldWall: mean value over its 1 cards | reported, not gated | -3.0 points |  |
| info | shieldWall (bronze): its value against javelineer (neutral) | reported, not gated | 0.1 points (on 72.6%, off 72.5%) |  |
| PASS | shieldWall (bronze): cretan_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.1 | value 0.0, cut 0.1 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | shield_bearer | bronze | card row | 4000 | -3.0 pts [-5.6, -0.5] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | bronze | javelineer | neutral | 72.6% | 72.5% | 0.1 | - | neutral |
| shieldWall | bronze | cretan_archer | arcs | 21.1% | 21.1% | 0.0 | 0.1 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
