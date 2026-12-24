# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T16:02:28.294Z in 218.9 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["aulos_piper"] |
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
| PASS | Win-rate delta, aulos_piper (bronze rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.6 pts [-1.1, 0.0]; live 0.3 pts [-0.3, 0.9]; drop − live -0.9 pts [-1.7, -0.0] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| aulos_piper | bronze | unit | rare | standard_bearer | 2000 | 49.5% | -0.6 [-1.1, 0.0] | 0.3 [-0.3, 0.9] | -0.9 [-1.7, -0.0] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17486 | 2.92 | 100 | 1.30 | 15% |
| tidal_wave | - | - | - | - | 7661 | 2.22 | 90 | 0.94 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13622835 | 2501700 | 5.45 |
| archer_tower | bronze | 1570478 | 303450 | 5.18 |
| war_chariot | bronze | 12862259 | 3039150 | 4.23 |
| hoplite | bronze | 11937521 | 3761700 | 3.17 |
| sun_mirror | bronze | 250308 | 82950 | 3.02 |
| javelineer | bronze | 4912205 | 1982625 | 2.48 |
| aulos_piper | bronze | 83973 | 80960 | 1.04 |
| standard_bearer | bronze | 71517 | 82170 | 0.87 |



Bots: src/ai. 4000 matches, 217 ms per match on average.
