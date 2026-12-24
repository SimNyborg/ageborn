# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:01:32.112Z in 176.5 s by `tools/balance`.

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
| contentHash | 01fd449e |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, kennel_master (medieval rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 5.0 pts [3.0, 7.0]; live -2.1 pts [-4.1, -0.0]; drop − live 7.0 pts [4.2, 9.9] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kennel_master | medieval | unit | rare | friar | 2000 | 55.0% | 5.0 [3.0, 7.0] | -2.1 [-4.1, -0.0] | 7.0 [4.2, 9.9] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 3588 | 2.16 | 87 | 0.91 | 35% |
| knights_charge | - | - | - | - | 9379 | 3.40 | 78 | 1.02 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pitch_cauldron | medieval | 989267 | 78925 | 12.53 |
| crossbow_nest | medieval | 1932068 | 194250 | 9.95 |
| pikeman | medieval | 6574106 | 908800 | 7.23 |
| destrier_knight | medieval | 7920135 | 1249200 | 6.34 |
| footman | medieval | 20701544 | 4050250 | 5.11 |
| longbowman | medieval | 3032425 | 889575 | 3.41 |
| friar | medieval | 87550 | 85360 | 1.03 |
| kennel_master | medieval | 1156562 | 2100560 | 0.55 |



Bots: src/ai. 4000 matches, 175 ms per match on average.
