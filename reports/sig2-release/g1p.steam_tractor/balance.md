# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:37:32.501Z in 147.4 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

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
| variant | revert.steam_tractor |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, steam_tractor (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -3.1 pts [-5.2, -1.0]; live 1.7 pts [-0.3, 3.8]; drop − live -4.8 pts [-7.7, -2.0] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_tractor | industrial | unit | common | steam_golem | 2000 | 46.9% | -3.1 [-5.2, -1.0] | 1.7 [-0.3, 3.8] | -4.8 [-7.7, -2.0] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8504 | 2.10 | 92 | 0.96 | 27% |
| iron_horse | - | - | - | - | 19824 | 3.15 | 115 | 1.50 | 14% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2012029 | 261450 | 7.70 |
| harpoon_gunner | industrial | 18970123 | 2487500 | 7.63 |
| steam_golem | industrial | 9816075 | 1482750 | 6.62 |
| riveter | industrial | 23346287 | 3925950 | 5.95 |
| steam_tractor | industrial | 6407766 | 1384050 | 4.63 |
| carbineer | industrial | 10812660 | 2778975 | 3.89 |
| mortar_pit | industrial | 294145 | 83650 | 3.52 |
| flare_spotter | industrial | 239108 | 119570 | 2.00 |



Bots: src/ai. 4000 matches, 146 ms per match on average.
