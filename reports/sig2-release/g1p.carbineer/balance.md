# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:15:15.451Z in 104.1 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["carbineer"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | f3b63269 |
| todaySelf | true |
| cardFormat | w1.industrial |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | Win-rate delta, carbineer (industrial common unit) | 95% CI within ±3 points | -0.7 pts [-2.7, 1.3] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| carbineer | industrial | unit | common | carbineer | 2000 | 49.3% | -0.7 [-2.7, 1.3] | 0.00 | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8280 | 2.09 | 91 | 0.94 | 27% |
| iron_horse | - | - | - | - | 18820 | 3.07 | 113 | 1.47 | 14% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2348186 | 281550 | 8.34 |
| harpoon_gunner | industrial | 18766969 | 2439300 | 7.69 |
| steam_golem | industrial | 21698823 | 2962050 | 7.33 |
| riveter | industrial | 22177903 | 3799600 | 5.84 |
| carbineer | industrial | 5543445 | 1372950 | 4.04 |
| carbineer_today | industrial | 4574752 | 1286250 | 3.56 |
| mortar_pit | industrial | 273331 | 89950 | 3.04 |
| flare_spotter | industrial | 234477 | 122980 | 1.91 |



Bots: src/ai. 2000 matches, 205 ms per match on average.
