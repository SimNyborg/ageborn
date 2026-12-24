# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:00:00.898Z in 121.6 s by `tools/balance`.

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
| contentHash | 01fd449e |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, hunting_wolves (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -16.9 pts [-18.9, -14.8]; live -11.0 pts [-13.0, -8.9]; drop − live -5.9 pts [-8.7, -3.1] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hunting_wolves | stone | unit | common | bonker | 2000 | 33.1% | -16.9 [-18.9, -14.8] | -11.0 [-13.0, -8.9] | -5.9 [-8.7, -3.1] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7627 | 2.24 | 99 | 1.03 | 25% |
| stampede | - | - | - | - | 18900 | 3.35 | 135 | 1.76 | 12% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 10781238 | 2324800 | 4.64 |
| rock_tosser | stone | 977650 | 254400 | 3.84 |
| bonker | stone | 8838534 | 2566850 | 3.44 |
| tuskback | stone | 8690956 | 2738100 | 3.17 |
| angry_beehive | stone | 197564 | 86450 | 2.29 |
| pebbler | stone | 4934102 | 2272275 | 2.17 |
| hunting_wolves | stone | 4576420 | 3481000 | 1.31 |
| drum_shaman | stone | 95912 | 115500 | 0.83 |



Bots: src/ai. 4000 matches, 120 ms per match on average.
