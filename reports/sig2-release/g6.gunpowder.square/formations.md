# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-26T08:57:02.701Z in 163.7 s by `tools/formations`.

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
| contentHash | 8fd22de2 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | square: its value to fusilier (gunpowder, swap-out row vs voltigeurs) | +2 to +8 points | 0.6 pts [-0.2, 1.4] |  |
| info | square: mean value over its 1 cards | reported, not gated | 0.6 points |  |
| info | square (gunpowder): its value against corsair (neutral) | reported, not gated | 0.0 points (on 25.5%, off 25.5%) |  |
| PASS | square (gunpowder): bronze_cannon (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 |  |
| FAIL | square (gunpowder): grenadier (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 12.7, cut -12.7 |  |
| PASS | square (gunpowder): dragoon (splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value -1.0, cut 1.0 |  |
| PASS | square (gunpowder): voltigeurs (a shooter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| square | fusilier | gunpowder | swap-out (voltigeurs) | 4000 | 0.6 pts [-0.2, 1.4] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| square | gunpowder | corsair | neutral | 25.5% | 25.5% | 0.0 | - | neutral |
| square | gunpowder | bronze_cannon | artillery | 0.0% | 0.0% | 0.0 | 0.0 | value ≤ 0 or cut ≥ 5 |
| square | gunpowder | grenadier | a lob | 97.9% | 85.2% | 12.7 | -12.7 | value ≤ 0 or cut ≥ 5 |
| square | gunpowder | dragoon | splash | 4.5% | 5.4% | -1.0 | 1.0 | value ≤ 0 or cut ≥ 5 |
| square | gunpowder | voltigeurs | a shooter | 75.0% | 75.0% | 0.0 | 0.0 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
