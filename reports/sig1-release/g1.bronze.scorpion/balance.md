# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:16:53.184Z in 126.4 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["scorpion"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 01fd449e |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, scorpion (bronze epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.3 pts [-1.6, 2.3]; live 0.9 pts [-1.1, 3.0]; drop − live -0.6 pts [-3.4, 2.3] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| scorpion | bronze | unit | epic | standard_bearer | 2000 | 50.4% | 0.3 [-1.6, 2.3] | 0.9 [-1.1, 3.0] | -0.6 [-3.4, 2.3] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17284 | 2.95 | 99 | 1.29 | 15% |
| tidal_wave | - | - | - | - | 7655 | 2.20 | 90 | 0.93 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13613042 | 2482800 | 5.48 |
| archer_tower | bronze | 1591965 | 299850 | 5.31 |
| war_chariot | bronze | 12659807 | 2987850 | 4.24 |
| hoplite | bronze | 12039774 | 3789200 | 3.18 |
| sun_mirror | bronze | 237297 | 78575 | 3.02 |
| javelineer | bronze | 4964004 | 2003175 | 2.48 |
| scorpion | bronze | 36015 | 25800 | 1.40 |
| standard_bearer | bronze | 81365 | 82940 | 0.98 |



Bots: src/ai. 4000 matches, 125 ms per match on average.
