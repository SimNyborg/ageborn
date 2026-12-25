# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-25T08:37:30.267Z in 212.7 s by `tools/formations`.

**Checks:** 4 pass, 2 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["firingLine"] |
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
| FAIL | firingLine: its value to fusilier (gunpowder, swap-out row vs voltigeurs) | +2 to +8 points | -1.1 pts [-3.4, 1.2] |  |
| info | firingLine: mean value over its 1 cards | reported, not gated | -1.1 points |  |
| info | firingLine (gunpowder): its value against voltigeurs (neutral) | reported, not gated | 4.8 points (on 70.2%, off 65.3%) |  |
| PASS | firingLine (gunpowder): bronze_cannon (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.8 | value 0.0, cut 4.8 |  |
| PASS | firingLine (gunpowder): grenadier (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.8 | value 0.0, cut 4.8 |  |
| PASS | firingLine (gunpowder): cuirassier (a charger in the open) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.8 | value 0.0, cut 4.8 |  |
| FAIL | firingLine (gunpowder): hussar (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 4.8 | value 4.1, cut 0.7 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| firingLine | fusilier | gunpowder | swap-out (voltigeurs) | 4000 | -1.1 pts [-3.4, 1.2] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| firingLine | gunpowder | voltigeurs | neutral | 70.2% | 65.3% | 4.8 | - | neutral |
| firingLine | gunpowder | bronze_cannon | artillery | 0.0% | 0.0% | 0.0 | 4.8 | value ≤ 0 or cut ≥ 5 |
| firingLine | gunpowder | grenadier | a lob | 100.0% | 100.0% | 0.0 | 4.8 | value ≤ 0 or cut ≥ 5 |
| firingLine | gunpowder | cuirassier | a charger in the open | 25.0% | 25.0% | 0.0 | 4.8 | value ≤ 0 or cut ≥ 5 |
| firingLine | gunpowder | hussar | a leaper | 53.9% | 49.8% | 4.1 | 0.7 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
