# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-25T08:35:11.910Z in 193.9 s by `tools/formations`.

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
| contentHash | d20a3fe7 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | phalanx: its value to pikeman (medieval, swap-out row vs warhammer_sergeant) | +2 to +8 points | 4.4 pts [2.5, 6.4] |  |
| info | phalanx: mean value over its 1 cards | reported, not gated | 4.4 points |  |
| info | phalanx (medieval): its value against destrier_knight (neutral) | reported, not gated | 0.0 points (on 75.0%, off 75.0%) |  |
| PASS | phalanx (medieval): yeoman_archer (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | pikeman | medieval | swap-out (warhammer_sergeant) | 4000 | 4.4 pts [2.5, 6.4] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | medieval | destrier_knight | neutral | 75.0% | 75.0% | 0.0 | - | neutral |
| phalanx | medieval | yeoman_archer | arcs | 0.0% | 0.0% | 0.0 | 0.0 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
