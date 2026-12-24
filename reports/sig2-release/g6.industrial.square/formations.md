# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-24T23:27:15.024Z in 148.2 s by `tools/formations`.

**Checks:** 5 pass, 1 fail, 0 skipped, 2 info.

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
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | square: its value to carbineer (industrial, swap-out row vs bomb_bowler) | +2 to +8 points | -0.1 pts [-0.8, 0.5] |  |
| info | square: mean value over its 1 cards | reported, not gated | -0.1 points |  |
| info | square (industrial): its value against riveter (neutral) | reported, not gated | -2.4 points (on 32.2%, off 34.6%) |  |
| PASS | square (industrial): trench_mortar (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -2.4 | value -26.2, cut 23.8 |  |
| PASS | square (industrial): bomb_bowler (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -2.4 | value -28.1, cut 25.7 |  |
| PASS | square (industrial): spark_scientist (splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -2.4 | value -43.4, cut 41.0 |  |
| PASS | square (industrial): harpoon_gunner (a shooter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -2.4 | value -44.1, cut 41.8 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| square | carbineer | industrial | swap-out (bomb_bowler) | 4000 | -0.1 pts [-0.8, 0.5] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| square | industrial | riveter | neutral | 32.2% | 34.6% | -2.4 | - | neutral |
| square | industrial | trench_mortar | artillery | 2.1% | 28.3% | -26.2 | 23.8 | value ≤ 0 or cut ≥ 5 |
| square | industrial | bomb_bowler | a lob | 39.1% | 67.2% | -28.1 | 25.7 | value ≤ 0 or cut ≥ 5 |
| square | industrial | spark_scientist | splash | 53.0% | 96.3% | -43.4 | 41.0 | value ≤ 0 or cut ≥ 5 |
| square | industrial | harpoon_gunner | a shooter | 39.4% | 83.6% | -44.1 | 41.8 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
