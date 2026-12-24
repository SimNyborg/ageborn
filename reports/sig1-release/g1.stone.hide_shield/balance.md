# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:19:13.190Z in 227.9 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["hide_shield"] |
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
| PASS | Win-rate delta, hide_shield (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.4 pts [-1.7, 2.6]; live 6.9 pts [4.7, 9.0]; drop − live -6.4 pts [-9.4, -3.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hide_shield | stone | unit | common | bonker | 2000 | 50.5% | 0.4 [-1.7, 2.6] | 6.9 [4.7, 9.0] | -6.4 [-9.4, -3.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7702 | 2.21 | 88 | 0.91 | 28% |
| stampede | - | - | - | - | 18290 | 3.13 | 99 | 1.28 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 11909168 | 2413700 | 4.93 |
| rock_tosser | stone | 1302241 | 290700 | 4.48 |
| tuskback | stone | 11397925 | 3124050 | 3.65 |
| bonker | stone | 6927284 | 2289800 | 3.03 |
| pebbler | stone | 4563202 | 1814550 | 2.51 |
| hide_shield | stone | 4164441 | 1767450 | 2.36 |
| angry_beehive | stone | 177413 | 77700 | 2.28 |
| drum_shaman | stone | 101813 | 129470 | 0.79 |



Bots: src/ai. 4000 matches, 226 ms per match on average.
