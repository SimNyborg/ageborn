# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:39:17.392Z in 88.5 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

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
| contentHash | 8fd22de2 |
| todaySelf | true |
| cardFormat | w1.industrial |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| FAIL | Win-rate delta, carbineer (industrial common unit) | 95% CI within ±3 points | -3.1 pts [-5.0, -1.1] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| carbineer | industrial | unit | common | carbineer | 2000 | 47.0% | -3.1 [-5.0, -1.1] | 0.00 | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8853 | 2.03 | 90 | 0.93 | 29% |
| iron_horse | - | - | - | - | 20015 | 3.11 | 113 | 1.46 | 14% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| harpoon_gunner | industrial | 20735930 | 2621500 | 7.91 |
| gatling_gun | industrial | 1825622 | 248700 | 7.34 |
| riveter | industrial | 21211584 | 3781250 | 5.61 |
| steam_golem | industrial | 17194202 | 3072300 | 5.60 |
| carbineer | industrial | 5731805 | 1425975 | 4.02 |
| carbineer_today | industrial | 4714190 | 1341375 | 3.51 |
| mortar_pit | industrial | 313532 | 90825 | 3.45 |
| flare_spotter | industrial | 205045 | 109010 | 1.88 |



Bots: src/ai. 2000 matches, 174 ms per match on average.
