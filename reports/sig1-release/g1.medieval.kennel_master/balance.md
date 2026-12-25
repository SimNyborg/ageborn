# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:10:47.694Z in 197.1 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["kennel_master"] |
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
| FAIL | Win-rate delta, kennel_master (medieval rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 6.0 pts [3.9, 8.1]; live -2.1 pts [-4.1, -0.0]; drop − live 8.1 pts [5.2, 10.9] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kennel_master | medieval | unit | rare | friar | 2000 | 56.0% | 6.0 [3.9, 8.1] | -2.1 [-4.1, -0.0] | 8.1 [5.2, 10.9] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 3840 | 2.11 | 90 | 0.94 | 34% |
| knights_charge | - | - | - | - | 9550 | 3.37 | 76 | 0.99 | 28% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pitch_cauldron | medieval | 825211 | 77350 | 10.67 |
| crossbow_nest | medieval | 1798937 | 187500 | 9.59 |
| pikeman | medieval | 7755606 | 1045700 | 7.42 |
| destrier_knight | medieval | 8007485 | 1274250 | 6.28 |
| footman | medieval | 19213418 | 3967250 | 4.84 |
| longbowman | medieval | 3021443 | 897000 | 3.37 |
| friar | medieval | 109284 | 80520 | 1.36 |
| kennel_master | medieval | 1172547 | 2214740 | 0.53 |



Bots: src/ai. 4000 matches, 195 ms per match on average.
