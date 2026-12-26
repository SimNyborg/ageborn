# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:36:21.125Z in 163.7 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["hydra"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8fd22de2 |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, hydra (bronze legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -3.9 pts [-6.1, -1.8]; live -2.7 pts [-4.8, -0.5]; drop − live -1.3 pts [-3.4, 0.9] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hydra | bronze | unit | legendary | standard_bearer | 2000 | 46.1% | -3.9 [-6.1, -1.8] | -2.7 [-4.8, -0.5] | -1.3 [-3.4, 0.9] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17709 | 3.04 | 102 | 1.33 | 16% |
| tidal_wave | - | - | - | - | 7786 | 2.20 | 92 | 0.96 | 29% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| archer_tower | bronze | 1151072 | 221700 | 5.19 |
| phalangite | bronze | 13414563 | 2631700 | 5.10 |
| sun_mirror | bronze | 1179781 | 277900 | 4.25 |
| war_chariot | bronze | 9194218 | 2483400 | 3.70 |
| hoplite | bronze | 9970961 | 3437550 | 2.90 |
| hydra | bronze | 3222091 | 1115800 | 2.89 |
| javelineer | bronze | 4789617 | 1881000 | 2.55 |
| standard_bearer | bronze | 79320 | 99440 | 0.80 |



Bots: src/ai. 4000 matches, 162 ms per match on average.
