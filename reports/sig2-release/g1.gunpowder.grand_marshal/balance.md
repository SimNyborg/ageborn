# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:41:29.915Z in 178.2 s by `tools/balance`.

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
| contentHash | f3b63269 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, grand_marshal (gunpowder legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -5.4 pts [-7.6, -3.2]; live -1.0 pts [-3.1, 1.2]; drop − live -4.5 pts [-7.3, -1.6] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| grand_marshal | gunpowder | unit | legendary | field_surgeon | 2000 | 44.6% | -5.4 [-7.6, -3.2] | -1.0 [-3.1, 1.2] | -4.5 [-7.3, -1.6] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 4955 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8580 | 2.43 | 101 | 1.05 | 24% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 5025042 | 452400 | 11.11 |
| cuirassier | gunpowder | 17912922 | 2364900 | 7.57 |
| grand_marshal | gunpowder | 8235315 | 1137850 | 7.24 |
| fusilier | gunpowder | 10711116 | 1596000 | 6.71 |
| corsair | gunpowder | 23380028 | 3562450 | 6.56 |
| grenadier | gunpowder | 13422178 | 2138100 | 6.28 |
| field_surgeon | gunpowder | 1267280 | 489720 | 2.59 |



Bots: src/ai. 4000 matches, 177 ms per match on average.
