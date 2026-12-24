# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T15:45:44.651Z in 205.9 s by `tools/formations`.

**Checks:** 1 pass, 3 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["wedge"] |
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
| FAIL | wedge: its value to destrier_knight (medieval, swap-out row vs greatsword_knight) | +2 to +8 points | -0.1 pts [-0.7, 0.4] |  |
| info | wedge: mean value over its 1 cards | reported, not gated | -0.1 points |  |
| info | wedge (medieval): its value against squire_pair (neutral) | reported, not gated | 2.2 points (on 20.0%, off 17.8%) |  |
| FAIL | wedge (medieval): pikeman (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.2 | value 5.3, cut -3.0 |  |
| FAIL | wedge (medieval): longbowman (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 2.2 | value 1.6, cut 0.6 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | destrier_knight | medieval | swap-out (greatsword_knight) | 4000 | -0.1 pts [-0.7, 0.4] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | medieval | squire_pair | neutral | 20.0% | 17.8% | 2.2 | - | neutral |
| wedge | medieval | pikeman | braced | 18.8% | 13.5% | 5.3 | -3.0 | value ≤ 0 or cut ≥ 5 |
| wedge | medieval | longbowman | a slow | 81.7% | 80.2% | 1.6 | 0.6 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
