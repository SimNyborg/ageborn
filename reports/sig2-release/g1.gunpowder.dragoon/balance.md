# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:09:52.623Z in 176.8 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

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
| contentHash | 36bf1238 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, dragoon (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 5.5 pts [3.4, 7.7]; live -3.9 pts [-5.9, -2.0]; drop − live 9.5 pts [6.7, 12.3] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dragoon | gunpowder | unit | common | cuirassier | 2000 | 55.5% | 5.5 [3.4, 7.7] | -3.9 [-5.9, -2.0] | 9.5 [6.7, 12.3] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 4269 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8520 | 2.53 | 109 | 1.14 | 21% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 3869898 | 342900 | 11.29 |
| cuirassier | gunpowder | 9453952 | 1027650 | 9.20 |
| corsair | gunpowder | 29683565 | 3820150 | 7.77 |
| dragoon | gunpowder | 10220161 | 1401900 | 7.29 |
| fusilier | gunpowder | 10647993 | 1490700 | 7.14 |
| grenadier | gunpowder | 11343853 | 2045900 | 5.54 |
| field_surgeon | gunpowder | 2780698 | 1007380 | 2.76 |



Bots: src/ai. 4000 matches, 175 ms per match on average.
