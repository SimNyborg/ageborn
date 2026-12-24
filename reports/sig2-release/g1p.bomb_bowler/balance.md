# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:11:15.996Z in 178.8 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["bomb_bowler"] |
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
| FAIL | Win-rate delta, bomb_bowler (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -6.1 pts [-8.3, -4.0]; live 3.0 pts [0.9, 5.1]; drop − live -9.2 pts [-12.2, -6.1] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bomb_bowler | industrial | unit | common | carbineer | 2000 | 43.9% | -6.1 [-8.3, -4.0] | 3.0 [0.9, 5.1] | -9.2 [-12.2, -6.1] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 7542 | 2.17 | 82 | 0.85 | 29% |
| iron_horse | - | - | - | - | 15965 | 3.00 | 89 | 1.16 | 22% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2835701 | 286200 | 9.91 |
| harpoon_gunner | industrial | 19290156 | 2453800 | 7.86 |
| steam_golem | industrial | 22254703 | 2849100 | 7.81 |
| riveter | industrial | 30852805 | 4487350 | 6.88 |
| carbineer | industrial | 5481924 | 1013325 | 5.41 |
| mortar_pit | industrial | 284812 | 79975 | 3.56 |
| bomb_bowler | industrial | 1176871 | 566475 | 2.08 |
| flare_spotter | industrial | 281059 | 139370 | 2.02 |



Bots: src/ai. 4000 matches, 177 ms per match on average.
