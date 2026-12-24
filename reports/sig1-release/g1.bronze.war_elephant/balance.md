# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:55:36.348Z in 197.8 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["war_elephant"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8222bb3c |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, war_elephant (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.3 pts [-4.4, -0.1]; live -1.6 pts [-3.6, 0.4]; drop − live -0.7 pts [-3.5, 2.2] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| war_elephant | bronze | unit | common | war_chariot | 2000 | 47.8% | -2.3 [-4.4, -0.1] | -1.6 [-3.6, 0.4] | -0.7 [-3.5, 2.2] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 18036 | 2.99 | 100 | 1.30 | 16% |
| tidal_wave | - | - | - | - | 7898 | 2.16 | 89 | 0.92 | 28% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 15299115 | 2729200 | 5.61 |
| archer_tower | bronze | 1527220 | 293700 | 5.20 |
| war_chariot | bronze | 6350963 | 1489200 | 4.26 |
| hoplite | bronze | 11815085 | 3705800 | 3.19 |
| sun_mirror | bronze | 249097 | 86975 | 2.86 |
| war_elephant | bronze | 4244441 | 1505100 | 2.82 |
| javelineer | bronze | 4978891 | 1976550 | 2.52 |
| standard_bearer | bronze | 155648 | 150370 | 1.04 |



Bots: src/ai. 4000 matches, 196 ms per match on average.
