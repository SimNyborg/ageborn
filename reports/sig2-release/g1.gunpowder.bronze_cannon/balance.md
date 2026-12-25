# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:23:57.649Z in 187.2 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["bronze_cannon"] |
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
| FAIL | Win-rate delta, bronze_cannon (gunpowder epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -12.0 pts [-13.9, -10.1]; live -15.5 pts [-17.4, -13.6]; drop − live 3.5 pts [0.8, 6.2] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bronze_cannon | gunpowder | unit | epic | field_surgeon | 2000 | 38.0% | -12.0 [-13.9, -10.1] | -15.5 [-17.4, -13.6] | 3.5 [0.8, 6.2] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 4178 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8661 | 2.49 | 97 | 1.01 | 24% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 3973760 | 351750 | 11.30 |
| cuirassier | gunpowder | 23046994 | 2777550 | 8.30 |
| corsair | gunpowder | 28397084 | 3927550 | 7.23 |
| fusilier | gunpowder | 11575777 | 1700925 | 6.81 |
| grenadier | gunpowder | 13201929 | 2203300 | 5.99 |
| field_surgeon | gunpowder | 1450529 | 541860 | 2.68 |
| bronze_cannon | gunpowder | 171519 | 70600 | 2.43 |



Bots: src/ai. 4000 matches, 185 ms per match on average.
