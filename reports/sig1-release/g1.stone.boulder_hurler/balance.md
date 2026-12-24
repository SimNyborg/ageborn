# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:34:10.922Z in 232.0 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["boulder_hurler"] |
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
| PASS | Win-rate delta, boulder_hurler (stone rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 2.3 pts [0.3, 4.3]; live -0.1 pts [-2.1, 1.9]; drop − live 2.4 pts [-0.3, 5.1] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| boulder_hurler | stone | unit | rare | spear_hunter | 2000 | 52.3% | 2.3 [0.3, 4.3] | -0.1 [-2.1, 1.9] | 2.4 [-0.3, 5.1] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7818 | 2.12 | 89 | 0.92 | 28% |
| stampede | - | - | - | - | 18309 | 3.01 | 106 | 1.37 | 15% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 5931119 | 1280300 | 4.63 |
| boulder_hurler | stone | 5901080 | 1297500 | 4.55 |
| rock_tosser | stone | 1266469 | 290250 | 4.36 |
| tuskback | stone | 10142864 | 3051750 | 3.32 |
| bonker | stone | 9886934 | 3832250 | 2.58 |
| angry_beehive | stone | 207944 | 87150 | 2.39 |
| pebbler | stone | 4349532 | 2071050 | 2.10 |
| drum_shaman | stone | 120492 | 152350 | 0.79 |



Bots: src/ai. 4000 matches, 230 ms per match on average.
