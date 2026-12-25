# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T07:59:32.238Z in 169.2 s by `tools/balance`.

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
| contentHash | d20a3fe7 |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, sabertooth (stone epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.3 pts [-2.2, 1.6]; live -0.6 pts [-2.6, 1.4]; drop − live 0.4 pts [-2.3, 3.0] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sabertooth | stone | unit | epic | drum_shaman | 2000 | 49.7% | -0.3 [-2.2, 1.6] | -0.6 [-2.6, 1.4] | 0.4 [-2.3, 3.0] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7471 | 2.15 | 84 | 0.88 | 28% |
| stampede | - | - | - | - | 17186 | 3.03 | 97 | 1.26 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12168417 | 2518000 | 4.83 |
| rock_tosser | stone | 1320512 | 291900 | 4.52 |
| tuskback | stone | 10093547 | 2965500 | 3.40 |
| sabertooth | stone | 284769 | 85600 | 3.33 |
| bonker | stone | 10968396 | 4035150 | 2.72 |
| pebbler | stone | 3894189 | 1676400 | 2.32 |
| angry_beehive | stone | 192934 | 83300 | 2.32 |
| drum_shaman | stone | 60978 | 76340 | 0.80 |



Bots: src/ai. 4000 matches, 168 ms per match on average.
