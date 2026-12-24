# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T15:12:48.904Z in 166.1 s by `tools/formations`.

**Checks:** 2 pass, 3 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["phalanx"] |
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
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | phalanx: its value to spear_hunter (stone, swap-out row vs boulder_hurler) | +2 to +8 points | 0.2 pts [-1.5, 2.0] |  |
| info | phalanx: mean value over its 1 cards | reported, not gated | 0.2 points |  |
| info | phalanx (stone): its value against tuskback (neutral) | reported, not gated | 2.8 points (on 72.2%, off 69.5%) |  |
| FAIL | phalanx (stone): sabertooth (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.8 | value 7.0, cut -4.3 |  |
| FAIL | phalanx (stone): bonker (a shove) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.8 | value 0.5, cut 2.3 |  |
| PASS | phalanx (stone): atlatl_thrower (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.8 | value 0.0, cut 2.8 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | spear_hunter | stone | swap-out (boulder_hurler) | 4000 | 0.2 pts [-1.5, 2.0] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | stone | tuskback | neutral | 72.2% | 69.5% | 2.8 | - | neutral |
| phalanx | stone | sabertooth | a leaper | 38.5% | 31.4% | 7.0 | -4.3 | value ≤ 0 or cut ≥ 5 |
| phalanx | stone | bonker | a shove | 25.0% | 24.5% | 0.5 | 2.3 | value ≤ 0 or cut ≥ 5 |
| phalanx | stone | atlatl_thrower | arcs | 0.0% | 0.0% | 0.0 | 2.8 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
