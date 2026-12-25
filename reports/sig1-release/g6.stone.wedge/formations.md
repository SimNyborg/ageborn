# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-25T08:07:52.116Z in 136.0 s by `tools/formations`.

**Checks:** 1 pass, 3 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["wedge"] |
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
| FAIL | wedge: its value to tuskback (stone, swap-out row vs woolly_rhino) | +2 to +8 points | 0.4 pts [-0.1, 1.0] |  |
| info | wedge: mean value over its 1 cards | reported, not gated | 0.4 points |  |
| info | wedge (stone): its value against bonker (neutral) | reported, not gated | 4.3 points (on 70.3%, off 66.0%) |  |
| FAIL | wedge (stone): spear_hunter (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.3 | value 5.7, cut -1.4 |  |
| FAIL | wedge (stone): bolas_thrower (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.3 | value 0.3, cut 4.0 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | tuskback | stone | swap-out (woolly_rhino) | 4000 | 0.4 pts [-0.1, 1.0] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | stone | bonker | neutral | 70.3% | 66.0% | 4.3 | - | neutral |
| wedge | stone | spear_hunter | braced | 18.8% | 13.1% | 5.7 | -1.4 | value ≤ 0 or cut ≥ 5 |
| wedge | stone | bolas_thrower | a slow | 91.5% | 91.2% | 0.3 | 4.0 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
