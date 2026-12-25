# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:46:40.073Z in 190.1 s by `tools/balance`.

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
| contentHash | 05253a87 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, dragoon (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.0 pts [-2.1, 2.0]; live -3.5 pts [-5.5, -1.4]; drop − live 3.5 pts [0.6, 6.3] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dragoon | gunpowder | unit | common | cuirassier | 2000 | 50.0% | -0.0 [-2.1, 2.0] | -3.5 [-5.5, -1.4] | 3.5 [0.6, 6.3] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 4179 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8322 | 2.48 | 108 | 1.12 | 22% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 3731129 | 333450 | 11.19 |
| cuirassier | gunpowder | 10768080 | 1209750 | 8.90 |
| corsair | gunpowder | 29926469 | 3730000 | 8.02 |
| fusilier | gunpowder | 10963984 | 1556775 | 7.04 |
| dragoon | gunpowder | 7966368 | 1360650 | 5.85 |
| grenadier | gunpowder | 11609922 | 2009800 | 5.78 |
| field_surgeon | gunpowder | 2640396 | 931920 | 2.83 |



Bots: src/ai. 4000 matches, 188 ms per match on average.
