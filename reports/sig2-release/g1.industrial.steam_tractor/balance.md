# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T22:59:36.744Z in 169.1 s by `tools/balance`.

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
| contentHash | 36bf1238 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, steam_tractor (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -8.9 pts [-11.0, -6.8]; live 0.3 pts [-1.8, 2.4]; drop − live -9.2 pts [-12.2, -6.2] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| steam_tractor | industrial | unit | common | steam_golem | 2000 | 41.1% | -8.9 [-11.0, -6.8] | 0.3 [-1.8, 2.4] | -9.2 [-12.2, -6.2] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8232 | 2.15 | 85 | 0.88 | 29% |
| iron_horse | - | - | - | - | 18053 | 3.14 | 98 | 1.27 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2503684 | 280500 | 8.93 |
| harpoon_gunner | industrial | 20786129 | 2642600 | 7.87 |
| steam_golem | industrial | 11142040 | 1482300 | 7.52 |
| riveter | industrial | 28016935 | 4356100 | 6.43 |
| carbineer | industrial | 8588664 | 1918275 | 4.48 |
| steam_tractor | industrial | 6435776 | 1521000 | 4.23 |
| mortar_pit | industrial | 302522 | 85225 | 3.55 |
| flare_spotter | industrial | 265269 | 123530 | 2.15 |



Bots: src/ai. 4000 matches, 167 ms per match on average.
