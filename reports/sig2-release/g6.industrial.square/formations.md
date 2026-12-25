# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-25T13:03:44.918Z in 184.8 s by `tools/formations`.

**Checks:** 2 pass, 4 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["square"] |
| ages | ["industrial"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| breakerSeeds | 5 |
| forcedGroup | 3 |
| contentHash | 05253a87 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | square: its value to carbineer (industrial, swap-out row vs bomb_bowler) | +2 to +8 points | 1.1 pts [0.1, 2.2] |  |
| info | square: mean value over its 1 cards | reported, not gated | 1.1 points |  |
| info | square (industrial): its value against riveter (neutral) | reported, not gated | 0.0 points (on 34.8%, off 34.8%) |  |
| FAIL | square (industrial): trench_mortar (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 16.3, cut -16.3 |  |
| PASS | square (industrial): bomb_bowler (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 0.0, cut 0.0 |  |
| FAIL | square (industrial): spark_scientist (splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 39.2, cut -39.2 |  |
| FAIL | square (industrial): harpoon_gunner (a shooter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 12.2, cut -12.2 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| square | carbineer | industrial | swap-out (bomb_bowler) | 4000 | 1.1 pts [0.1, 2.2] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| square | industrial | riveter | neutral | 34.8% | 34.8% | 0.0 | - | neutral |
| square | industrial | trench_mortar | artillery | 34.7% | 18.4% | 16.3 | -16.3 | value ≤ 0 or cut ≥ 5 |
| square | industrial | bomb_bowler | a lob | 70.8% | 70.8% | 0.0 | 0.0 | value ≤ 0 or cut ≥ 5 |
| square | industrial | spark_scientist | splash | 77.0% | 37.8% | 39.2 | -39.2 | value ≤ 0 or cut ≥ 5 |
| square | industrial | harpoon_gunner | a shooter | 83.5% | 71.3% | 12.2 | -12.2 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
