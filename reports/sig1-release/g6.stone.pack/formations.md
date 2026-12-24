# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T15:18:36.215Z in 791.9 s by `tools/formations`.

**Checks:** 5 pass, 2 fail, 0 skipped, 4 info.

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
| contentHash | 8222bb3c |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 12000 |  |
| PASS | Matches that crashed | 0 | 0 of 8000 |  |
| FAIL | pack: its value to sabertooth (stone, card row), forced row (the card in threes) | +2 to +8 points | -0.1 pts [-0.1, 0.0] |  |
| info | pack: its value to sabertooth (stone, card row), the bots' row | reported, not gated | 0.0 pts [0.0, 0.0] | not exercised: on and off identical in every seed |
| PASS | pack: its value to hunting_wolves (stone, card row) | +2 to +8 points | 3.0 pts [0.3, 5.7] |  |
| FAIL | pack: its value to beast_caller (stone, card row), forced row (the card in threes) | +2 to +8 points | 0.2 pts [-0.1, 0.5] |  |
| info | pack: its value to beast_caller (stone, card row), the bots' row | reported, not gated | 0.0 pts [0.0, 0.0] | not exercised: on and off identical in every seed |
| info | pack: mean value over its 3 cards | reported, not gated | 1.0 points |  |
| info | pack (stone): its value against bonker (neutral) | reported, not gated | 8.5 points (on 75.0%, off 66.5%) |  |
| PASS | pack (stone): pebbler (ricochet or splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 8.5 | value 0.0, cut 8.5 |  |
| PASS | pack (stone): cave_bear (a daze) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 8.5 | value 2.3, cut 6.3 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| pack | sabertooth | stone | card row | 4000 | 0.0 pts [0.0, 0.0] (not exercised) | -0.1 pts [-0.1, 0.0] | +2 to +8 |
| pack | hunting_wolves | stone | card row | 4000 | 3.0 pts [0.3, 5.7] | - | +2 to +8 |
| pack | beast_caller | stone | card row | 4000 | 0.0 pts [0.0, 0.0] (not exercised) | 0.2 pts [-0.1, 0.5] | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pack | stone | bonker | neutral | 75.0% | 66.5% | 8.5 | - | neutral |
| pack | stone | pebbler | ricochet or splash | 89.9% | 89.9% | 0.0 | 8.5 | value ≤ 0 or cut ≥ 5 |
| pack | stone | cave_bear | a daze | 19.5% | 17.3% | 2.3 | 6.3 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 12000 matches.
