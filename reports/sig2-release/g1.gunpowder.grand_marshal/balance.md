# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:53:08.063Z in 187.2 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["grand_marshal"] |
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
| FAIL | Win-rate delta, grand_marshal (gunpowder legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -4.7 pts [-6.9, -2.5]; live -1.0 pts [-3.1, 1.2]; drop − live -3.8 pts [-6.7, -0.9] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| grand_marshal | gunpowder | unit | legendary | field_surgeon | 2000 | 45.3% | -4.7 [-6.9, -2.5] | -1.0 [-3.1, 1.2] | -3.8 [-6.7, -0.9] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 5345 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8740 | 2.48 | 104 | 1.08 | 23% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4877086 | 455400 | 10.71 |
| grand_marshal | gunpowder | 8610805 | 1187200 | 7.25 |
| cuirassier | gunpowder | 16204260 | 2288550 | 7.08 |
| fusilier | gunpowder | 10925860 | 1617525 | 6.75 |
| corsair | gunpowder | 23581291 | 3616550 | 6.52 |
| grenadier | gunpowder | 13781209 | 2224300 | 6.20 |
| field_surgeon | gunpowder | 1338542 | 506000 | 2.65 |



Bots: src/ai. 4000 matches, 185 ms per match on average.
