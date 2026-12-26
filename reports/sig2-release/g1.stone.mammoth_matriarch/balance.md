# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:33:24.136Z in 175.8 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["mammoth_matriarch"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8fd22de2 |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, mammoth_matriarch (stone legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 44.9 pts [43.9, 45.8]; live 44.8 pts [43.8, 45.7]; drop − live 0.1 pts [-1.1, 1.3] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mammoth_matriarch | stone | unit | legendary | drum_shaman | 2000 | 94.8% | 44.9 [43.9, 45.8] | 44.8 [43.8, 45.7] | 0.1 [-1.1, 1.3] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 4942 | 2.10 | 80 | 0.84 | 33% |
| stampede | - | - | - | - | 11752 | 2.88 | 99 | 1.29 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| mammoth_matriarch | stone | 9642418 | 802200 | 12.02 |
| rock_tosser | stone | 997816 | 180900 | 5.52 |
| spear_hunter | stone | 8021063 | 1919300 | 4.18 |
| tuskback | stone | 6269239 | 2018700 | 3.11 |
| angry_beehive | stone | 633643 | 207375 | 3.06 |
| bonker | stone | 8418504 | 3148850 | 2.67 |
| pebbler | stone | 3362965 | 1467075 | 2.29 |
| drum_shaman | stone | 21396 | 52580 | 0.41 |



Bots: src/ai. 4000 matches, 174 ms per match on average.
