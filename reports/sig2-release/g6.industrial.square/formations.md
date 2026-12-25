# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-25T09:04:24.913Z in 197.7 s by `tools/formations`.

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
| contentHash | f3b63269 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | square: its value to carbineer (industrial, swap-out row vs bomb_bowler) | +2 to +8 points | 1.4 pts [0.4, 2.4] |  |
| info | square: mean value over its 1 cards | reported, not gated | 1.4 points |  |
| info | square (industrial): its value against riveter (neutral) | reported, not gated | 0.0 points (on 34.8%, off 34.8%) |  |
| FAIL | square (industrial): trench_mortar (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 4.4, cut -4.4 |  |
| FAIL | square (industrial): bomb_bowler (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 2.9, cut -2.9 |  |
| PASS | square (industrial): spark_scientist (splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value -3.6, cut 3.6 |  |
| FAIL | square (industrial): harpoon_gunner (a shooter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 0.0 | value 3.6, cut -3.6 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| square | carbineer | industrial | swap-out (bomb_bowler) | 4000 | 1.4 pts [0.4, 2.4] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| square | industrial | riveter | neutral | 34.8% | 34.8% | 0.0 | - | neutral |
| square | industrial | trench_mortar | artillery | 27.9% | 23.5% | 4.4 | -4.4 | value ≤ 0 or cut ≥ 5 |
| square | industrial | bomb_bowler | a lob | 70.8% | 67.9% | 2.9 | -2.9 | value ≤ 0 or cut ≥ 5 |
| square | industrial | spark_scientist | splash | 92.7% | 96.3% | -3.6 | 3.6 | value ≤ 0 or cut ≥ 5 |
| square | industrial | harpoon_gunner | a shooter | 87.2% | 83.6% | 3.6 | -3.6 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
