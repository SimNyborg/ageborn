# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:07:40.321Z in 186.0 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["crossbowman"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | d20a3fe7 |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, crossbowman (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -3.6 pts [-5.8, -1.5]; live -0.4 pts [-2.5, 1.7]; drop − live -3.2 pts [-6.2, -0.3] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| crossbowman | medieval | unit | common | longbowman | 2000 | 46.4% | -3.6 [-5.8, -1.5] | -0.4 [-2.5, 1.7] | -3.2 [-6.2, -0.3] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7463 | 1.81 | 60 | 0.63 | 42% |
| knights_charge | - | - | - | - | 15311 | 3.05 | 69 | 0.89 | 31% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 17588899 | 2640500 | 6.66 |
| crossbow_nest | medieval | 1821308 | 291150 | 6.26 |
| footman | medieval | 25208820 | 5308650 | 4.75 |
| destrier_knight | medieval | 14580643 | 3189150 | 4.57 |
| pitch_cauldron | medieval | 346617 | 96250 | 3.60 |
| longbowman | medieval | 1301937 | 437550 | 2.98 |
| crossbowman | medieval | 997770 | 413175 | 2.41 |
| friar | medieval | 110864 | 87010 | 1.27 |



Bots: src/ai. 4000 matches, 184 ms per match on average.
