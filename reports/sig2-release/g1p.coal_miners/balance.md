# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:08:00.268Z in 194.1 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["coal_miners"] |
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
| FAIL | Win-rate delta, coal_miners (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 6.8 pts [4.6, 8.9]; live -1.7 pts [-3.7, 0.4]; drop − live 8.5 pts [5.5, 11.4] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| coal_miners | industrial | unit | common | riveter | 2000 | 56.8% | 6.8 [4.6, 8.9] | -1.7 [-3.7, 0.4] | 8.5 [5.5, 11.4] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8121 | 2.30 | 107 | 1.11 | 26% |
| iron_horse | - | - | - | - | 18950 | 3.39 | 136 | 1.77 | 13% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2327842 | 266550 | 8.73 |
| harpoon_gunner | industrial | 21002962 | 2640700 | 7.95 |
| steam_golem | industrial | 21719514 | 3028950 | 7.17 |
| riveter | industrial | 13491022 | 2199900 | 6.13 |
| mortar_pit | industrial | 447307 | 87325 | 5.12 |
| carbineer | industrial | 9491534 | 2056125 | 4.62 |
| coal_miners | industrial | 10601733 | 3766200 | 2.81 |
| flare_spotter | industrial | 271670 | 122870 | 2.21 |



Bots: src/ai. 4000 matches, 192 ms per match on average.
