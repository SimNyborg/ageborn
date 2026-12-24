# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:30:02.172Z in 183.5 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["squire_pair"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8222bb3c |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, squire_pair (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -12.2 pts [-14.2, -10.2]; live -8.7 pts [-10.8, -6.5]; drop − live -3.5 pts [-6.4, -0.7] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| squire_pair | medieval | unit | common | footman | 2000 | 37.8% | -12.2 [-14.2, -10.2] | -8.7 [-10.8, -6.5] | -3.5 [-6.4, -0.7] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 5705 | 1.85 | 67 | 0.70 | 43% |
| knights_charge | - | - | - | - | 14590 | 3.16 | 129 | 1.68 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 14516111 | 1906000 | 7.62 |
| crossbow_nest | medieval | 1823923 | 252750 | 7.22 |
| footman | medieval | 12617070 | 1917500 | 6.58 |
| destrier_knight | medieval | 13465121 | 2294700 | 5.87 |
| pitch_cauldron | medieval | 386540 | 74025 | 5.22 |
| longbowman | medieval | 3905962 | 1292700 | 3.02 |
| squire_pair | medieval | 6914647 | 3432400 | 2.01 |
| friar | medieval | 1945908 | 1080530 | 1.80 |



Bots: src/ai. 4000 matches, 182 ms per match on average.
