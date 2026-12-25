# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:08:15.637Z in 180.9 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["torch_runner"] |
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
| FAIL | Win-rate delta, torch_runner (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -3.9 pts [-6.1, -1.7]; live 14.5 pts [12.4, 16.7]; drop − live -18.4 pts [-21.5, -15.4] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| torch_runner | stone | unit | common | bonker | 2000 | 46.1% | -3.9 [-6.1, -1.7] | 14.5 [12.4, 16.7] | -18.4 [-21.5, -15.4] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 8203 | 2.08 | 102 | 1.06 | 21% |
| stampede | - | - | - | - | 20254 | 2.78 | 128 | 1.67 | 10% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 9156827 | 2139100 | 4.28 |
| rock_tosser | stone | 811352 | 238350 | 3.40 |
| bonker | stone | 5197582 | 1609800 | 3.23 |
| tuskback | stone | 7336580 | 2316300 | 3.17 |
| torch_runner | stone | 5967293 | 2045550 | 2.92 |
| angry_beehive | stone | 149858 | 74900 | 2.00 |
| pebbler | stone | 6263338 | 3225675 | 1.94 |
| drum_shaman | stone | 91034 | 135080 | 0.67 |



Bots: src/ai. 4000 matches, 179 ms per match on average.
