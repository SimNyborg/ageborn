# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:14:22.016Z in 190.3 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["woolly_rhino"] |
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
| PASS | Win-rate delta, woolly_rhino (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.9 pts [-4.0, 0.2]; live 1.6 pts [-0.5, 3.7]; drop − live -3.5 pts [-6.4, -0.7] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| woolly_rhino | stone | unit | common | tuskback | 2000 | 48.1% | -1.9 [-4.0, 0.2] | 1.6 [-0.5, 3.7] | -3.5 [-6.4, -0.7] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7868 | 2.17 | 86 | 0.90 | 27% |
| stampede | - | - | - | - | 17846 | 3.06 | 97 | 1.26 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 13088909 | 2736600 | 4.78 |
| rock_tosser | stone | 1231845 | 281400 | 4.38 |
| tuskback | stone | 5010103 | 1499850 | 3.34 |
| bonker | stone | 10969634 | 4011550 | 2.73 |
| pebbler | stone | 3982635 | 1671075 | 2.38 |
| woolly_rhino | stone | 3545003 | 1487700 | 2.38 |
| angry_beehive | stone | 166887 | 77000 | 2.17 |
| drum_shaman | stone | 123137 | 159940 | 0.77 |



Bots: src/ai. 4000 matches, 189 ms per match on average.
