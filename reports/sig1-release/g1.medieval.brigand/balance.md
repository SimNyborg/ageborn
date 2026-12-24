# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T08:55:29.173Z in 172.5 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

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
| contentHash | 01fd449e |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, brigand (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 3.9 pts [1.7, 6.1]; live -0.6 pts [-2.7, 1.6]; drop − live 4.5 pts [1.4, 7.5] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| brigand | medieval | unit | common | footman | 2000 | 53.9% | 3.9 [1.7, 6.1] | -0.6 [-2.7, 1.6] | 4.5 [1.4, 7.5] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 6021 | 1.90 | 69 | 0.72 | 36% |
| knights_charge | - | - | - | - | 13699 | 2.79 | 111 | 1.44 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 11725588 | 1830200 | 6.41 |
| footman | medieval | 11152424 | 1783200 | 6.25 |
| brigand | medieval | 12800969 | 2210900 | 5.79 |
| crossbow_nest | medieval | 1161794 | 206850 | 5.62 |
| destrier_knight | medieval | 9210220 | 1795950 | 5.13 |
| pitch_cauldron | medieval | 277350 | 68600 | 4.04 |
| longbowman | medieval | 7190347 | 2142450 | 3.36 |
| friar | medieval | 324749 | 283030 | 1.15 |



Bots: src/ai. 4000 matches, 171 ms per match on average.
