# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 1

Generated 2026-12-25T08:41:44.323Z in 196.2 s by `tools/formations`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["pack"] |
| ages | ["medieval"] |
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
| FAIL | pack: its value to kennel_master (medieval, card row) | +2 to +8 points | 1.0 pts [0.2, 1.9] |  |
| info | pack: mean value over its 1 cards | reported, not gated | 1.0 points |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| pack | kennel_master | medieval | card row | 4000 | 1.0 pts [0.2, 1.9] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |



Bots: src/ai. 4000 matches.
