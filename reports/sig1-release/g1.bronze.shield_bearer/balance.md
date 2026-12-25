# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:30:16.322Z in 175.6 s by `tools/balance`.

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
| contentHash | d20a3fe7 |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, shield_bearer (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.2 pts [-2.3, 2.0]; live -4.3 pts [-6.4, -2.2]; drop − live 4.2 pts [1.2, 7.1] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| shield_bearer | bronze | unit | common | hoplite | 2000 | 49.9% | -0.2 [-2.3, 2.0] | -4.3 [-6.4, -2.2] | 4.2 [1.2, 7.1] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17133 | 3.07 | 98 | 1.27 | 16% |
| tidal_wave | - | - | - | - | 7523 | 2.27 | 91 | 0.94 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13218388 | 2320200 | 5.70 |
| archer_tower | bronze | 1577533 | 294300 | 5.36 |
| war_chariot | bronze | 13112939 | 2933100 | 4.47 |
| hoplite | bronze | 7797460 | 2122900 | 3.67 |
| sun_mirror | bronze | 287927 | 89950 | 3.20 |
| shield_bearer | bronze | 6154022 | 1934450 | 3.18 |
| javelineer | bronze | 4864710 | 1843950 | 2.64 |
| standard_bearer | bronze | 114936 | 133540 | 0.86 |



Bots: src/ai. 4000 matches, 174 ms per match on average.
