# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-24T23:29:48.530Z in 214.4 s by `tools/formations`.

**Checks:** 5 pass, 1 fail, 0 skipped, 2 info.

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
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | square: its value to fusilier (gunpowder, swap-out row vs voltigeurs) | +2 to +8 points | -0.2 pts [-0.8, 0.4] |  |
| info | square: mean value over its 1 cards | reported, not gated | -0.2 points |  |
| info | square (gunpowder): its value against corsair (neutral) | reported, not gated | -3.9 points (on 21.6%, off 25.5%) |  |
| PASS | square (gunpowder): bronze_cannon (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -3.9 | value 0.0, cut -3.9 |  |
| PASS | square (gunpowder): grenadier (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -3.9 | value 0.0, cut -3.9 |  |
| PASS | square (gunpowder): dragoon (splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -3.9 | value -0.9, cut -3.0 |  |
| PASS | square (gunpowder): voltigeurs (a shooter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -3.9 | value 0.0, cut -3.9 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| square | fusilier | gunpowder | swap-out (voltigeurs) | 4000 | -0.2 pts [-0.8, 0.4] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| square | gunpowder | corsair | neutral | 21.6% | 25.5% | -3.9 | - | neutral |
| square | gunpowder | bronze_cannon | artillery | 0.0% | 0.0% | 0.0 | -3.9 | value ≤ 0 or cut ≥ 5 |
| square | gunpowder | grenadier | a lob | 89.4% | 89.4% | 0.0 | -3.9 | value ≤ 0 or cut ≥ 5 |
| square | gunpowder | dragoon | splash | 3.5% | 4.3% | -0.9 | -3.0 | value ≤ 0 or cut ≥ 5 |
| square | gunpowder | voltigeurs | a shooter | 70.2% | 70.2% | 0.0 | -3.9 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
