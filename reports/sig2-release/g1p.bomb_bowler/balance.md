# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:17:01.784Z in 195.9 s by `tools/balance`.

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
| contentHash | f3b63269 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, bomb_bowler (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 3.1 pts [1.0, 5.2]; live -1.5 pts [-3.6, 0.6]; drop − live 4.6 pts [1.6, 7.6] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bomb_bowler | industrial | unit | common | carbineer | 2000 | 53.1% | 3.1 [1.0, 5.2] | -1.5 [-3.6, 0.6] | 4.6 [1.6, 7.6] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 7649 | 2.16 | 86 | 0.90 | 29% |
| iron_horse | - | - | - | - | 16751 | 2.92 | 97 | 1.26 | 20% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2712616 | 285750 | 9.49 |
| harpoon_gunner | industrial | 19746022 | 2445900 | 8.07 |
| steam_golem | industrial | 22292856 | 2912250 | 7.65 |
| riveter | industrial | 27369523 | 4094350 | 6.68 |
| carbineer | industrial | 6316945 | 1339725 | 4.72 |
| mortar_pit | industrial | 268857 | 83650 | 3.21 |
| flare_spotter | industrial | 279657 | 136290 | 2.05 |
| bomb_bowler | industrial | 1237171 | 603375 | 2.05 |



Bots: src/ai. 4000 matches, 194 ms per match on average.
