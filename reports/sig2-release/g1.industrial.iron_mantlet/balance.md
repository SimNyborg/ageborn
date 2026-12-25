# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:47:59.130Z in 208.7 s by `tools/balance`.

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
| contentHash | f3b63269 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, iron_mantlet (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 10.2 pts [8.1, 12.2]; live 3.0 pts [1.0, 5.1]; drop − live 7.1 pts [4.3, 10.0] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| iron_mantlet | industrial | unit | common | riveter | 2000 | 60.2% | 10.2 [8.1, 12.2] | 3.0 [1.0, 5.1] | 7.1 [4.3, 10.0] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8185 | 2.21 | 89 | 0.93 | 29% |
| iron_horse | - | - | - | - | 17330 | 3.21 | 102 | 1.33 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 3184583 | 314100 | 10.14 |
| harpoon_gunner | industrial | 17987373 | 2231300 | 8.06 |
| steam_golem | industrial | 24396799 | 3034500 | 8.04 |
| riveter | industrial | 16026432 | 2383300 | 6.72 |
| iron_mantlet | industrial | 10020638 | 1910000 | 5.25 |
| carbineer | industrial | 9826668 | 2145600 | 4.58 |
| mortar_pit | industrial | 330247 | 82250 | 4.02 |
| flare_spotter | industrial | 225996 | 106590 | 2.12 |



Bots: src/ai. 4000 matches, 207 ms per match on average.
