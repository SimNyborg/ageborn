# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-25T08:41:04.567Z in 236.2 s by `tools/formations`.

**Checks:** 4 pass, 2 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["square"] |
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
| FAIL | square: its value to fusilier (gunpowder, swap-out row vs voltigeurs) | +2 to +8 points | 0.5 pts [-0.3, 1.3] |  |
| info | square: mean value over its 1 cards | reported, not gated | 0.5 points |  |
| info | square (gunpowder): its value against corsair (neutral) | reported, not gated | 0.0 points (on 28.7%, off 28.7%) |  |
| PASS | square (gunpowder): bronze_cannon (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 |  |
| FAIL | square (gunpowder): grenadier (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 10.6, cut -10.6 |  |
| PASS | square (gunpowder): dragoon (splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value -1.0, cut 1.0 |  |
| PASS | square (gunpowder): voltigeurs (a shooter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| square | fusilier | gunpowder | swap-out (voltigeurs) | 4000 | 0.5 pts [-0.3, 1.3] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| square | gunpowder | corsair | neutral | 28.7% | 28.7% | 0.0 | - | neutral |
| square | gunpowder | bronze_cannon | artillery | 0.0% | 0.0% | 0.0 | 0.0 | value ≤ 0 or cut ≥ 5 |
| square | gunpowder | grenadier | a lob | 100.0% | 89.4% | 10.6 | -10.6 | value ≤ 0 or cut ≥ 5 |
| square | gunpowder | dragoon | splash | 4.5% | 5.4% | -1.0 | 1.0 | value ≤ 0 or cut ≥ 5 |
| square | gunpowder | voltigeurs | a shooter | 70.2% | 70.2% | 0.0 | 0.0 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
