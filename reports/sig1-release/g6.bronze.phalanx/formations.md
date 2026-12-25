# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-25T08:23:13.978Z in 134.0 s by `tools/formations`.

**Checks:** 2 pass, 3 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["phalanx"] |
| ages | ["bronze"] |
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
| FAIL | phalanx: its value to phalangite (bronze, swap-out row vs belly_bowman) | +2 to +8 points | -0.4 pts [-2.3, 1.5] |  |
| info | phalanx: mean value over its 1 cards | reported, not gated | -0.4 points |  |
| info | phalanx (bronze): its value against war_chariot (neutral) | reported, not gated | 2.7 points (on 70.7%, off 68.0%) |  |
| FAIL | phalanx (bronze): amazon_rider (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.7 | value 4.3, cut -1.6 |  |
| FAIL | phalanx (bronze): hoplite (a shove) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.7 | value 2.6, cut 0.1 |  |
| PASS | phalanx (bronze): cretan_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.7 | value 0.0, cut 2.7 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | phalangite | bronze | swap-out (belly_bowman) | 4000 | -0.4 pts [-2.3, 1.5] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | bronze | war_chariot | neutral | 70.7% | 68.0% | 2.7 | - | neutral |
| phalanx | bronze | amazon_rider | a leaper | 32.2% | 27.9% | 4.3 | -1.6 | value ≤ 0 or cut ≥ 5 |
| phalanx | bronze | hoplite | a shove | 25.8% | 23.1% | 2.6 | 0.1 | value ≤ 0 or cut ≥ 5 |
| phalanx | bronze | cretan_archer | arcs | 0.0% | 0.0% | 0.0 | 2.7 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
