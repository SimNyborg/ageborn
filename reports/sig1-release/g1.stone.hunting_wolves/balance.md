# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:15:09.294Z in 242.2 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["hunting_wolves"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8222bb3c |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, hunting_wolves (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 23.4 pts [21.4, 25.3]; live -11.0 pts [-13.0, -8.9]; drop − live 34.3 pts [31.5, 37.2] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hunting_wolves | stone | unit | common | bonker | 2000 | 73.3% | 23.4 [21.4, 25.3] | -11.0 [-13.0, -8.9] | 34.3 [31.5, 37.2] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7640 | 2.42 | 112 | 1.16 | 23% |
| stampede | - | - | - | - | 18739 | 3.47 | 139 | 1.81 | 12% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 10904739 | 2396100 | 4.55 |
| rock_tosser | stone | 1172956 | 268500 | 4.37 |
| tuskback | stone | 9644141 | 2862000 | 3.37 |
| pebbler | stone | 4146366 | 1566675 | 2.65 |
| bonker | stone | 6113507 | 2358600 | 2.59 |
| angry_beehive | stone | 166233 | 77350 | 2.15 |
| hunting_wolves | stone | 8440213 | 4468000 | 1.89 |
| drum_shaman | stone | 102689 | 130790 | 0.79 |



Bots: src/ai. 4000 matches, 240 ms per match on average.
