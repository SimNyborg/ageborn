# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:27:15.053Z in 179.9 s by `tools/balance`.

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
| contentHash | d20a3fe7 |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, scorpion (bronze epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.1 pts [-2.0, 1.8]; live 0.9 pts [-1.1, 3.0]; drop − live -1.0 pts [-3.8, 1.7] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| scorpion | bronze | unit | epic | standard_bearer | 2000 | 49.9% | -0.1 [-2.0, 1.8] | 0.9 [-1.1, 3.0] | -1.0 [-3.8, 1.7] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17381 | 2.94 | 99 | 1.28 | 16% |
| tidal_wave | - | - | - | - | 7890 | 2.21 | 90 | 0.93 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13834676 | 2535000 | 5.46 |
| archer_tower | bronze | 1651611 | 307500 | 5.37 |
| war_chariot | bronze | 12593761 | 3040650 | 4.14 |
| hoplite | bronze | 11905606 | 3817650 | 3.12 |
| sun_mirror | bronze | 226500 | 81900 | 2.77 |
| javelineer | bronze | 4957396 | 1931550 | 2.57 |
| scorpion | bronze | 36817 | 25600 | 1.44 |
| standard_bearer | bronze | 69599 | 77220 | 0.90 |



Bots: src/ai. 4000 matches, 178 ms per match on average.
