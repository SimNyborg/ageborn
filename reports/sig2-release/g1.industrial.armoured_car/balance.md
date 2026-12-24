# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:05:06.023Z in 172.6 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["armoured_car"] |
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
| PASS | Win-rate delta, armoured_car (industrial epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.7 pts [-0.3, 3.8]; live -0.2 pts [-2.2, 1.8]; drop − live 1.9 pts [-0.9, 4.8] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| armoured_car | industrial | unit | epic | flare_spotter | 2000 | 51.8% | 1.7 [-0.3, 3.8] | -0.2 [-2.2, 1.8] | 1.9 [-0.9, 4.8] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8036 | 2.15 | 83 | 0.87 | 28% |
| iron_horse | - | - | - | - | 17414 | 3.16 | 99 | 1.29 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2459430 | 277800 | 8.85 |
| harpoon_gunner | industrial | 18865351 | 2479400 | 7.61 |
| armoured_car | industrial | 1488929 | 198800 | 7.49 |
| steam_golem | industrial | 20014463 | 2707350 | 7.39 |
| riveter | industrial | 27445410 | 4476800 | 6.13 |
| carbineer | industrial | 8382373 | 1949850 | 4.30 |
| mortar_pit | industrial | 250254 | 81725 | 3.06 |
| flare_spotter | industrial | 116370 | 60390 | 1.93 |



Bots: src/ai. 4000 matches, 171 ms per match on average.
