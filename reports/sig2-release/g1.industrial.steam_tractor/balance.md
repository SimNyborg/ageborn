# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:35:33.709Z in 200.2 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["steam_tractor"] |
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
| PASS | Win-rate delta, steam_tractor (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.9 pts [-1.2, 3.0]; live 1.7 pts [-0.3, 3.8]; drop − live -0.8 pts [-3.7, 2.1] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_tractor | industrial | unit | common | steam_golem | 2000 | 50.9% | 0.9 [-1.2, 3.0] | 1.7 [-0.3, 3.8] | -0.8 [-3.7, 2.1] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8372 | 2.11 | 92 | 0.96 | 27% |
| iron_horse | - | - | - | - | 19310 | 3.15 | 115 | 1.49 | 13% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2150112 | 267000 | 8.05 |
| harpoon_gunner | industrial | 18648320 | 2458400 | 7.59 |
| steam_golem | industrial | 9280355 | 1427100 | 6.50 |
| riveter | industrial | 23586993 | 3899900 | 6.05 |
| steam_tractor | industrial | 7447793 | 1399200 | 5.32 |
| carbineer | industrial | 10684105 | 2761500 | 3.87 |
| mortar_pit | industrial | 301360 | 84000 | 3.59 |
| flare_spotter | industrial | 252290 | 118250 | 2.13 |



Bots: src/ai. 4000 matches, 198 ms per match on average.
