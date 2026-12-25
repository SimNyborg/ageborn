# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:43:35.008Z in 183.7 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["voltigeurs"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 05253a87 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, voltigeurs (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.3 pts [-4.5, -0.0]; live -1.3 pts [-3.5, 0.9]; drop − live -0.9 pts [-4.0, 2.1] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| voltigeurs | gunpowder | unit | common | fusilier | 2000 | 47.8% | -2.3 [-4.5, -0.0] | -1.3 [-3.5, 0.9] | -0.9 [-4.0, 2.1] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3681 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 7584 | 2.59 | 107 | 1.12 | 23% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4152675 | 320850 | 12.94 |
| cuirassier | gunpowder | 21925375 | 2424000 | 9.05 |
| corsair | gunpowder | 29557348 | 3685700 | 8.02 |
| fusilier | gunpowder | 5813802 | 783450 | 7.42 |
| grenadier | gunpowder | 12681746 | 2013900 | 6.30 |
| field_surgeon | gunpowder | 2714087 | 991100 | 2.74 |
| voltigeurs | gunpowder | 2943217 | 1563975 | 1.88 |



Bots: src/ai. 4000 matches, 182 ms per match on average.
