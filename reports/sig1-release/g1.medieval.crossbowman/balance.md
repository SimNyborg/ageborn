# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T08:58:22.997Z in 187.8 s by `tools/balance`.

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
| contentHash | 01fd449e |
| cardFormat | w1.medieval |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, crossbowman (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.3 pts [-3.4, 0.9]; live -0.4 pts [-2.5, 1.7]; drop − live -0.9 pts [-3.9, 2.2] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| crossbowman | medieval | unit | common | longbowman | 2000 | 48.8% | -1.3 [-3.4, 0.9] | -0.4 [-2.5, 1.7] | -0.9 [-3.9, 2.2] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7363 | 1.82 | 60 | 0.62 | 42% |
| knights_charge | - | - | - | - | 15035 | 3.04 | 72 | 0.93 | 30% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 17469557 | 2590200 | 6.74 |
| crossbow_nest | medieval | 1924147 | 300450 | 6.40 |
| footman | medieval | 25171806 | 5192400 | 4.85 |
| destrier_knight | medieval | 14560380 | 3144900 | 4.63 |
| pitch_cauldron | medieval | 392802 | 93625 | 4.20 |
| longbowman | medieval | 1275667 | 440400 | 2.90 |
| crossbowman | medieval | 1008255 | 407475 | 2.47 |
| friar | medieval | 201474 | 169070 | 1.19 |



Bots: src/ai. 4000 matches, 186 ms per match on average.
