# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T22:55:08.913Z in 170.5 s by `tools/balance`.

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
| contentHash | 36bf1238 |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, lindworm (medieval legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 9.6 pts [7.5, 11.7]; live 0.8 pts [-1.4, 3.0]; drop − live 8.8 pts [6.6, 11.0] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lindworm | medieval | unit | legendary | friar | 2000 | 59.6% | 9.6 [7.5, 11.7] | 0.8 [-1.4, 3.0] | 8.8 [6.6, 11.0] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7000 | 1.81 | 63 | 0.65 | 43% |
| knights_charge | - | - | - | - | 15042 | 3.07 | 84 | 1.09 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 14565165 | 2446000 | 5.95 |
| lindworm | medieval | 6328943 | 1111250 | 5.70 |
| crossbow_nest | medieval | 1304259 | 231000 | 5.65 |
| pitch_cauldron | medieval | 1231937 | 257425 | 4.79 |
| footman | medieval | 20668280 | 4543850 | 4.55 |
| destrier_knight | medieval | 9760916 | 2363250 | 4.13 |
| longbowman | medieval | 2765354 | 1092225 | 2.53 |
| friar | medieval | 101290 | 78210 | 1.30 |



Bots: src/ai. 4000 matches, 169 ms per match on average.
