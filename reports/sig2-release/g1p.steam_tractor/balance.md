# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:20:19.936Z in 205.5 s by `tools/balance`.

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
| contentHash | f3b63269 |
| variant | revert.steam_tractor |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, steam_tractor (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -4.6 pts [-6.8, -2.5]; live 1.7 pts [-0.3, 3.8]; drop − live -6.4 pts [-9.3, -3.5] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_tractor | industrial | unit | common | steam_golem | 2000 | 45.4% | -4.6 [-6.8, -2.5] | 1.7 [-0.3, 3.8] | -6.4 [-9.3, -3.5] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8336 | 2.11 | 92 | 0.95 | 27% |
| iron_horse | - | - | - | - | 19371 | 3.14 | 115 | 1.50 | 13% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2188529 | 270450 | 8.09 |
| harpoon_gunner | industrial | 18235519 | 2419000 | 7.54 |
| steam_golem | industrial | 10823278 | 1437900 | 7.53 |
| riveter | industrial | 24021376 | 3942400 | 6.09 |
| steam_tractor | industrial | 6382471 | 1366050 | 4.67 |
| carbineer | industrial | 10899221 | 2740275 | 3.98 |
| mortar_pit | industrial | 265972 | 88200 | 3.02 |
| flare_spotter | industrial | 260172 | 122760 | 2.12 |



Bots: src/ai. 4000 matches, 203 ms per match on average.
