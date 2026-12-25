# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T09:11:55.824Z in 191.8 s by `tools/balance`.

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
| variant | revert.dragoon |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, dragoon (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -4.0 pts [-6.1, -1.9]; live -3.5 pts [-5.5, -1.4]; drop − live -0.5 pts [-3.5, 2.4] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dragoon | gunpowder | unit | common | cuirassier | 2000 | 46.0% | -4.0 [-6.1, -1.9] | -3.5 [-5.5, -1.4] | -0.5 [-3.5, 2.4] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3993 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8115 | 2.47 | 107 | 1.12 | 23% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 3891486 | 330300 | 11.78 |
| cuirassier | gunpowder | 12585901 | 1349700 | 9.32 |
| corsair | gunpowder | 29352825 | 3630750 | 8.08 |
| fusilier | gunpowder | 10589924 | 1518000 | 6.98 |
| grenadier | gunpowder | 12066013 | 1993700 | 6.05 |
| dragoon | gunpowder | 7576084 | 1255950 | 6.03 |
| field_surgeon | gunpowder | 2633332 | 928620 | 2.84 |



Bots: src/ai. 4000 matches, 190 ms per match on average.
