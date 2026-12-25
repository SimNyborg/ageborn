# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:31:20.400Z in 77.4 s by `tools/balance`.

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
| contentHash | 05253a87 |
| todaySelf | true |
| cardFormat | w1.industrial |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | Win-rate delta, carbineer (industrial common unit) | 95% CI within ±3 points | -0.3 pts [-2.3, 1.7] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| carbineer | industrial | unit | common | carbineer | 2000 | 49.7% | -0.3 [-2.3, 1.7] | 0.00 | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8538 | 2.05 | 89 | 0.92 | 29% |
| iron_horse | - | - | - | - | 19373 | 3.05 | 112 | 1.45 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2149495 | 261750 | 8.21 |
| harpoon_gunner | industrial | 19857465 | 2553200 | 7.78 |
| steam_golem | industrial | 19824364 | 3033150 | 6.54 |
| riveter | industrial | 21779113 | 3796000 | 5.74 |
| carbineer | industrial | 5565271 | 1403175 | 3.97 |
| carbineer_today | industrial | 4637050 | 1304925 | 3.55 |
| mortar_pit | industrial | 304963 | 86975 | 3.51 |
| flare_spotter | industrial | 228128 | 110110 | 2.07 |



Bots: src/ai. 2000 matches, 152 ms per match on average.
