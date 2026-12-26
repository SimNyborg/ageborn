# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T13:35:39.051Z in 898.3 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["powder_monkey"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 3 |
| ciBound | 3 |
| contentHash | 05253a87+hb-d1rows |
| variant | holdback.powder_monkey+dispatch_rider |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, powder_monkey (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -15.3 pts [-17.4, -13.3]; live -11.0 pts [-13.2, -8.9]; drop − live -4.3 pts [-6.9, -1.7] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| powder_monkey | gunpowder | unit | common | corsair | 2000 | 34.7% | -15.3 [-17.4, -13.3] | -11.0 [-13.2, -8.9] | -4.3 [-6.9, -1.7] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3532 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 7476 | 2.43 | 104 | 1.08 | 23% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 3855697 | 308700 | 12.49 |
| corsair | gunpowder | 14177252 | 1555450 | 9.11 |
| cuirassier | gunpowder | 19861525 | 2259450 | 8.79 |
| powder_monkey | gunpowder | 18496466 | 2189300 | 8.45 |
| fusilier | gunpowder | 9227278 | 1480800 | 6.23 |
| grenadier | gunpowder | 11285803 | 1903600 | 5.93 |
| field_surgeon | gunpowder | 2802557 | 942040 | 2.97 |



Bots: src/ai. 4000 matches, 663 ms per match on average.
