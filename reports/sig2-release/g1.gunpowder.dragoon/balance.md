# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:35:35.700Z in 170.0 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["dragoon"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | f3b63269 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, dragoon (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -4.7 pts [-6.8, -2.7]; live -3.5 pts [-5.5, -1.4]; drop − live -1.3 pts [-4.2, 1.6] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dragoon | gunpowder | unit | common | cuirassier | 2000 | 45.3% | -4.7 [-6.8, -2.7] | -3.5 [-5.5, -1.4] | -1.3 [-4.2, 1.6] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3877 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8121 | 2.46 | 108 | 1.12 | 23% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 3729612 | 327750 | 11.38 |
| cuirassier | gunpowder | 12733421 | 1358850 | 9.37 |
| corsair | gunpowder | 29330003 | 3648400 | 8.04 |
| fusilier | gunpowder | 10538281 | 1513575 | 6.96 |
| grenadier | gunpowder | 11767870 | 1979400 | 5.95 |
| dragoon | gunpowder | 7394288 | 1259700 | 5.87 |
| field_surgeon | gunpowder | 2588021 | 915970 | 2.83 |



Bots: src/ai. 4000 matches, 168 ms per match on average.
