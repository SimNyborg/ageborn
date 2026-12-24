# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:18:09.421Z in 211.3 s by `tools/balance`.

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
| contentHash | 01fd449e |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, yeoman_archer (medieval rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 6.3 pts [4.1, 8.5]; live 1.8 pts [-0.3, 3.8]; drop − live 4.5 pts [1.5, 7.5] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| yeoman_archer | medieval | unit | rare | longbowman | 2000 | 56.3% | 6.3 [4.1, 8.5] | 1.8 [-0.3, 3.8] | 4.5 [1.5, 7.5] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 6910 | 1.86 | 65 | 0.67 | 39% |
| knights_charge | - | - | - | - | 14851 | 2.81 | 90 | 1.17 | 21% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 16041262 | 2376400 | 6.75 |
| crossbow_nest | medieval | 1868463 | 289650 | 6.45 |
| destrier_knight | medieval | 13447295 | 2655900 | 5.06 |
| footman | medieval | 20160561 | 4315650 | 4.67 |
| pitch_cauldron | medieval | 320310 | 72800 | 4.40 |
| yeoman_archer | medieval | 4280362 | 1041000 | 4.11 |
| longbowman | medieval | 979048 | 410850 | 2.38 |
| friar | medieval | 228046 | 191510 | 1.19 |



Bots: src/ai. 4000 matches, 210 ms per match on average.
