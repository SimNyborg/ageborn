# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:54:34.661Z in 204.4 s by `tools/balance`.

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
| contentHash | f3b63269 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, steam_tractor (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.9 pts [-5.0, -0.9]; live 1.7 pts [-0.3, 3.8]; drop − live -4.7 pts [-7.6, -1.8] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_tractor | industrial | unit | common | steam_golem | 2000 | 47.1% | -2.9 [-5.0, -0.9] | 1.7 [-0.3, 3.8] | -4.7 [-7.6, -1.8] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8259 | 2.16 | 93 | 0.97 | 27% |
| iron_horse | - | - | - | - | 19166 | 3.15 | 114 | 1.49 | 14% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2201675 | 266550 | 8.26 |
| harpoon_gunner | industrial | 18119411 | 2428800 | 7.46 |
| steam_golem | industrial | 10264730 | 1413750 | 7.26 |
| riveter | industrial | 23768250 | 3896900 | 6.10 |
| steam_tractor | industrial | 7131157 | 1374900 | 5.19 |
| carbineer | industrial | 10654775 | 2740575 | 3.89 |
| mortar_pit | industrial | 275153 | 82250 | 3.35 |
| flare_spotter | industrial | 230779 | 126610 | 1.82 |



Bots: src/ai. 4000 matches, 203 ms per match on average.
