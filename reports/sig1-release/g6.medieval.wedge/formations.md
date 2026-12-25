# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-25T08:38:27.126Z in 196.0 s by `tools/formations`.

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
| contentHash | d20a3fe7 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | wedge: its value to destrier_knight (medieval, swap-out row vs greatsword_knight) | +2 to +8 points | -0.1 pts [-0.6, 0.4] |  |
| info | wedge: mean value over its 1 cards | reported, not gated | -0.1 points |  |
| info | wedge (medieval): its value against squire_pair (neutral) | reported, not gated | 3.4 points (on 21.1%, off 17.7%) |  |
| FAIL | wedge (medieval): pikeman (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.4 | value 5.3, cut -1.8 |  |
| FAIL | wedge (medieval): longbowman (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.4 | value 0.8, cut 2.6 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | destrier_knight | medieval | swap-out (greatsword_knight) | 4000 | -0.1 pts [-0.6, 0.4] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | medieval | squire_pair | neutral | 21.1% | 17.7% | 3.4 | - | neutral |
| wedge | medieval | pikeman | braced | 17.4% | 12.1% | 5.3 | -1.8 | value ≤ 0 or cut ≥ 5 |
| wedge | medieval | longbowman | a slow | 85.3% | 84.4% | 0.8 | 2.6 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
