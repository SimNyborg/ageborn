# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:32:16.627Z in 195.7 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["dispatch_rider"] |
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
| FAIL | Win-rate delta, dispatch_rider (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 4.2 pts [2.0, 6.4]; live -1.4 pts [-3.6, 0.8]; drop − live 5.6 pts [2.4, 8.7] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dispatch_rider | industrial | unit | common | riveter | 2000 | 54.2% | 4.2 [2.0, 6.4] | -1.4 [-3.6, 0.8] | 5.6 [2.4, 8.7] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 7827 | 2.12 | 101 | 1.05 | 23% |
| iron_horse | - | - | - | - | 17818 | 3.02 | 134 | 1.74 | 10% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| dispatch_rider | industrial | 16349172 | 1694650 | 9.65 |
| harpoon_gunner | industrial | 14315520 | 1754500 | 8.16 |
| gatling_gun | industrial | 1402503 | 209700 | 6.69 |
| steam_golem | industrial | 13767820 | 2163750 | 6.36 |
| riveter | industrial | 13138211 | 2136350 | 6.15 |
| carbineer | industrial | 16416680 | 3772575 | 4.35 |
| mortar_pit | industrial | 165937 | 63000 | 2.63 |
| flare_spotter | industrial | 182801 | 97570 | 1.87 |



Bots: src/ai. 4000 matches, 194 ms per match on average.
