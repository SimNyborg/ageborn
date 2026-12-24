# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T15:39:37.751Z in 178.1 s by `tools/formations`.

**Checks:** 4 pass, 1 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["shieldWall"] |
| ages | ["medieval"] |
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
| FAIL | shieldWall: its value to footman (medieval, swap-out row vs squire_pair) | +2 to +8 points | 1.8 pts [-0.0, 3.7] |  |
| info | shieldWall: mean value over its 1 cards | reported, not gated | 1.8 points |  |
| info | shieldWall (medieval): its value against longbowman (neutral) | reported, not gated | 4.7 points (on 82.0%, off 77.3%) |  |
| PASS | shieldWall (medieval): yeoman_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.7 | value 0.0, cut 4.7 |  |
| PASS | shieldWall (medieval): flailman (Shatter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.7 | value 0.0, cut 4.7 |  |
| PASS | shieldWall (medieval): alchemist (call-in) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.7 | value 0.0, cut 4.7 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | footman | medieval | swap-out (squire_pair) | 4000 | 1.8 pts [-0.0, 3.7] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | medieval | longbowman | neutral | 82.0% | 77.3% | 4.7 | - | neutral |
| shieldWall | medieval | yeoman_archer | arcs | 0.0% | 0.0% | 0.0 | 4.7 | value ≤ 0 or cut ≥ 5 |
| shieldWall | medieval | flailman | Shatter | 35.4% | 35.4% | 0.0 | 4.7 | value ≤ 0 or cut ≥ 5 |
| shieldWall | medieval | alchemist | call-in | 78.0% | 78.0% | 0.0 | 4.7 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
