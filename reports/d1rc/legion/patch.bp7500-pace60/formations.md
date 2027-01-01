# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2027-01-01T19:48:30.499Z in 231.0 s by `tools/formations`.

**Checks:** 3 pass, 2 fail, 0 skipped, 2 info.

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
| contentHash | d4973043+legion-g6-bp7500-pace60 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | testudo: its value to legion (bronze, card row) | +2 to +8 points | 0.0 pts [-0.3, 0.3] |  |
| info | testudo: mean value over its 1 cards | reported, not gated | 0.0 points |  |
| info | testudo (bronze): its value against javelineer (neutral) | reported, not gated | 4.1 points (on 76.0%, off 71.9%) |  |
| PASS | testudo (bronze): scorpion (siege bolts) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.1 | value 0.0, cut 4.1 |  |
| PASS | testudo (bronze): war_chariot (melee) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.1 | value 0.0, cut 4.1 |  |
| FAIL | testudo (bronze): tragic_chorus (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.1 | value 0.6, cut 3.5 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| testudo | legion | bronze | card row | 4000 | 0.0 pts [-0.3, 0.3] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| testudo | bronze | javelineer | neutral | 76.0% | 71.9% | 4.1 | - | neutral |
| testudo | bronze | scorpion | siege bolts | 84.5% | 84.5% | 0.0 | 4.1 | value ≤ 0 or cut ≥ 5 |
| testudo | bronze | war_chariot | melee | 64.7% | 64.7% | 0.0 | 4.1 | value ≤ 0 or cut ≥ 5 |
| testudo | bronze | tragic_chorus | a slow | 94.2% | 93.6% | 0.6 | 3.5 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
