# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T08:52:11.398Z in 196.5 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["flailman"] |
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
| FAIL | Win-rate delta, flailman (medieval common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 4.7 pts [2.6, 6.8]; live -9.6 pts [-11.7, -7.6]; drop − live 14.3 pts [11.4, 17.2] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| flailman | medieval | unit | common | footman | 2000 | 54.7% | 4.7 [2.6, 6.8] | -9.6 [-11.7, -7.6] | 14.3 [11.4, 17.2] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| arrow_storm | - | - | - | - | 7243 | 1.81 | 60 | 0.63 | 42% |
| knights_charge | - | - | - | - | 15088 | 3.20 | 72 | 0.94 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| crossbow_nest | medieval | 2082938 | 293850 | 7.09 |
| pikeman | medieval | 15080693 | 2330500 | 6.47 |
| flailman | medieval | 14438699 | 2813050 | 5.13 |
| destrier_knight | medieval | 13591586 | 2901750 | 4.68 |
| footman | medieval | 12489071 | 2710650 | 4.61 |
| pitch_cauldron | medieval | 369623 | 87150 | 4.24 |
| longbowman | medieval | 2765720 | 938325 | 2.95 |
| friar | medieval | 227820 | 176880 | 1.29 |



Bots: src/ai. 4000 matches, 195 ms per match on average.
