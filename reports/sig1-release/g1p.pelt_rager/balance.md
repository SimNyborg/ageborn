# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:17:22.927Z in 181.3 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["pelt_rager"] |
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
| FAIL | Win-rate delta, pelt_rager (stone rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 9.6 pts [7.5, 11.7]; live 1.9 pts [-0.2, 4.0]; drop − live 7.7 pts [4.8, 10.7] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pelt_rager | stone | unit | rare | bonker | 2000 | 59.6% | 9.6 [7.5, 11.7] | 1.9 [-0.2, 4.0] | 7.7 [4.8, 10.7] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7719 | 2.14 | 83 | 0.86 | 29% |
| stampede | - | - | - | - | 18265 | 3.04 | 97 | 1.26 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 11959181 | 2639300 | 4.53 |
| rock_tosser | stone | 1234232 | 288300 | 4.28 |
| tuskback | stone | 10562100 | 3084150 | 3.42 |
| pelt_rager | stone | 6877438 | 2087500 | 3.29 |
| angry_beehive | stone | 240256 | 93800 | 2.56 |
| bonker | stone | 5246081 | 2109250 | 2.49 |
| pebbler | stone | 3875178 | 1675350 | 2.31 |
| drum_shaman | stone | 95887 | 137500 | 0.70 |



Bots: src/ai. 4000 matches, 179 ms per match on average.
