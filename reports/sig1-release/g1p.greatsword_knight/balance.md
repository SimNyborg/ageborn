# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:36:16.464Z in 199.7 s by `tools/balance`.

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
| contentHash | 8222bb3c |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, greatsword_knight (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 2.9 pts [0.9, 5.0]; live 3.1 pts [1.1, 5.1]; drop − live -0.1 pts [-3.0, 2.7] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| greatsword_knight | medieval | unit | common | destrier_knight | 2000 | 52.9% | 2.9 [0.9, 5.0] | 3.1 [1.1, 5.1] | -0.1 [-3.0, 2.7] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7512 | 1.76 | 60 | 0.62 | 43% |
| knights_charge | - | - | - | - | 15578 | 3.11 | 74 | 0.97 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 17203057 | 2599800 | 6.62 |
| crossbow_nest | medieval | 1784372 | 281700 | 6.33 |
| footman | medieval | 26073233 | 5252600 | 4.96 |
| destrier_knight | medieval | 7085437 | 1533600 | 4.62 |
| pitch_cauldron | medieval | 352301 | 90825 | 3.88 |
| greatsword_knight | medieval | 5315599 | 1566750 | 3.39 |
| longbowman | medieval | 2494751 | 902775 | 2.76 |
| friar | medieval | 212885 | 174900 | 1.22 |



Bots: src/ai. 4000 matches, 198 ms per match on average.
