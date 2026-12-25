# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:44:45.392Z in 162.9 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["minotaur"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | d20a3fe7 |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, minotaur (bronze epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.5 pts [-2.4, 1.4]; live -0.1 pts [-2.2, 1.9]; drop − live -0.4 pts [-3.2, 2.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| minotaur | bronze | unit | epic | standard_bearer | 2000 | 49.5% | -0.5 [-2.4, 1.4] | -0.1 [-2.2, 1.9] | -0.4 [-3.2, 2.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17181 | 2.94 | 98 | 1.28 | 16% |
| tidal_wave | - | - | - | - | 7813 | 2.21 | 89 | 0.93 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13814226 | 2514900 | 5.49 |
| archer_tower | bronze | 1637427 | 303750 | 5.39 |
| war_chariot | bronze | 12473832 | 2964000 | 4.21 |
| hoplite | bronze | 11860936 | 3792550 | 3.13 |
| sun_mirror | bronze | 229977 | 81725 | 2.81 |
| minotaur | bronze | 230197 | 84400 | 2.73 |
| javelineer | bronze | 4927233 | 1920300 | 2.57 |
| standard_bearer | bronze | 70019 | 77440 | 0.90 |



Bots: src/ai. 4000 matches, 161 ms per match on average.
