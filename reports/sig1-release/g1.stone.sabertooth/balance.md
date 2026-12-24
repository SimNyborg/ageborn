# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:11:08.901Z in 238.5 s by `tools/balance`.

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
| contentHash | 8222bb3c |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, sabertooth (stone epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.7 pts [-1.2, 2.6]; live -0.6 pts [-2.6, 1.4]; drop − live 1.3 pts [-1.5, 4.2] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sabertooth | stone | unit | epic | drum_shaman | 2000 | 50.7% | 0.7 [-1.2, 2.6] | -0.6 [-2.6, 1.4] | 1.3 [-1.5, 4.2] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7430 | 2.17 | 86 | 0.89 | 28% |
| stampede | - | - | - | - | 17042 | 3.03 | 96 | 1.25 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 11960832 | 2491700 | 4.80 |
| rock_tosser | stone | 1310086 | 287850 | 4.55 |
| tuskback | stone | 10237608 | 2933700 | 3.49 |
| sabertooth | stone | 480152 | 146600 | 3.28 |
| bonker | stone | 10918674 | 4025100 | 2.71 |
| angry_beehive | stone | 198622 | 80150 | 2.48 |
| pebbler | stone | 3916700 | 1660200 | 2.36 |
| drum_shaman | stone | 66041 | 77990 | 0.85 |



Bots: src/ai. 4000 matches, 236 ms per match on average.
