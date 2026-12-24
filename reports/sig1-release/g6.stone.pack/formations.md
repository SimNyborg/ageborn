# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T09:04:18.327Z in 1161.5 s by `tools/formations`.

**Checks:** 3 pass, 4 fail, 0 skipped, 4 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["pack"] |
| ages | ["stone"] |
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
| PASS | Matches that crashed | 0 | 0 of 12000 |  |
| PASS | Matches that crashed | 0 | 0 of 8000 |  |
| FAIL | pack: its value to sabertooth (stone, card row), forced row (the card in threes) | +2 to +8 points | -0.1 pts [-0.1, 0.0] |  |
| info | pack: its value to sabertooth (stone, card row), the bots' row | reported, not gated | 0.0 pts [0.0, 0.0] | not exercised: on and off identical in every seed |
| FAIL | pack: its value to hunting_wolves (stone, card row) | +2 to +8 points | 0.0 pts [-2.6, 2.7] |  |
| FAIL | pack: its value to beast_caller (stone, card row), forced row (the card in threes) | +2 to +8 points | 0.2 pts [-0.1, 0.5] |  |
| info | pack: its value to beast_caller (stone, card row), the bots' row | reported, not gated | 0.0 pts [0.0, 0.0] | not exercised: on and off identical in every seed |
| info | pack: mean value over its 3 cards | reported, not gated | 0.0 points |  |
| info | pack (stone): its value against bonker (neutral) | reported, not gated | 4.4 points (on 70.6%, off 66.2%) |  |
| PASS | pack (stone): pebbler (ricochet or splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.4 | value 0.0, cut 4.4 |  |
| FAIL | pack (stone): cave_bear (a daze) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.4 | value 2.1, cut 2.3 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| pack | sabertooth | stone | card row | 4000 | 0.0 pts [0.0, 0.0] (not exercised) | -0.1 pts [-0.1, 0.0] | +2 to +8 |
| pack | hunting_wolves | stone | card row | 4000 | 0.0 pts [-2.6, 2.7] | - | +2 to +8 |
| pack | beast_caller | stone | card row | 4000 | 0.0 pts [0.0, 0.0] (not exercised) | 0.2 pts [-0.1, 0.5] | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pack | stone | bonker | neutral | 70.6% | 66.2% | 4.4 | - | neutral |
| pack | stone | pebbler | ricochet or splash | 89.6% | 89.6% | 0.0 | 4.4 | value ≤ 0 or cut ≥ 5 |
| pack | stone | cave_bear | a daze | 17.9% | 15.8% | 2.1 | 2.3 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 12000 matches.
