# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:39:22.439Z in 172.2 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["steam_tractor"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8fd22de2 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, steam_tractor (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 3.7 pts [1.6, 5.8]; live 1.7 pts [-0.3, 3.8]; drop − live 2.0 pts [-0.8, 4.7] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_tractor | industrial | unit | common | steam_golem | 2000 | 53.7% | 3.7 [1.6, 5.8] | 1.7 [-0.3, 3.8] | 2.0 [-0.8, 4.7] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8622 | 2.09 | 92 | 0.96 | 28% |
| iron_horse | - | - | - | - | 19762 | 3.17 | 114 | 1.48 | 14% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| harpoon_gunner | industrial | 19178880 | 2510000 | 7.64 |
| gatling_gun | industrial | 2017784 | 265350 | 7.60 |
| riveter | industrial | 22863380 | 3858800 | 5.92 |
| steam_golem | industrial | 7778385 | 1415400 | 5.50 |
| steam_tractor | industrial | 7583811 | 1455900 | 5.21 |
| carbineer | industrial | 10655472 | 2798025 | 3.81 |
| mortar_pit | industrial | 275069 | 86450 | 3.18 |
| flare_spotter | industrial | 199215 | 115390 | 1.73 |



Bots: src/ai. 4000 matches, 170 ms per match on average.
