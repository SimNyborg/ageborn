# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-26T09:03:04.851Z in 180.6 s by `tools/formations`.

**Checks:** 4 pass, 2 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| pairsPerCard | 1000 |
| matchesPerCard | 4000 |
| formations | ["firingLine"] |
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
| PASS | firingLine: its value to carbineer (industrial, swap-out row vs bomb_bowler) | +2 to +8 points | 3.0 pts [0.7, 5.3] |  |
| info | firingLine: mean value over its 1 cards | reported, not gated | 3.0 points |  |
| info | firingLine (industrial): its value against harpoon_gunner (neutral) | reported, not gated | 3.2 points (on 87.2%, off 84.0%) |  |
| PASS | firingLine (industrial): trench_mortar (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 0.0, cut 3.2 |  |
| PASS | firingLine (industrial): bomb_bowler (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 0.0, cut 3.2 |  |
| FAIL | firingLine (industrial): steam_golem (a charger in the open) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 1.0, cut 2.2 |  |
| FAIL | firingLine (industrial): alpine_climber (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 6.6, cut -3.4 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| firingLine | carbineer | industrial | swap-out (bomb_bowler) | 4000 | 3.0 pts [0.7, 5.3] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| firingLine | industrial | harpoon_gunner | neutral | 87.2% | 84.0% | 3.2 | - | neutral |
| firingLine | industrial | trench_mortar | artillery | 0.0% | 0.0% | 0.0 | 3.2 | value ≤ 0 or cut ≥ 5 |
| firingLine | industrial | bomb_bowler | a lob | 70.8% | 70.8% | 0.0 | 3.2 | value ≤ 0 or cut ≥ 5 |
| firingLine | industrial | steam_golem | a charger in the open | 17.6% | 16.5% | 1.0 | 2.2 | value ≤ 0 or cut ≥ 5 |
| firingLine | industrial | alpine_climber | a leaper | 76.7% | 70.1% | 6.6 | -3.4 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
