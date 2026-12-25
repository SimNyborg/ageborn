# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:58:00.576Z in 202.6 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["steam_driller"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | f3b63269 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, steam_driller (industrial rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.8 pts [-2.8, 1.3]; live -1.1 pts [-3.1, 0.9]; drop − live 0.4 pts [-2.5, 3.2] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_driller | industrial | unit | rare | harpoon_gunner | 2000 | 49.3% | -0.8 [-2.8, 1.3] | -1.1 [-3.1, 0.9] | 0.4 [-2.5, 3.2] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8086 | 2.13 | 91 | 0.94 | 28% |
| iron_horse | - | - | - | - | 18746 | 3.17 | 113 | 1.46 | 14% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2609624 | 289650 | 9.01 |
| steam_golem | industrial | 23027085 | 2917500 | 7.89 |
| harpoon_gunner | industrial | 9456177 | 1215300 | 7.78 |
| steam_driller | industrial | 8011933 | 1096000 | 7.31 |
| riveter | industrial | 23193873 | 3949700 | 5.87 |
| carbineer | industrial | 11121103 | 2640750 | 4.21 |
| mortar_pit | industrial | 244449 | 81025 | 3.02 |
| flare_spotter | industrial | 256699 | 121550 | 2.11 |



Bots: src/ai. 4000 matches, 201 ms per match on average.
