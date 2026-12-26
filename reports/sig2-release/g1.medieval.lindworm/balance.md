# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:39:06.080Z in 165.6 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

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
| contentHash | 8fd22de2 |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, lindworm (medieval legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 2.0 pts [-0.1, 4.2]; live 1.0 pts [-1.2, 3.1]; drop − live 1.1 pts [-0.5, 2.6] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lindworm | medieval | unit | legendary | friar | 2000 | 52.0% | 2.0 [-0.1, 4.2] | 1.0 [-1.2, 3.1] | 1.1 [-0.5, 2.6] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7316 | 1.82 | 63 | 0.65 | 43% |
| knights_charge | - | - | - | - | 15436 | 3.08 | 82 | 1.07 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 15255625 | 2517600 | 6.06 |
| crossbow_nest | medieval | 1353134 | 232200 | 5.83 |
| pitch_cauldron | medieval | 1368015 | 271950 | 5.03 |
| lindworm | medieval | 5402349 | 1146600 | 4.71 |
| footman | medieval | 20573669 | 4578750 | 4.49 |
| destrier_knight | medieval | 10091404 | 2434500 | 4.15 |
| longbowman | medieval | 2736517 | 1064025 | 2.57 |
| friar | medieval | 89985 | 70290 | 1.28 |



Bots: src/ai. 4000 matches, 164 ms per match on average.
