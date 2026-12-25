# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:23:32.021Z in 171.8 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["squire_pair"] |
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
| PASS | Win-rate delta, squire_pair (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -11.1 pts [-13.2, -9.1]; live -8.7 pts [-10.8, -6.5]; drop − live -2.5 pts [-5.3, 0.3] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| squire_pair | medieval | unit | common | footman | 2000 | 38.9% | -11.1 [-13.2, -9.1] | -8.7 [-10.8, -6.5] | -2.5 [-5.3, 0.3] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 5385 | 1.84 | 67 | 0.69 | 43% |
| knights_charge | - | - | - | - | 14175 | 3.17 | 129 | 1.68 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 14924071 | 1939200 | 7.70 |
| crossbow_nest | medieval | 1764092 | 249000 | 7.08 |
| footman | medieval | 12709158 | 1919450 | 6.62 |
| destrier_knight | medieval | 13267537 | 2281800 | 5.81 |
| pitch_cauldron | medieval | 451519 | 84525 | 5.34 |
| longbowman | medieval | 3654488 | 1196325 | 3.05 |
| squire_pair | medieval | 7464950 | 3655900 | 2.04 |
| friar | medieval | 1818461 | 916190 | 1.98 |



Bots: src/ai. 4000 matches, 170 ms per match on average.
