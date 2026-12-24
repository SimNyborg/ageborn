# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T22:52:28.387Z in 159.3 s by `tools/balance`.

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
| contentHash | 36bf1238 |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, hydra (bronze legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.7 pts [-1.4, 2.9]; live -1.5 pts [-3.6, 0.7]; drop − live 2.2 pts [0.9, 3.5] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hydra | bronze | unit | legendary | standard_bearer | 2000 | 50.7% | 0.7 [-1.4, 2.9] | -1.5 [-3.6, 0.7] | 2.2 [0.9, 3.5] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17750 | 3.06 | 105 | 1.36 | 15% |
| tidal_wave | - | - | - | - | 7636 | 2.18 | 92 | 0.95 | 29% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| archer_tower | bronze | 1247719 | 236400 | 5.28 |
| phalangite | bronze | 12873713 | 2490600 | 5.17 |
| sun_mirror | bronze | 1070390 | 270375 | 3.96 |
| war_chariot | bronze | 9514420 | 2547150 | 3.74 |
| hydra | bronze | 3303161 | 1043000 | 3.17 |
| hoplite | bronze | 9884603 | 3434750 | 2.88 |
| javelineer | bronze | 4892058 | 1990350 | 2.46 |
| standard_bearer | bronze | 73668 | 97680 | 0.75 |



Bots: src/ai. 4000 matches, 158 ms per match on average.
