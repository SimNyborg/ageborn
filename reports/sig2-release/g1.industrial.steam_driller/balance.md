# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:02:26.905Z in 158.1 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["steam_driller"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 36bf1238 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, steam_driller (industrial rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 15.7 pts [13.8, 17.6]; live -3.9 pts [-5.9, -2.0]; drop − live 19.7 pts [16.8, 22.5] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_driller | industrial | unit | rare | harpoon_gunner | 2000 | 65.7% | 15.7 [13.8, 17.6] | -3.9 [-5.9, -2.0] | 19.7 [16.8, 22.5] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 7927 | 2.11 | 82 | 0.85 | 30% |
| iron_horse | - | - | - | - | 17029 | 3.18 | 90 | 1.17 | 21% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| steam_driller | industrial | 12590347 | 1176200 | 10.70 |
| gatling_gun | industrial | 2694823 | 288450 | 9.34 |
| harpoon_gunner | industrial | 10549716 | 1363900 | 7.73 |
| steam_golem | industrial | 21363642 | 3007350 | 7.10 |
| riveter | industrial | 30494327 | 4759800 | 6.41 |
| carbineer | industrial | 7679055 | 1676325 | 4.58 |
| mortar_pit | industrial | 288107 | 84700 | 3.40 |
| flare_spotter | industrial | 253658 | 123860 | 2.05 |



Bots: src/ai. 4000 matches, 157 ms per match on average.
