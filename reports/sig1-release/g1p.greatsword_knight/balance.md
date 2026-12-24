# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:21:42.895Z in 200.2 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["greatsword_knight"] |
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
| PASS | Win-rate delta, greatsword_knight (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 3.6 pts [1.5, 5.6]; live 3.1 pts [1.1, 5.1]; drop − live 0.5 pts [-2.4, 3.4] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| greatsword_knight | medieval | unit | common | destrier_knight | 2000 | 53.6% | 3.6 [1.5, 5.6] | 3.1 [1.1, 5.1] | 0.5 [-2.4, 3.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7516 | 1.77 | 60 | 0.63 | 43% |
| knights_charge | - | - | - | - | 15567 | 3.10 | 74 | 0.97 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 17165667 | 2587600 | 6.63 |
| crossbow_nest | medieval | 1796011 | 283350 | 6.34 |
| footman | medieval | 25987932 | 5229650 | 4.97 |
| destrier_knight | medieval | 7059730 | 1525500 | 4.63 |
| pitch_cauldron | medieval | 345681 | 89600 | 3.86 |
| greatsword_knight | medieval | 5303407 | 1572150 | 3.37 |
| longbowman | medieval | 2509968 | 908850 | 2.76 |
| friar | medieval | 216636 | 176000 | 1.23 |



Bots: src/ai. 4000 matches, 199 ms per match on average.
