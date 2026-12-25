# Formations, links on and off (DESIGN A18.17.14 G6), signatures drop 2

Generated 2026-12-25T09:01:24.632Z in 178.9 s by `tools/formations`.

**Checks:** 3 pass, 3 fail, 0 skipped, 2 info.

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
| contentHash | f3b63269 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | firingLine: its value to carbineer (industrial, swap-out row vs bomb_bowler) | +2 to +8 points | -1.7 pts [-4.1, 0.8] |  |
| info | firingLine: mean value over its 1 cards | reported, not gated | -1.7 points |  |
| info | firingLine (industrial): its value against harpoon_gunner (neutral) | reported, not gated | 3.2 points (on 87.2%, off 84.0%) |  |
| PASS | firingLine (industrial): trench_mortar (artillery) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 0.0, cut 3.2 |  |
| PASS | firingLine (industrial): bomb_bowler (a lob) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 0.0, cut 3.2 |  |
| FAIL | firingLine (industrial): steam_golem (a charger in the open) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 3.7, cut -0.5 |  |
| FAIL | firingLine (industrial): alpine_climber (a leaper) breaks it | its value ≤ 0, or ≥ 5 points below the neutral 3.2 | value 6.6, cut -3.4 |  |

## Per-card rows, formation on minus off



| Formation | Card | Age | Row | Matches | Value [95% CI] | Forced row (×3) | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| firingLine | carbineer | industrial | swap-out (bomb_bowler) | 4000 | -1.7 pts [-4.1, 0.8] | - | +2 to +8 |



## Breakers (lane scenarios, formation on and off)



| Formation | Age | Opponent | As | On | Off | Value | Cut | Target |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| firingLine | industrial | harpoon_gunner | neutral | 87.2% | 84.0% | 3.2 | - | neutral |
| firingLine | industrial | trench_mortar | artillery | 0.0% | 0.0% | 0.0 | 3.2 | value ≤ 0 or cut ≥ 5 |
| firingLine | industrial | bomb_bowler | a lob | 70.8% | 70.8% | 0.0 | 3.2 | value ≤ 0 or cut ≥ 5 |
| firingLine | industrial | steam_golem | a charger in the open | 27.1% | 23.4% | 3.7 | -0.5 | value ≤ 0 or cut ≥ 5 |
| firingLine | industrial | alpine_climber | a leaper | 76.7% | 70.1% | 6.6 | -3.4 | value ≤ 0 or cut ≥ 5 |



Bots: src/ai. 4000 matches.
