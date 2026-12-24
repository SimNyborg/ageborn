# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:48:18.492Z in 212.0 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["shield_bearer"] |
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
| PASS | Win-rate delta, shield_bearer (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.9 pts [-5.1, -0.8]; live -4.3 pts [-6.4, -2.2]; drop − live 1.4 pts [-1.6, 4.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shield_bearer | bronze | unit | common | hoplite | 2000 | 47.1% | -2.9 [-5.1, -0.8] | -4.3 [-6.4, -2.2] | 1.4 [-1.6, 4.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17238 | 3.06 | 99 | 1.29 | 16% |
| tidal_wave | - | - | - | - | 7524 | 2.23 | 90 | 0.93 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 12709430 | 2236200 | 5.68 |
| archer_tower | bronze | 1467702 | 283950 | 5.17 |
| war_chariot | bronze | 12812201 | 2881050 | 4.45 |
| hoplite | bronze | 7987722 | 2149550 | 3.72 |
| shield_bearer | bronze | 5903184 | 1881050 | 3.14 |
| sun_mirror | bronze | 239006 | 78575 | 3.04 |
| javelineer | bronze | 5062926 | 1949250 | 2.60 |
| standard_bearer | bronze | 109699 | 135630 | 0.81 |



Bots: src/ai. 4000 matches, 210 ms per match on average.
