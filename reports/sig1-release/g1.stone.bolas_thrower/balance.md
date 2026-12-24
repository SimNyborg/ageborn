# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:06:20.836Z in 121.6 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["bolas_thrower"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 01fd449e |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, bolas_thrower (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 8.1 pts [6.0, 10.1]; live 6.1 pts [4.0, 8.2]; drop − live 2.0 pts [-0.9, 4.8] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bolas_thrower | stone | unit | common | pebbler | 2000 | 58.0% | 8.1 [6.0, 10.1] | 6.1 [4.0, 8.2] | 2.0 [-0.9, 4.8] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7472 | 2.23 | 84 | 0.88 | 29% |
| stampede | - | - | - | - | 16435 | 3.08 | 88 | 1.15 | 19% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12646973 | 2516400 | 5.03 |
| rock_tosser | stone | 1355328 | 299550 | 4.52 |
| tuskback | stone | 9673773 | 2926800 | 3.31 |
| bonker | stone | 12538589 | 4300400 | 2.92 |
| angry_beehive | stone | 203141 | 78050 | 2.60 |
| pebbler | stone | 2116776 | 814575 | 2.60 |
| bolas_thrower | stone | 623359 | 442200 | 1.41 |
| drum_shaman | stone | 121480 | 150810 | 0.81 |



Bots: src/ai. 4000 matches, 120 ms per match on average.
