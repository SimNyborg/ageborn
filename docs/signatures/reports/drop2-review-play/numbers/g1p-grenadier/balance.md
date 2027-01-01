# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2027-01-01T21:19:22.893Z in 190.0 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["grenadier"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 3 |
| ciBound | 3 |
| contentHash | a6c6e5b2 |
| todaySelf | true |
| cardFormat | w1.gunpowder |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | Win-rate delta, grenadier (gunpowder rare unit) | 95% CI within ±3 points | -1.1 pts [-2.2, 0.1] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| grenadier | gunpowder | unit | rare | grenadier | 2000 | 49.0% | -1.1 [-2.2, 0.1] | 0.00 | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3611 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 7458 | 2.43 | 98 | 1.02 | 24% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4089174 | 319800 | 12.79 |
| cuirassier | gunpowder | 20997103 | 2344050 | 8.96 |
| corsair | gunpowder | 29390932 | 3719100 | 7.90 |
| fusilier | gunpowder | 10205833 | 1464525 | 6.97 |
| grenadier | gunpowder | 5814442 | 969900 | 5.99 |
| grenadier_today | gunpowder | 5776096 | 981100 | 5.89 |
| field_surgeon | gunpowder | 2475376 | 905080 | 2.73 |



Bots: src/ai. 2000 matches, 281 ms per match on average.
