# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-24T23:23:13.827Z in 195.3 s by `tools/formations`.

**Checks:** 2 pass, 2 fail, 0 skipped, 2 info.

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
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | wedge: its value to cuirassier (gunpowder, swap-out row vs dragoon) | +2 to +8 points | 0.1 pts [-0.4, 0.5] |  |
| info | wedge: mean value over its 1 cards | reported, not gated | 0.1 points |  |
| info | wedge (gunpowder): its value against corsair (neutral) | reported, not gated | 0.0 points (on 33.9%, off 33.9%) |  |
| FAIL | wedge (gunpowder): grenadier (braced) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 4.2, cut -4.2 |  |
| PASS | wedge (gunpowder): bagpiper (a slow) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | cuirassier | gunpowder | swap-out (dragoon) | 4000 | 0.1 pts [-0.4, 0.5] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wedge | gunpowder | corsair | neutral | 33.9% | 33.9% | 0.0 | - | neutral |
| wedge | gunpowder | grenadier | braced | 20.0% | 15.8% | 4.2 | -4.2 | value ≤ 0 or cut ≥ 5 |
| wedge | gunpowder | bagpiper | a slow | 78.1% | 78.1% | 0.0 | 0.0 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
