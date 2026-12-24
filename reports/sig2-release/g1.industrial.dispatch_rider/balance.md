# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T22:56:45.581Z in 170.1 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["dispatch_rider"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 36bf1238 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, dispatch_rider (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -20.4 pts [-22.4, -18.4]; live 3.6 pts [1.4, 5.7]; drop − live -24.0 pts [-26.9, -21.1] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dispatch_rider | industrial | unit | common | riveter | 2000 | 29.6% | -20.4 [-22.4, -18.4] | 3.6 [1.4, 5.7] | -24.0 [-26.9, -21.1] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8764 | 2.19 | 89 | 0.93 | 23% |
| iron_horse | - | - | - | - | 15301 | 3.05 | 102 | 1.33 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2854435 | 298950 | 9.55 |
| harpoon_gunner | industrial | 17450900 | 2135300 | 8.17 |
| riveter | industrial | 16250763 | 2086050 | 7.79 |
| steam_golem | industrial | 19719718 | 2549250 | 7.74 |
| dispatch_rider | industrial | 15449049 | 2370650 | 6.52 |
| carbineer | industrial | 9110181 | 1737750 | 5.24 |
| mortar_pit | industrial | 244584 | 102375 | 2.39 |
| flare_spotter | industrial | 345801 | 145420 | 2.38 |



Bots: src/ai. 4000 matches, 168 ms per match on average.
