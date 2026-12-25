# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:17:33.902Z in 192.1 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["boulder_hurler"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | d20a3fe7 |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, boulder_hurler (stone rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 4.0 pts [2.0, 6.0]; live -0.1 pts [-2.1, 1.9]; drop − live 4.2 pts [1.3, 7.0] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| boulder_hurler | stone | unit | rare | spear_hunter | 2000 | 54.0% | 4.0 [2.0, 6.0] | -0.1 [-2.1, 1.9] | 4.2 [1.3, 7.0] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7782 | 2.11 | 88 | 0.91 | 28% |
| stampede | - | - | - | - | 18180 | 2.99 | 106 | 1.38 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| boulder_hurler | stone | 5901153 | 1276300 | 4.62 |
| spear_hunter | stone | 5739078 | 1257600 | 4.56 |
| rock_tosser | stone | 1192518 | 275250 | 4.33 |
| tuskback | stone | 9917828 | 3007500 | 3.30 |
| bonker | stone | 9990726 | 3794050 | 2.63 |
| angry_beehive | stone | 217179 | 95025 | 2.29 |
| pebbler | stone | 4416372 | 2085825 | 2.12 |
| drum_shaman | stone | 113419 | 146080 | 0.78 |



Bots: src/ai. 4000 matches, 190 ms per match on average.
