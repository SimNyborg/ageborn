# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-26T15:38:59.286Z in 193.3 s by `tools/formations`.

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
| contentHash | 30643b66 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | shieldWall: its value to iron_mantlet (industrial, card row) | +2 to +8 points | -2.5 pts [-5.0, 0.1] |  |
| info | shieldWall: mean value over its 1 cards | reported, not gated | -2.5 points |  |
| info | shieldWall (industrial): its value against carbineer (neutral) | reported, not gated | 3.8 points (on 67.8%, off 64.0%) |  |
| PASS | shieldWall (industrial): trench_mortar (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.8 | value 0.0, cut 3.8 |  |
| PASS | shieldWall (industrial): riveter (Shatter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.8 | value 0.0, cut 3.8 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | iron_mantlet | industrial | card row | 4000 | -2.5 pts [-5.0, 0.1] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | industrial | carbineer | neutral | 67.8% | 64.0% | 3.8 | - | neutral |
| shieldWall | industrial | trench_mortar | arcs | 42.9% | 42.9% | 0.0 | 3.8 | value ≤ 0 or cut ≥ 5 |
| shieldWall | industrial | riveter | Shatter | 40.2% | 40.2% | 0.0 | 3.8 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
