# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:23:29.880Z in 200.9 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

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
| contentHash | 8222bb3c |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, kennel_master (medieval rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.7 pts [-0.3, 3.7]; live -2.1 pts [-4.1, -0.0]; drop − live 3.8 pts [0.9, 6.6] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kennel_master | medieval | unit | rare | friar | 2000 | 51.7% | 1.7 [-0.3, 3.7] | -2.1 [-4.1, -0.0] | 3.8 [0.9, 6.6] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 3656 | 2.16 | 92 | 0.96 | 33% |
| knights_charge | - | - | - | - | 9436 | 3.38 | 78 | 1.01 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pitch_cauldron | medieval | 949004 | 81200 | 11.69 |
| crossbow_nest | medieval | 1835596 | 196800 | 9.33 |
| pikeman | medieval | 6735043 | 924900 | 7.28 |
| destrier_knight | medieval | 7953415 | 1278300 | 6.22 |
| footman | medieval | 20917063 | 4026050 | 5.20 |
| longbowman | medieval | 3078802 | 896925 | 3.43 |
| friar | medieval | 96904 | 86020 | 1.13 |
| kennel_master | medieval | 1056269 | 2027080 | 0.52 |



Bots: src/ai. 4000 matches, 199 ms per match on average.
