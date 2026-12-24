# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T09:38:52.834Z in 244.0 s by `tools/formations`.

**Checks:** 3 pass, 0 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["phalanx"] |
| ages | ["medieval"] |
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
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | phalanx: its value to pikeman (medieval, swap-out row vs warhammer_sergeant) | +2 to +8 points | 3.6 pts [1.7, 5.5] |  |
| info | phalanx: mean value over its 1 cards | reported, not gated | 3.6 points |  |
| info | phalanx (medieval): its value against destrier_knight (neutral) | reported, not gated | 0.0 points (on 75.0%, off 75.0%) |  |
| PASS | phalanx (medieval): yeoman_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | pikeman | medieval | swap-out (warhammer_sergeant) | 4000 | 3.6 pts [1.7, 5.5] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | medieval | destrier_knight | neutral | 75.0% | 75.0% | 0.0 | - | neutral |
| phalanx | medieval | yeoman_archer | arcs | 0.0% | 0.0% | 0.0 | 0.0 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
