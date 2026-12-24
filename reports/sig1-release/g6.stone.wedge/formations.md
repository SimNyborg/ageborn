# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-24T08:59:40.375Z in 276.4 s by `tools/formations`.

**Checks:** 3 pass, 1 fail, 0 skipped, 2 info.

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
| contentHash | 01fd449e |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | wedge: its value to tuskback (stone, swap-out row vs woolly_rhino) | +2 to +8 points | 0.5 pts [-0.0, 1.0] |  |
| info | wedge: mean value over its 1 cards | reported, not gated | 0.5 points |  |
| info | wedge (stone): its value against bonker (neutral) | reported, not gated | 14.9 points (on 67.4%, off 52.5%) |  |
| PASS | wedge (stone): spear_hunter (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 14.9 | value 5.7, cut 9.2 |  |
| PASS | wedge (stone): bolas_thrower (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 14.9 | value 0.0, cut 14.9 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | tuskback | stone | swap-out (woolly_rhino) | 4000 | 0.5 pts [-0.0, 1.0] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | stone | bonker | neutral | 67.4% | 52.5% | 14.9 | - | neutral |
| wedge | stone | spear_hunter | braced | 17.6% | 11.9% | 5.7 | 9.2 | value ≤ 0 or cut ≥ 5 |
| wedge | stone | bolas_thrower | a slow | 90.2% | 90.2% | 0.0 | 14.9 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
