# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-24T23:14:15.807Z in 163.0 s by `tools/formations`.

**Checks:** 3 pass, 1 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["shieldWall"] |
| ages | ["industrial"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| breakerSeeds | 5 |
| forcedGroup | 3 |
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | shieldWall: its value to iron_mantlet (industrial, card row) | +2 to +8 points | -1.7 pts [-4.2, 0.8] |  |
| info | shieldWall: mean value over its 1 cards | reported, not gated | -1.7 points |  |
| info | shieldWall (industrial): its value against carbineer (neutral) | reported, not gated | 5.7 points (on 73.9%, off 68.2%) |  |
| PASS | shieldWall (industrial): trench_mortar (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 5.7 | value 0.0, cut 5.7 |  |
| PASS | shieldWall (industrial): riveter (Shatter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 5.7 | value 0.0, cut 5.7 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | iron_mantlet | industrial | card row | 4000 | -1.7 pts [-4.2, 0.8] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | industrial | carbineer | neutral | 73.9% | 68.2% | 5.7 | - | neutral |
| shieldWall | industrial | trench_mortar | arcs | 56.1% | 56.1% | 0.0 | 5.7 | value ≤ 0 or cut ≥ 5 |
| shieldWall | industrial | riveter | Shatter | 38.8% | 38.8% | 0.0 | 5.7 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
