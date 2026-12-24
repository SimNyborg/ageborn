# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T08:57:58.509Z in 121.4 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["sabertooth"] |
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
| PASS | Win-rate delta, sabertooth (stone epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.3 pts [-1.6, 2.3]; live -0.6 pts [-2.6, 1.4]; drop − live 1.0 pts [-1.8, 3.8] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sabertooth | stone | unit | epic | drum_shaman | 2000 | 50.4% | 0.3 [-1.6, 2.3] | -0.6 [-2.6, 1.4] | 1.0 [-1.8, 3.8] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7481 | 2.17 | 85 | 0.89 | 28% |
| stampede | - | - | - | - | 17084 | 3.04 | 97 | 1.25 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 11933698 | 2507900 | 4.76 |
| rock_tosser | stone | 1311807 | 290550 | 4.51 |
| tuskback | stone | 10177281 | 2920800 | 3.48 |
| sabertooth | stone | 497362 | 153800 | 3.23 |
| bonker | stone | 10935249 | 4040250 | 2.71 |
| angry_beehive | stone | 195440 | 76650 | 2.55 |
| pebbler | stone | 3928893 | 1664625 | 2.36 |
| drum_shaman | stone | 63970 | 77440 | 0.83 |



Bots: src/ai. 4000 matches, 120 ms per match on average.
