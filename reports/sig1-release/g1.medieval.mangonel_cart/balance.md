# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:04:30.033Z in 219.7 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["mangonel_cart"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 01fd449e |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, mangonel_cart (medieval epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.4 pts [-2.4, 1.6]; live -0.0 pts [-2.0, 2.0]; drop − live -0.4 pts [-3.2, 2.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mangonel_cart | medieval | unit | epic | friar | 2000 | 49.6% | -0.4 [-2.4, 1.6] | -0.0 [-2.0, 2.0] | -0.4 [-3.2, 2.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7477 | 1.82 | 60 | 0.62 | 42% |
| knights_charge | - | - | - | - | 15414 | 3.11 | 71 | 0.92 | 29% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 17001304 | 2541100 | 6.69 |
| crossbow_nest | medieval | 1905129 | 294600 | 6.47 |
| footman | medieval | 25270678 | 5336700 | 4.74 |
| destrier_knight | medieval | 14179824 | 3105300 | 4.57 |
| pitch_cauldron | medieval | 418086 | 106050 | 3.94 |
| longbowman | medieval | 2502908 | 917925 | 2.73 |
| mangonel_cart | medieval | 81412 | 39600 | 2.06 |
| friar | medieval | 95870 | 88000 | 1.09 |



Bots: src/ai. 4000 matches, 218 ms per match on average.
