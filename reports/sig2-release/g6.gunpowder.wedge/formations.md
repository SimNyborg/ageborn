# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-26T08:49:05.147Z in 304.9 s by `tools/formations`.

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
| contentHash | 8fd22de2 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | wedge: its value to cuirassier (gunpowder, swap-out row vs dragoon), forced row (the card in threes) | +2 to +8 points | 0.8 pts [0.2, 1.4] |  |
| info | wedge: its value to cuirassier (gunpowder, swap-out row vs dragoon), the bots' row | reported, not gated | 0.4 pts [-0.2, 0.9] | reported: this formation is judged by its forced row (PLAN-2 8.1 item 10) |
| info | wedge: mean value over its 1 cards | reported, not gated | 0.4 points |  |
| info | wedge (gunpowder): its value against corsair (neutral) | reported, not gated | 15.4 points (on 56.8%, off 41.4%) |  |
| PASS | wedge (gunpowder): grenadier (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 15.4 | value 9.5, cut 5.9 |  |
| PASS | wedge (gunpowder): bagpiper (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 15.4 | value 0.0, cut 15.4 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | cuirassier | gunpowder | swap-out (dragoon) | 4000 | 0.4 pts [-0.2, 0.9] | 0.8 pts [0.2, 1.4] | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | gunpowder | corsair | neutral | 56.8% | 41.4% | 15.4 | - | neutral |
| wedge | gunpowder | grenadier | braced | 21.3% | 11.8% | 9.5 | 5.9 | value ≤ 0 or cut ≥ 5 |
| wedge | gunpowder | bagpiper | a slow | 78.1% | 78.1% | 0.0 | 15.4 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
