# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:40:34.857Z in 178.6 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["powder_monkey"] |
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
| FAIL | Win-rate delta, powder_monkey (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -5.3 pts [-7.5, -3.1]; live -11.0 pts [-13.2, -8.9]; drop − live 5.7 pts [2.7, 8.8] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| powder_monkey | gunpowder | unit | common | corsair | 2000 | 44.7% | -5.3 [-7.5, -3.1] | -11.0 [-13.2, -8.9] | 5.7 [2.7, 8.8] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 4445 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 9001 | 2.47 | 113 | 1.17 | 19% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 2612735 | 274500 | 9.52 |
| powder_monkey | gunpowder | 16006119 | 1862650 | 8.59 |
| cuirassier | gunpowder | 15474771 | 1823550 | 8.49 |
| corsair | gunpowder | 15507576 | 2103200 | 7.37 |
| fusilier | gunpowder | 16545148 | 2252100 | 7.35 |
| grenadier | gunpowder | 12512180 | 2049900 | 6.10 |
| field_surgeon | gunpowder | 2313345 | 1019150 | 2.27 |



Bots: src/ai. 4000 matches, 177 ms per match on average.
