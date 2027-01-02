# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2027-01-02T00:02:12.336Z in 133.6 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["lindworm"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | a6c6e5b2 |
| cardFormat | w1.medieval |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| FAIL | Win-rate delta, lindworm (medieval legendary unit) | 95% CI within ±3 points | 3.2 pts [1.1, 5.4] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lindworm | medieval | unit | legendary | friar | 2000 | 53.3% | 3.2 [1.1, 5.4] | 0.00 | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7404 | 1.81 | 63 | 0.66 | 42% |
| knights_charge | - | - | - | - | 15716 | 3.08 | 83 | 1.09 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 15214210 | 2541100 | 5.99 |
| crossbow_nest | medieval | 1371254 | 234450 | 5.85 |
| pitch_cauldron | medieval | 1313101 | 266000 | 4.94 |
| lindworm | medieval | 5463437 | 1139250 | 4.80 |
| footman | medieval | 20367119 | 4562850 | 4.46 |
| destrier_knight | medieval | 10033088 | 2413200 | 4.16 |
| longbowman | medieval | 2794411 | 1070250 | 2.61 |
| friar | medieval | 110586 | 74250 | 1.49 |



Bots: src/ai. 2000 matches, 264 ms per match on average.
