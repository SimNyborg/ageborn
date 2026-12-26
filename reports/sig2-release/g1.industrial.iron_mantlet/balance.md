# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T15:26:36.278Z in 188.9 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["iron_mantlet"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 30643b66 |
| cardFormat | w1.industrial |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, iron_mantlet (industrial common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.5 pts [-1.6, 2.6]; live 3.0 pts [1.0, 5.1]; drop − live -2.5 pts [-5.4, 0.3] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| iron_mantlet | industrial | unit | common | riveter | 2000 | 50.5% | 0.5 [-1.6, 2.6] | 3.0 [1.0, 5.1] | -2.5 [-5.4, 0.3] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gun_line | - | - | - | - | 8278 | 2.17 | 87 | 0.90 | 28% |
| iron_horse | - | - | - | - | 18533 | 3.28 | 101 | 1.31 | 18% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| gatling_gun | industrial | 2061055 | 248550 | 8.29 |
| harpoon_gunner | industrial | 19040799 | 2323300 | 8.20 |
| riveter | industrial | 16735788 | 2409050 | 6.95 |
| mortar_pit | industrial | 741962 | 108500 | 6.84 |
| steam_golem | industrial | 20202446 | 2970450 | 6.80 |
| iron_mantlet | industrial | 9951044 | 2029650 | 4.90 |
| carbineer | industrial | 9847003 | 2192100 | 4.49 |
| flare_spotter | industrial | 224404 | 101640 | 2.21 |



Bots: src/ai. 4000 matches, 187 ms per match on average.
