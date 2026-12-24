# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:10:31.850Z in 130.3 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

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
| contentHash | 01fd449e |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, boulder_hurler (stone rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 2.4 pts [0.4, 4.4]; live -0.1 pts [-2.1, 1.9]; drop − live 2.5 pts [-0.2, 5.3] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| boulder_hurler | stone | unit | rare | spear_hunter | 2000 | 52.4% | 2.4 [0.4, 4.4] | -0.1 [-2.1, 1.9] | 2.5 [-0.2, 5.3] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7862 | 2.13 | 89 | 0.92 | 28% |
| stampede | - | - | - | - | 18328 | 3.01 | 106 | 1.38 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 5929720 | 1287300 | 4.61 |
| boulder_hurler | stone | 5873113 | 1300900 | 4.51 |
| rock_tosser | stone | 1247194 | 289650 | 4.31 |
| tuskback | stone | 10109121 | 3031500 | 3.33 |
| bonker | stone | 9866365 | 3836200 | 2.57 |
| angry_beehive | stone | 205059 | 86800 | 2.36 |
| pebbler | stone | 4347477 | 2076375 | 2.09 |
| drum_shaman | stone | 118561 | 149930 | 0.79 |



Bots: src/ai. 4000 matches, 129 ms per match on average.
