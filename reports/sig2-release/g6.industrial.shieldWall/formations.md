# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-26T08:48:02.954Z in 187.5 s by `tools/formations`.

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
| contentHash | 8fd22de2 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | shieldWall: its value to iron_mantlet (industrial, card row) | +2 to +8 points | 1.4 pts [-1.1, 3.9] |  |
| info | shieldWall: mean value over its 1 cards | reported, not gated | 1.4 points |  |
| info | shieldWall (industrial): its value against carbineer (neutral) | reported, not gated | 5.1 points (on 66.4%, off 61.3%) |  |
| PASS | shieldWall (industrial): trench_mortar (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 5.1 | value 0.0, cut 5.1 |  |
| PASS | shieldWall (industrial): riveter (Shatter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 5.1 | value 0.0, cut 5.1 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | iron_mantlet | industrial | card row | 4000 | 1.4 pts [-1.1, 3.9] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | industrial | carbineer | neutral | 66.4% | 61.3% | 5.1 | - | neutral |
| shieldWall | industrial | trench_mortar | arcs | 42.0% | 42.0% | 0.0 | 5.1 | value ≤ 0 or cut ≥ 5 |
| shieldWall | industrial | riveter | Shatter | 40.2% | 40.2% | 0.0 | 5.1 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
