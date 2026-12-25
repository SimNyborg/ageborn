# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:51:29.295Z in 183.8 s by `tools/balance`.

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
| contentHash | f3b63269 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, dispatch_rider (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 3.9 pts [1.7, 6.1]; live -1.4 pts [-3.6, 0.8]; drop − live 5.3 pts [2.1, 8.5] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dispatch_rider | industrial | unit | common | riveter | 2000 | 53.9% | 3.9 [1.7, 6.1] | -1.4 [-3.6, 0.8] | 5.3 [2.1, 8.5] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 7688 | 2.12 | 101 | 1.05 | 23% |
| iron_horse | - | - | - | - | 17353 | 3.02 | 135 | 1.75 | 10% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| dispatch_rider | industrial | 16303349 | 1733950 | 9.40 |
| harpoon_gunner | industrial | 13877605 | 1680700 | 8.26 |
| steam_golem | industrial | 15109829 | 2139750 | 7.06 |
| gatling_gun | industrial | 1520202 | 218100 | 6.97 |
| riveter | industrial | 13432505 | 2109850 | 6.37 |
| carbineer | industrial | 16407907 | 3762000 | 4.36 |
| mortar_pit | industrial | 137110 | 58975 | 2.32 |
| flare_spotter | industrial | 193061 | 100540 | 1.92 |



Bots: src/ai. 4000 matches, 182 ms per match on average.
