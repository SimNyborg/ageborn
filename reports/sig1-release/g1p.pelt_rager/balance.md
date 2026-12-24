# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T16:10:08.337Z in 247.7 s by `tools/balance`.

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
| contentHash | 8222bb3c |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, pelt_rager (stone rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 8.5 pts [6.4, 10.5]; live 1.9 pts [-0.2, 4.0]; drop − live 6.6 pts [3.7, 9.5] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pelt_rager | stone | unit | rare | bonker | 2000 | 58.5% | 8.5 [6.4, 10.5] | 1.9 [-0.2, 4.0] | 6.6 [3.7, 9.5] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7896 | 2.10 | 84 | 0.87 | 29% |
| stampede | - | - | - | - | 18296 | 2.99 | 99 | 1.28 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12064629 | 2675000 | 4.51 |
| rock_tosser | stone | 1279974 | 302850 | 4.23 |
| tuskback | stone | 10429392 | 3052050 | 3.42 |
| pelt_rager | stone | 6621086 | 1993650 | 3.32 |
| angry_beehive | stone | 211632 | 84175 | 2.51 |
| bonker | stone | 5086466 | 2064900 | 2.46 |
| pebbler | stone | 4025566 | 1790850 | 2.25 |
| drum_shaman | stone | 104535 | 145420 | 0.72 |



Bots: src/ai. 4000 matches, 245 ms per match on average.
