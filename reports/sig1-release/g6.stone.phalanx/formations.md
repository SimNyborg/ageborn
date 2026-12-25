# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-25T08:05:40.641Z in 130.3 s by `tools/formations`.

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
| contentHash | d20a3fe7 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | phalanx: its value to spear_hunter (stone, swap-out row vs boulder_hurler) | +2 to +8 points | 0.7 pts [-1.1, 2.5] |  |
| info | phalanx: mean value over its 1 cards | reported, not gated | 0.7 points |  |
| info | phalanx (stone): its value against tuskback (neutral) | reported, not gated | 3.3 points (on 70.0%, off 66.7%) |  |
| FAIL | phalanx (stone): sabertooth (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 5.1, cut -1.8 |  |
| FAIL | phalanx (stone): bonker (a shove) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 2.0, cut 1.3 |  |
| PASS | phalanx (stone): atlatl_thrower (arcs) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 0.0, cut 3.3 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | spear_hunter | stone | swap-out (boulder_hurler) | 4000 | 0.7 pts [-1.1, 2.5] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| phalanx | stone | tuskback | neutral | 70.0% | 66.7% | 3.3 | - | neutral |
| phalanx | stone | sabertooth | a leaper | 34.5% | 29.4% | 5.1 | -1.8 | value ≤ 0 or cut ≥ 5 |
| phalanx | stone | bonker | a shove | 26.7% | 24.8% | 2.0 | 1.3 | value ≤ 0 or cut ≥ 5 |
| phalanx | stone | atlatl_thrower | arcs | 0.0% | 0.0% | 0.0 | 3.3 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
