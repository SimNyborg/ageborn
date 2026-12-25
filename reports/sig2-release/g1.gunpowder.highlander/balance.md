# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:27:06.252Z in 176.2 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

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
| contentHash | f3b63269 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, highlander (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 6.5 pts [4.4, 8.6]; live 1.0 pts [-1.1, 3.2]; drop − live 5.5 pts [2.6, 8.4] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| highlander | gunpowder | unit | common | corsair | 2000 | 56.5% | 6.5 [4.4, 8.6] | 1.0 [-1.1, 3.2] | 5.5 [2.6, 8.4] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3580 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 6859 | 2.51 | 100 | 1.04 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4312101 | 317700 | 13.57 |
| cuirassier | gunpowder | 23704981 | 2439150 | 9.72 |
| corsair | gunpowder | 15826844 | 1990500 | 7.95 |
| fusilier | gunpowder | 10863717 | 1458225 | 7.45 |
| highlander | gunpowder | 9622134 | 1330950 | 7.23 |
| grenadier | gunpowder | 12742346 | 1938800 | 6.57 |
| field_surgeon | gunpowder | 2845000 | 914430 | 3.11 |



Bots: src/ai. 4000 matches, 175 ms per match on average.
