# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:23:02.746Z in 220.5 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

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
| contentHash | 8222bb3c |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, torch_runner (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.5 pts [-0.6, 3.7]; live 14.5 pts [12.4, 16.7]; drop − live -13.0 pts [-16.0, -10.0] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| torch_runner | stone | unit | common | bonker | 2000 | 51.5% | 1.5 [-0.6, 3.7] | 14.5 [12.4, 16.7] | -13.0 [-16.0, -10.0] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 8290 | 2.07 | 102 | 1.06 | 21% |
| stampede | - | - | - | - | 20416 | 2.82 | 130 | 1.68 | 10% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 8917453 | 2111300 | 4.22 |
| rock_tosser | stone | 867294 | 248700 | 3.49 |
| tuskback | stone | 7288693 | 2313150 | 3.15 |
| bonker | stone | 5047980 | 1611800 | 3.13 |
| torch_runner | stone | 6268133 | 2098600 | 2.99 |
| pebbler | stone | 6413992 | 3263550 | 1.97 |
| angry_beehive | stone | 134035 | 75250 | 1.78 |
| drum_shaman | stone | 89195 | 133540 | 0.67 |



Bots: src/ai. 4000 matches, 218 ms per match on average.
