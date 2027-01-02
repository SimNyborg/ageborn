# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2027-01-01T19:40:09.814Z in 247.4 s by `tools/formations`.

**Checks:** 4 pass, 1 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["testudo"] |
| ages | ["bronze"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| breakerSeeds | 5 |
| forcedGroup | 3 |
| contentHash | d4973043+legion-g6-bp7500 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | testudo: its value to legion (bronze, card row) | +2 to +8 points | 0.1 pts [-0.2, 0.3] |  |
| info | testudo: mean value over its 1 cards | reported, not gated | 0.1 points |  |
| info | testudo (bronze): its value against javelineer (neutral) | reported, not gated | 6.9 points (on 78.8%, off 71.9%) |  |
| PASS | testudo (bronze): scorpion (siege bolts) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 6.9 | value 0.0, cut 6.9 |  |
| PASS | testudo (bronze): war_chariot (melee) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 6.9 | value 0.0, cut 6.9 |  |
| PASS | testudo (bronze): tragic_chorus (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 6.9 | value 0.0, cut 6.9 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| testudo | legion | bronze | card row | 4000 | 0.1 pts [-0.2, 0.3] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| testudo | bronze | javelineer | neutral | 78.8% | 71.9% | 6.9 | - | neutral |
| testudo | bronze | scorpion | siege bolts | 84.5% | 84.5% | 0.0 | 6.9 | value ≤ 0 or cut ≥ 5 |
| testudo | bronze | war_chariot | melee | 64.7% | 64.7% | 0.0 | 6.9 | value ≤ 0 or cut ≥ 5 |
| testudo | bronze | tragic_chorus | a slow | 93.6% | 93.6% | 0.0 | 6.9 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
