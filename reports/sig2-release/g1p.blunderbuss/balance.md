# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:33:39.398Z in 153.6 s by `tools/balance`.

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
| contentHash | 8fd22de2 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, blunderbuss (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -6.3 pts [-8.5, -4.0]; live -5.2 pts [-7.4, -3.0]; drop − live -1.1 pts [-3.8, 1.7] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| blunderbuss | gunpowder | unit | common | fusilier | 2000 | 43.8% | -6.3 [-8.5, -4.0] | -5.2 [-7.4, -3.0] | -1.1 [-3.8, 1.7] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3549 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 7307 | 2.56 | 99 | 1.03 | 23% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4150648 | 315750 | 13.15 |
| cuirassier | gunpowder | 21385890 | 2325000 | 9.20 |
| fusilier | gunpowder | 6248232 | 693975 | 9.00 |
| corsair | gunpowder | 30344000 | 3702450 | 8.20 |
| grenadier | gunpowder | 12336510 | 1971300 | 6.26 |
| blunderbuss | gunpowder | 1960222 | 417075 | 4.70 |
| field_surgeon | gunpowder | 2654125 | 985270 | 2.69 |



Bots: src/ai. 4000 matches, 152 ms per match on average.
