# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:20:08.957Z in 199.5 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["crossbowman"] |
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
| PASS | Win-rate delta, crossbowman (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.0 pts [-4.2, 0.2]; live -0.4 pts [-2.5, 1.7]; drop − live -1.6 pts [-4.6, 1.5] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| crossbowman | medieval | unit | common | longbowman | 2000 | 48.0% | -2.0 [-4.2, 0.2] | -0.4 [-2.5, 1.7] | -1.6 [-4.6, 1.5] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7333 | 1.82 | 60 | 0.63 | 42% |
| knights_charge | - | - | - | - | 15108 | 3.05 | 71 | 0.93 | 30% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 17552690 | 2607000 | 6.73 |
| crossbow_nest | medieval | 1905427 | 298950 | 6.37 |
| footman | medieval | 25237530 | 5218500 | 4.84 |
| destrier_knight | medieval | 14624448 | 3158400 | 4.63 |
| pitch_cauldron | medieval | 392013 | 95200 | 4.12 |
| longbowman | medieval | 1269639 | 440550 | 2.88 |
| crossbowman | medieval | 1006505 | 405300 | 2.48 |
| friar | medieval | 211078 | 172810 | 1.22 |



Bots: src/ai. 4000 matches, 198 ms per match on average.
