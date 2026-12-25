# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:02:22.795Z in 174.5 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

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
| contentHash | d20a3fe7 |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, hunting_wolves (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -9.4 pts [-11.5, -7.3]; live -11.0 pts [-13.0, -8.9]; drop − live 1.6 pts [-1.3, 4.4] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hunting_wolves | stone | unit | common | bonker | 2000 | 40.6% | -9.4 [-11.5, -7.3] | -11.0 [-13.0, -8.9] | 1.6 [-1.3, 4.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7431 | 2.32 | 102 | 1.06 | 24% |
| stampede | - | - | - | - | 18464 | 3.33 | 133 | 1.73 | 12% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 10275860 | 2252600 | 4.56 |
| rock_tosser | stone | 1003750 | 255000 | 3.94 |
| bonker | stone | 8998579 | 2514100 | 3.58 |
| tuskback | stone | 8923127 | 2688600 | 3.32 |
| angry_beehive | stone | 189024 | 77350 | 2.44 |
| pebbler | stone | 5134522 | 2247375 | 2.28 |
| hunting_wolves | stone | 4526091 | 3428500 | 1.32 |
| drum_shaman | stone | 87998 | 120560 | 0.73 |



Bots: src/ai. 4000 matches, 173 ms per match on average.
