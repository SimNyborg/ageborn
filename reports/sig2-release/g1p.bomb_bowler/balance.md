# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:40:47.829Z in 165.3 s by `tools/balance`.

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
| contentHash | 8fd22de2 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, bomb_bowler (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 6.6 pts [4.6, 8.7]; live -1.5 pts [-3.6, 0.6]; drop − live 8.1 pts [5.3, 11.0] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bomb_bowler | industrial | unit | common | carbineer | 2000 | 56.6% | 6.6 [4.6, 8.7] | -1.5 [-3.6, 0.6] | 8.1 [5.3, 11.0] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8235 | 2.13 | 86 | 0.89 | 29% |
| iron_horse | - | - | - | - | 18161 | 3.03 | 96 | 1.25 | 21% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2293255 | 263550 | 8.70 |
| harpoon_gunner | industrial | 21147200 | 2599900 | 8.13 |
| riveter | industrial | 27599983 | 4268300 | 6.47 |
| steam_golem | industrial | 17814211 | 2986350 | 5.97 |
| carbineer | industrial | 6280367 | 1386450 | 4.53 |
| mortar_pit | industrial | 321285 | 89425 | 3.59 |
| flare_spotter | industrial | 263933 | 121220 | 2.18 |
| bomb_bowler | industrial | 1243606 | 597600 | 2.08 |



Bots: src/ai. 4000 matches, 164 ms per match on average.
