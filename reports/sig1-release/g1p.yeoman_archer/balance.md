# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:33:07.893Z in 186.6 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["yeoman_archer"] |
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
| FAIL | Win-rate delta, yeoman_archer (medieval rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 5.9 pts [3.7, 8.1]; live 1.8 pts [-0.3, 3.8]; drop − live 4.1 pts [1.1, 7.1] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| yeoman_archer | medieval | unit | rare | longbowman | 2000 | 55.9% | 5.9 [3.7, 8.1] | 1.8 [-0.3, 3.8] | 4.1 [1.1, 7.1] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 6887 | 1.85 | 64 | 0.67 | 39% |
| knights_charge | - | - | - | - | 14811 | 2.80 | 90 | 1.17 | 21% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 15932282 | 2363300 | 6.74 |
| crossbow_nest | medieval | 1854211 | 286500 | 6.47 |
| destrier_knight | medieval | 13383363 | 2644950 | 5.06 |
| footman | medieval | 20131595 | 4301950 | 4.68 |
| pitch_cauldron | medieval | 324276 | 73325 | 4.42 |
| yeoman_archer | medieval | 4322726 | 1059825 | 4.08 |
| longbowman | medieval | 980328 | 410925 | 2.39 |
| friar | medieval | 233678 | 189530 | 1.23 |



Bots: src/ai. 4000 matches, 185 ms per match on average.
