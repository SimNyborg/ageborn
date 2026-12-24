# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T15:34:21.742Z in 148.5 s by `tools/formations`.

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
| contentHash | 8222bb3c |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | phalanx: its value to phalangite (bronze, swap-out row vs belly_bowman) | +2 to +8 points | -0.1 pts [-2.0, 1.9] |  |
| info | phalanx: mean value over its 1 cards | reported, not gated | -0.1 points |  |
| info | phalanx (bronze): its value against war_chariot (neutral) | reported, not gated | 0.0 points (on 69.6%, off 69.6%) |  |
| FAIL | phalanx (bronze): amazon_rider (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 1.4, cut -1.4 |  |
| FAIL | phalanx (bronze): hoplite (a shove) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 1.0, cut -1.0 |  |
| PASS | phalanx (bronze): cretan_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | phalangite | bronze | swap-out (belly_bowman) | 4000 | -0.1 pts [-2.0, 1.9] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | bronze | war_chariot | neutral | 69.6% | 69.6% | 0.0 | - | neutral |
| phalanx | bronze | amazon_rider | a leaper | 32.0% | 30.6% | 1.4 | -1.4 | value ≤ 0 or cut ≥ 5 |
| phalanx | bronze | hoplite | a shove | 26.0% | 25.0% | 1.0 | -1.0 | value ≤ 0 or cut ≥ 5 |
| phalanx | bronze | cretan_archer | arcs | 0.0% | 0.0% | 0.0 | 0.0 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
