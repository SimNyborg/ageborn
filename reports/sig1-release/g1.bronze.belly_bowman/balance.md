# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:25:30.816Z in 121.5 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["belly_bowman"] |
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
| PASS | Win-rate delta, belly_bowman (bronze rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.4 pts [-1.7, 2.5]; live 1.5 pts [-0.5, 3.6]; drop − live -1.2 pts [-4.1, 1.7] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| belly_bowman | bronze | unit | rare | phalangite | 2000 | 50.4% | 0.4 [-1.7, 2.5] | 1.5 [-0.5, 3.6] | -1.2 [-4.1, 1.7] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 16317 | 3.04 | 89 | 1.16 | 20% |
| tidal_wave | - | - | - | - | 7623 | 2.26 | 90 | 0.94 | 28% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| belly_bowman | bronze | 9179476 | 1552200 | 5.91 |
| phalangite | bronze | 7699161 | 1353900 | 5.69 |
| archer_tower | bronze | 1589940 | 291150 | 5.46 |
| war_chariot | bronze | 11591757 | 2969100 | 3.90 |
| sun_mirror | bronze | 308315 | 92225 | 3.34 |
| hoplite | bronze | 13593821 | 4192000 | 3.24 |
| javelineer | bronze | 3425482 | 1388625 | 2.47 |
| standard_bearer | bronze | 143773 | 169400 | 0.85 |



Bots: src/ai. 4000 matches, 120 ms per match on average.
