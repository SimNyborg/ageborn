# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T22:53:29.739Z in 194.7 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["iron_mantlet"] |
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
| FAIL | Win-rate delta, iron_mantlet (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 8.9 pts [6.8, 11.0]; live 3.7 pts [1.7, 5.8]; drop − live 5.2 pts [2.3, 8.1] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| iron_mantlet | industrial | unit | common | riveter | 2000 | 58.9% | 8.9 [6.8, 11.0] | 3.7 [1.7, 5.8] | 5.2 [2.3, 8.1] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 7724 | 2.23 | 82 | 0.86 | 31% |
| iron_horse | - | - | - | - | 17557 | 3.31 | 91 | 1.18 | 19% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2863090 | 291000 | 9.84 |
| steam_golem | industrial | 23142476 | 2899050 | 7.98 |
| harpoon_gunner | industrial | 17902278 | 2265100 | 7.90 |
| riveter | industrial | 18264302 | 2601050 | 7.02 |
| iron_mantlet | industrial | 12330749 | 2221500 | 5.55 |
| carbineer | industrial | 8530175 | 1706850 | 5.00 |
| mortar_pit | industrial | 413562 | 85925 | 4.81 |
| flare_spotter | industrial | 233402 | 102740 | 2.27 |



Bots: src/ai. 4000 matches, 193 ms per match on average.
