# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:32:50.613Z in 163.7 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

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
| contentHash | f3b63269 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, voltigeurs (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 7.9 pts [5.7, 10.1]; live -1.3 pts [-3.5, 0.9]; drop − live 9.2 pts [6.2, 12.1] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| voltigeurs | gunpowder | unit | common | fusilier | 2000 | 57.9% | 7.9 [5.7, 10.1] | -1.3 [-3.5, 0.9] | 9.2 [6.2, 12.1] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3430 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 6843 | 2.57 | 106 | 1.10 | 24% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4176095 | 315000 | 13.26 |
| cuirassier | gunpowder | 23308598 | 2426850 | 9.60 |
| corsair | gunpowder | 27565887 | 3455350 | 7.98 |
| fusilier | gunpowder | 5098823 | 747150 | 6.82 |
| grenadier | gunpowder | 12160728 | 1898100 | 6.41 |
| field_surgeon | gunpowder | 2566588 | 918060 | 2.80 |
| voltigeurs | gunpowder | 3570496 | 1666800 | 2.14 |



Bots: src/ai. 4000 matches, 162 ms per match on average.
