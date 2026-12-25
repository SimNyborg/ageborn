# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:29:13.657Z in 179.5 s by `tools/balance`.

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
| contentHash | d20a3fe7 |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, greatsword_knight (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 2.5 pts [0.5, 4.6]; live 3.1 pts [1.1, 5.1]; drop − live -0.5 pts [-3.4, 2.3] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| greatsword_knight | medieval | unit | common | destrier_knight | 2000 | 52.5% | 2.5 [0.5, 4.6] | 3.1 [1.1, 5.1] | -0.5 [-3.4, 2.3] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7909 | 1.76 | 59 | 0.61 | 43% |
| knights_charge | - | - | - | - | 15885 | 3.09 | 71 | 0.92 | 28% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 17790814 | 2758200 | 6.45 |
| crossbow_nest | medieval | 1726560 | 283800 | 6.08 |
| footman | medieval | 25877114 | 5363800 | 4.82 |
| destrier_knight | medieval | 7078111 | 1561950 | 4.53 |
| pitch_cauldron | medieval | 381541 | 93800 | 4.07 |
| greatsword_knight | medieval | 5417966 | 1622850 | 3.34 |
| longbowman | medieval | 2425672 | 875475 | 2.77 |
| friar | medieval | 122556 | 81840 | 1.50 |



Bots: src/ai. 4000 matches, 178 ms per match on average.
