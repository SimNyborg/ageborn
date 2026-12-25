# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-25T08:32:14.585Z in 176.0 s by `tools/formations`.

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
| contentHash | d20a3fe7 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | shieldWall: its value to footman (medieval, swap-out row vs squire_pair) | +2 to +8 points | 1.9 pts [-0.1, 4.0] |  |
| info | shieldWall: mean value over its 1 cards | reported, not gated | 1.9 points |  |
| info | shieldWall (medieval): its value against longbowman (neutral) | reported, not gated | 2.9 points (on 79.7%, off 76.8%) |  |
| PASS | shieldWall (medieval): yeoman_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.9 | value 0.0, cut 2.9 |  |
| PASS | shieldWall (medieval): flailman (Shatter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.9 | value 0.0, cut 2.9 |  |
| PASS | shieldWall (medieval): alchemist (call-in) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.9 | value 0.0, cut 2.9 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | footman | medieval | swap-out (squire_pair) | 4000 | 1.9 pts [-0.1, 4.0] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shieldWall | medieval | longbowman | neutral | 79.7% | 76.8% | 2.9 | - | neutral |
| shieldWall | medieval | yeoman_archer | arcs | 1.2% | 1.2% | 0.0 | 2.9 | value ≤ 0 or cut ≥ 5 |
| shieldWall | medieval | flailman | Shatter | 35.8% | 35.8% | 0.0 | 2.9 | value ≤ 0 or cut ≥ 5 |
| shieldWall | medieval | alchemist | call-in | 70.9% | 70.9% | 0.0 | 2.9 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
