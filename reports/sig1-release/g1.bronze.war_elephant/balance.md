# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:23:32.384Z in 117.4 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["war_elephant"] |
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
| PASS | Win-rate delta, war_elephant (bronze common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.7 pts [-4.8, -0.6]; live -1.6 pts [-3.6, 0.4]; drop − live -1.1 pts [-3.9, 1.8] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| war_elephant | bronze | unit | common | war_chariot | 2000 | 47.3% | -2.7 [-4.8, -0.6] | -1.6 [-3.6, 0.4] | -1.1 [-3.9, 1.8] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 18060 | 2.99 | 99 | 1.29 | 16% |
| tidal_wave | - | - | - | - | 7895 | 2.17 | 89 | 0.92 | 28% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 15269538 | 2731700 | 5.59 |
| archer_tower | bronze | 1533347 | 293700 | 5.22 |
| war_chariot | bronze | 6320186 | 1488450 | 4.25 |
| hoplite | bronze | 11833356 | 3715850 | 3.18 |
| sun_mirror | bronze | 247737 | 87325 | 2.84 |
| war_elephant | bronze | 4193464 | 1491150 | 2.81 |
| javelineer | bronze | 4978680 | 1984275 | 2.51 |
| standard_bearer | bronze | 151493 | 149050 | 1.02 |



Bots: src/ai. 4000 matches, 116 ms per match on average.
