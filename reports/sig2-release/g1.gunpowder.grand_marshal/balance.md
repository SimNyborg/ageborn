# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:57:36.467Z in 197.3 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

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
| contentHash | 8fd22de2 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, grand_marshal (gunpowder legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -3.4 pts [-5.6, -1.2]; live -1.0 pts [-3.1, 1.2]; drop − live -2.4 pts [-5.3, 0.4] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| grand_marshal | gunpowder | unit | legendary | field_surgeon | 2000 | 46.6% | -3.4 [-5.6, -1.2] | -1.0 [-3.1, 1.2] | -2.4 [-5.3, 0.4] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 5318 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8707 | 2.49 | 105 | 1.09 | 22% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4884226 | 456750 | 10.69 |
| grand_marshal | gunpowder | 8569477 | 1183350 | 7.24 |
| cuirassier | gunpowder | 16061193 | 2263500 | 7.10 |
| fusilier | gunpowder | 11117303 | 1637325 | 6.79 |
| corsair | gunpowder | 23584704 | 3589700 | 6.57 |
| grenadier | gunpowder | 13541861 | 2223300 | 6.09 |
| field_surgeon | gunpowder | 1295295 | 507540 | 2.55 |



Bots: src/ai. 4000 matches, 195 ms per match on average.
