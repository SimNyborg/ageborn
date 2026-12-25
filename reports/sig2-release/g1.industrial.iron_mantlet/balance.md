# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:29:10.275Z in 185.0 s by `tools/balance`.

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
| contentHash | 05253a87 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, iron_mantlet (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 7.3 pts [5.2, 9.4]; live 3.0 pts [1.0, 5.1]; drop − live 4.3 pts [1.4, 7.2] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| iron_mantlet | industrial | unit | common | riveter | 2000 | 57.3% | 7.3 [5.2, 9.4] | 3.0 [1.0, 5.1] | 4.3 [1.4, 7.2] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8113 | 2.16 | 86 | 0.89 | 30% |
| iron_horse | - | - | - | - | 17675 | 3.20 | 102 | 1.32 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2548735 | 269100 | 9.47 |
| harpoon_gunner | industrial | 18729518 | 2308400 | 8.11 |
| steam_golem | industrial | 23046573 | 3042900 | 7.57 |
| mortar_pit | industrial | 729593 | 99400 | 7.34 |
| riveter | industrial | 15835511 | 2364250 | 6.70 |
| iron_mantlet | industrial | 10320415 | 1910700 | 5.40 |
| carbineer | industrial | 9857415 | 2135850 | 4.62 |
| flare_spotter | industrial | 235342 | 99110 | 2.37 |



Bots: src/ai. 4000 matches, 183 ms per match on average.
