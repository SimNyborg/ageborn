# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-26T09:06:06.935Z in 172.5 s by `tools/formations`.

**Checks:** 1 pass, 5 fail, 0 skipped, 2 info.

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
| contentHash | 8fd22de2 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | square: its value to carbineer (industrial, swap-out row vs bomb_bowler) | +2 to +8 points | 1.6 pts [0.6, 2.5] |  |
| info | square: mean value over its 1 cards | reported, not gated | 1.6 points |  |
| info | square (industrial): its value against riveter (neutral) | reported, not gated | -0.2 points (on 34.7%, off 34.8%) |  |
| FAIL | square (industrial): trench_mortar (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -0.2 | value 13.6, cut -13.7 |  |
| FAIL | square (industrial): bomb_bowler (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -0.2 | value 17.5, cut -17.7 |  |
| FAIL | square (industrial): spark_scientist (splash) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -0.2 | value 34.4, cut -34.5 |  |
| FAIL | square (industrial): harpoon_gunner (a shooter) breaks it | its value ≤ 0, or ≥ 5 points below the neutral -0.2 | value 17.4, cut -17.5 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| square | carbineer | industrial | swap-out (bomb_bowler) | 4000 | 1.6 pts [0.6, 2.5] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| square | industrial | riveter | neutral | 34.7% | 34.8% | -0.2 | - | neutral |
| square | industrial | trench_mortar | artillery | 23.8% | 10.3% | 13.6 | -13.7 | value ≤ 0 or cut ≥ 5 |
| square | industrial | bomb_bowler | a lob | 65.7% | 48.2% | 17.5 | -17.7 | value ≤ 0 or cut ≥ 5 |
| square | industrial | spark_scientist | splash | 83.0% | 48.6% | 34.4 | -34.5 | value ≤ 0 or cut ≥ 5 |
| square | industrial | harpoon_gunner | a shooter | 83.5% | 66.1% | 17.4 | -17.5 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
