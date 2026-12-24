# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T22:58:00.735Z in 171.8 s by `tools/balance`.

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
| contentHash | 36bf1238 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, bronze_cannon (gunpowder epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -10.9 pts [-12.9, -9.0]; live -14.9 pts [-16.9, -12.8]; drop − live 3.9 pts [1.0, 6.8] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| bronze_cannon | gunpowder | unit | epic | field_surgeon | 2000 | 39.0% | -10.9 [-12.9, -9.0] | -14.9 [-16.9, -12.8] | 3.9 [1.0, 6.8] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 4188 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8882 | 2.51 | 101 | 1.05 | 21% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 3901099 | 349200 | 11.17 |
| cuirassier | gunpowder | 22041596 | 2521800 | 8.74 |
| corsair | gunpowder | 30694977 | 4162950 | 7.37 |
| fusilier | gunpowder | 10641059 | 1583775 | 6.72 |
| grenadier | gunpowder | 12454865 | 2199000 | 5.66 |
| bronze_cannon | gunpowder | 303949 | 109800 | 2.77 |
| field_surgeon | gunpowder | 1506935 | 583000 | 2.58 |



Bots: src/ai. 4000 matches, 170 ms per match on average.
