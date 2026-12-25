# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:23:59.068Z in 194.5 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["elk_chieftain"] |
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
| PASS | Win-rate delta, elk_chieftain (stone legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.5 pts [-4.6, -0.4]; live 9.5 pts [7.4, 11.6]; drop − live -12.0 pts [-15.0, -8.9] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| elk_chieftain | stone | unit | legendary | drum_shaman | 2000 | 47.5% | -2.5 [-4.6, -0.4] | 9.5 [7.4, 11.6] | -12.0 [-15.0, -8.9] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 8192 | 2.15 | 91 | 0.95 | 29% |
| stampede | - | - | - | - | 18512 | 3.13 | 102 | 1.33 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| rock_tosser | stone | 940348 | 201900 | 4.66 |
| spear_hunter | stone | 11775388 | 2633800 | 4.47 |
| angry_beehive | stone | 776799 | 251825 | 3.08 |
| tuskback | stone | 7949764 | 2611500 | 3.04 |
| bonker | stone | 9121594 | 3726900 | 2.45 |
| pebbler | stone | 3957273 | 1720200 | 2.30 |
| elk_chieftain | stone | 2233840 | 1115800 | 2.00 |
| drum_shaman | stone | 57780 | 101200 | 0.57 |



Bots: src/ai. 4000 matches, 193 ms per match on average.
