# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:32:39.467Z in 149.0 s by `tools/balance`.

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
| contentHash | 05253a87 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, bomb_bowler (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 7.5 pts [5.5, 9.5]; live -1.5 pts [-3.6, 0.6]; drop − live 9.0 pts [6.1, 11.9] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bomb_bowler | industrial | unit | common | carbineer | 2000 | 57.5% | 7.5 [5.5, 9.5] | -1.5 [-3.6, 0.6] | 9.0 [6.1, 11.9] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8032 | 2.13 | 85 | 0.89 | 30% |
| iron_horse | - | - | - | - | 17451 | 3.01 | 96 | 1.25 | 21% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2647280 | 289200 | 9.15 |
| harpoon_gunner | industrial | 20073462 | 2501500 | 8.02 |
| steam_golem | industrial | 20050365 | 2908500 | 6.89 |
| riveter | industrial | 27640380 | 4236150 | 6.52 |
| carbineer | industrial | 6171674 | 1354575 | 4.56 |
| mortar_pit | industrial | 283018 | 81375 | 3.48 |
| flare_spotter | industrial | 272214 | 127930 | 2.13 |
| bomb_bowler | industrial | 1272302 | 620550 | 2.05 |



Bots: src/ai. 4000 matches, 147 ms per match on average.
