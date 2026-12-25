# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:04:57.727Z in 161.3 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["brigand"] |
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
| PASS | Win-rate delta, brigand (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.4 pts [-4.6, -0.2]; live -0.6 pts [-2.7, 1.6]; drop − live -1.8 pts [-4.8, 1.2] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| brigand | medieval | unit | common | footman | 2000 | 47.6% | -2.4 [-4.6, -0.2] | -0.6 [-2.7, 1.6] | -1.8 [-4.8, 1.2] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 6241 | 1.92 | 68 | 0.71 | 36% |
| knights_charge | - | - | - | - | 14167 | 2.79 | 108 | 1.40 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 12263822 | 1891600 | 6.48 |
| footman | medieval | 11523802 | 1888050 | 6.10 |
| crossbow_nest | medieval | 1124677 | 200100 | 5.62 |
| brigand | medieval | 11514842 | 2263900 | 5.09 |
| destrier_knight | medieval | 9017220 | 1802100 | 5.00 |
| pitch_cauldron | medieval | 261506 | 66500 | 3.93 |
| longbowman | medieval | 7560720 | 2197875 | 3.44 |
| friar | medieval | 237595 | 203060 | 1.17 |



Bots: src/ai. 4000 matches, 160 ms per match on average.
