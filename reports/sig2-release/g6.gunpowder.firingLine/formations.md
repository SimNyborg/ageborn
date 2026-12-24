# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-24T23:26:30.519Z in 196.3 s by `tools/formations`.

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
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | firingLine: its value to fusilier (gunpowder, swap-out row vs voltigeurs) | +2 to +8 points | 1.9 pts [-0.3, 4.1] |  |
| info | firingLine: mean value over its 1 cards | reported, not gated | 1.9 points |  |
| info | firingLine (gunpowder): its value against voltigeurs (neutral) | reported, not gated | 3.3 points (on 70.2%, off 66.8%) |  |
| PASS | firingLine (gunpowder): bronze_cannon (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 0.0, cut 3.3 |  |
| PASS | firingLine (gunpowder): grenadier (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 0.0, cut 3.3 |  |
| PASS | firingLine (gunpowder): cuirassier (a charger in the open) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 0.0, cut 3.3 |  |
| FAIL | firingLine (gunpowder): hussar (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.3 | value 3.8, cut -0.5 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| firingLine | fusilier | gunpowder | swap-out (voltigeurs) | 4000 | 1.9 pts [-0.3, 4.1] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| firingLine | gunpowder | voltigeurs | neutral | 70.2% | 66.8% | 3.3 | - | neutral |
| firingLine | gunpowder | bronze_cannon | artillery | 0.0% | 0.0% | 0.0 | 3.3 | value ≤ 0 or cut ≥ 5 |
| firingLine | gunpowder | grenadier | a lob | 100.0% | 100.0% | 0.0 | 3.3 | value ≤ 0 or cut ≥ 5 |
| firingLine | gunpowder | cuirassier | a charger in the open | 25.0% | 25.0% | 0.0 | 3.3 | value ≤ 0 or cut ≥ 5 |
| firingLine | gunpowder | hussar | a leaper | 28.5% | 24.8% | 3.8 | -0.5 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
