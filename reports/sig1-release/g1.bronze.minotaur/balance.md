# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T16:06:08.910Z in 236.7 s by `tools/balance`.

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
| contentHash | 8222bb3c |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, minotaur (bronze epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.0 pts [-1.0, 3.0]; live -0.1 pts [-2.2, 1.9]; drop − live 1.1 pts [-1.7, 4.0] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| minotaur | bronze | unit | epic | standard_bearer | 2000 | 51.0% | 1.0 [-1.0, 3.0] | -0.1 [-2.2, 1.9] | 1.1 [-1.7, 4.0] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17143 | 2.95 | 100 | 1.29 | 15% |
| tidal_wave | - | - | - | - | 7566 | 2.20 | 90 | 0.93 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13661170 | 2469100 | 5.53 |
| archer_tower | bronze | 1562347 | 296550 | 5.27 |
| war_chariot | bronze | 12579308 | 2945850 | 4.27 |
| hoplite | bronze | 11980546 | 3771200 | 3.18 |
| sun_mirror | bronze | 236197 | 79100 | 2.99 |
| minotaur | bronze | 207586 | 77200 | 2.69 |
| javelineer | bronze | 4943374 | 1989450 | 2.48 |
| standard_bearer | bronze | 83124 | 80630 | 1.03 |



Bots: src/ai. 4000 matches, 235 ms per match on average.
