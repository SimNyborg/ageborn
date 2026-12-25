# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T09:04:46.599Z in 201.8 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["blunderbuss"] |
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
| PASS | Win-rate delta, blunderbuss (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -5.2 pts [-7.4, -3.1]; live -5.2 pts [-7.4, -3.0]; drop − live -0.0 pts [-2.7, 2.7] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| blunderbuss | gunpowder | unit | common | fusilier | 2000 | 44.8% | -5.2 [-7.4, -3.1] | -5.2 [-7.4, -3.0] | -0.0 [-2.7, 2.7] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3197 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 6912 | 2.56 | 97 | 1.01 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4353092 | 323400 | 13.46 |
| cuirassier | gunpowder | 22610688 | 2314200 | 9.77 |
| fusilier | gunpowder | 6069617 | 680100 | 8.92 |
| corsair | gunpowder | 29827870 | 3658100 | 8.15 |
| grenadier | gunpowder | 11575614 | 1857300 | 6.23 |
| blunderbuss | gunpowder | 2046310 | 423750 | 4.83 |
| field_surgeon | gunpowder | 2530655 | 932800 | 2.71 |



Bots: src/ai. 4000 matches, 200 ms per match on average.
