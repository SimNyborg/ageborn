# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:34:34.938Z in 183.1 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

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
| contentHash | 05253a87 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, bronze_cannon (gunpowder epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -12.6 pts [-14.4, -10.8]; live -15.5 pts [-17.4, -13.6]; drop − live 2.9 pts [0.3, 5.6] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bronze_cannon | gunpowder | unit | epic | field_surgeon | 2000 | 37.4% | -12.6 [-14.4, -10.8] | -15.5 [-17.4, -13.6] | 2.9 [0.3, 5.6] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 4239 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8608 | 2.49 | 97 | 1.01 | 24% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 3876281 | 346050 | 11.20 |
| cuirassier | gunpowder | 21073615 | 2674950 | 7.88 |
| corsair | gunpowder | 29468137 | 4051450 | 7.27 |
| fusilier | gunpowder | 11759676 | 1726050 | 6.81 |
| grenadier | gunpowder | 13466873 | 2272800 | 5.93 |
| bronze_cannon | gunpowder | 187570 | 64000 | 2.93 |
| field_surgeon | gunpowder | 1494286 | 555170 | 2.69 |



Bots: src/ai. 4000 matches, 181 ms per match on average.
