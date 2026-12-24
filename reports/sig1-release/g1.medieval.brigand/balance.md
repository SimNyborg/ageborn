# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:16:57.899Z in 189.4 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["brigand"] |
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
| FAIL | Win-rate delta, brigand (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -9.3 pts [-11.4, -7.2]; live -0.6 pts [-2.7, 1.6]; drop − live -8.8 pts [-11.8, -5.7] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| brigand | medieval | unit | common | footman | 2000 | 40.7% | -9.3 [-11.4, -7.2] | -0.6 [-2.7, 1.6] | -8.8 [-11.8, -5.7] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 5874 | 1.90 | 68 | 0.71 | 37% |
| knights_charge | - | - | - | - | 13901 | 2.80 | 103 | 1.34 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| pikeman | medieval | 12968241 | 1905700 | 6.80 |
| footman | medieval | 10870828 | 1808250 | 6.01 |
| crossbow_nest | medieval | 1342123 | 230700 | 5.82 |
| brigand | medieval | 9940404 | 1933100 | 5.14 |
| destrier_knight | medieval | 10520169 | 2073450 | 5.07 |
| pitch_cauldron | medieval | 298789 | 73675 | 4.06 |
| longbowman | medieval | 5360551 | 1655025 | 3.24 |
| friar | medieval | 468441 | 374330 | 1.25 |



Bots: src/ai. 4000 matches, 188 ms per match on average.
