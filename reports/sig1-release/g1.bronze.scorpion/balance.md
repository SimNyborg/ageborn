# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:45:07.691Z in 189.2 s by `tools/balance`.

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
| contentHash | 8222bb3c |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, scorpion (bronze epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.9 pts [-1.1, 2.9]; live 0.9 pts [-1.1, 3.0]; drop − live 0.0 pts [-2.8, 2.8] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| scorpion | bronze | unit | epic | standard_bearer | 2000 | 50.9% | 0.9 [-1.1, 2.9] | 0.9 [-1.1, 3.0] | 0.0 [-2.8, 2.8] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17263 | 2.95 | 99 | 1.29 | 15% |
| tidal_wave | - | - | - | - | 7641 | 2.20 | 90 | 0.93 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13663705 | 2477800 | 5.51 |
| archer_tower | bronze | 1591634 | 300750 | 5.29 |
| war_chariot | bronze | 12750929 | 3010200 | 4.24 |
| hoplite | bronze | 11989854 | 3788250 | 3.17 |
| sun_mirror | bronze | 236791 | 78750 | 3.01 |
| javelineer | bronze | 4967684 | 1998300 | 2.49 |
| scorpion | bronze | 33745 | 25400 | 1.33 |
| standard_bearer | bronze | 81293 | 81070 | 1.00 |



Bots: src/ai. 4000 matches, 187 ms per match on average.
