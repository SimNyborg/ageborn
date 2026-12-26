# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:45:13.292Z in 181.4 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["highlander"] |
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
| PASS | Win-rate delta, highlander (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 1.9 pts [-0.3, 4.2]; live 1.0 pts [-1.1, 3.2]; drop − live 0.9 pts [-2.2, 4.0] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| highlander | gunpowder | unit | common | corsair | 2000 | 51.9% | 1.9 [-0.3, 4.2] | 1.0 [-1.1, 3.2] | 0.9 [-2.2, 4.0] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3732 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 7103 | 2.52 | 103 | 1.08 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4224706 | 313800 | 13.46 |
| cuirassier | gunpowder | 22035678 | 2357400 | 9.35 |
| corsair | gunpowder | 16756979 | 2006300 | 8.35 |
| fusilier | gunpowder | 11083321 | 1540275 | 7.20 |
| highlander | gunpowder | 9055011 | 1397400 | 6.48 |
| grenadier | gunpowder | 12967594 | 2029500 | 6.39 |
| field_surgeon | gunpowder | 2899473 | 962280 | 3.01 |



Bots: src/ai. 4000 matches, 179 ms per match on average.
