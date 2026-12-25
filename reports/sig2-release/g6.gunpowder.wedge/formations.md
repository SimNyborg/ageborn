# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-25T08:31:12.056Z in 376.7 s by `tools/formations`.

**Checks:** 4 pass, 1 fail, 0 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["wedge"] |
| ages | ["gunpowder"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| breakerSeeds | 5 |
| forcedGroup | 3 |
| contentHash | f3b63269 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | wedge: its value to cuirassier (gunpowder, swap-out row vs dragoon), forced row (the card in threes) | +2 to +8 points | 0.5 pts [0.0, 1.0] |  |
| info | wedge: its value to cuirassier (gunpowder, swap-out row vs dragoon), the bots' row | reported, not gated | -0.6 pts [-1.1, -0.1] | reported: this formation is judged by its forced row (PLAN-2 8.1 item 10) |
| info | wedge: mean value over its 1 cards | reported, not gated | -0.6 points |  |
| info | wedge (gunpowder): its value against corsair (neutral) | reported, not gated | 15.6 points (on 51.5%, off 35.9%) |  |
| PASS | wedge (gunpowder): grenadier (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 15.6 | value 9.4, cut 6.2 |  |
| PASS | wedge (gunpowder): bagpiper (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 15.6 | value 0.0, cut 15.6 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | cuirassier | gunpowder | swap-out (dragoon) | 4000 | -0.6 pts [-1.1, -0.1] | 0.5 pts [0.0, 1.0] | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | gunpowder | corsair | neutral | 51.5% | 35.9% | 15.6 | - | neutral |
| wedge | gunpowder | grenadier | braced | 22.3% | 12.9% | 9.4 | 6.2 | value ≤ 0 or cut ≥ 5 |
| wedge | gunpowder | bagpiper | a slow | 78.1% | 78.1% | 0.0 | 15.6 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
