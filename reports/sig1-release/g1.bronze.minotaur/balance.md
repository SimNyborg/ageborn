# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:29:29.931Z in 112.9 s by `tools/balance`.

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
| contentHash | 01fd449e |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, minotaur (bronze epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.4 pts [-1.5, 2.4]; live -0.1 pts [-2.2, 1.9]; drop − live 0.6 pts [-2.3, 3.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| minotaur | bronze | unit | epic | standard_bearer | 2000 | 50.5% | 0.4 [-1.5, 2.4] | -0.1 [-2.2, 1.9] | 0.6 [-2.3, 3.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17169 | 2.95 | 99 | 1.29 | 15% |
| tidal_wave | - | - | - | - | 7588 | 2.20 | 89 | 0.93 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13619016 | 2477700 | 5.50 |
| archer_tower | bronze | 1566615 | 295500 | 5.30 |
| war_chariot | bronze | 12507341 | 2925600 | 4.28 |
| hoplite | bronze | 12015401 | 3774850 | 3.18 |
| sun_mirror | bronze | 237270 | 78925 | 3.01 |
| minotaur | bronze | 187414 | 74400 | 2.52 |
| javelineer | bronze | 4933358 | 1996200 | 2.47 |
| standard_bearer | bronze | 83000 | 82170 | 1.01 |



Bots: src/ai. 4000 matches, 112 ms per match on average.
