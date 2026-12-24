# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:03:58.936Z in 167.8 s by `tools/balance`.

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
| contentHash | 36bf1238 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, powder_monkey (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -39.2 pts [-40.6, -37.8]; live -9.8 pts [-12.0, -7.6]; drop − live -29.4 pts [-31.9, -26.8] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| powder_monkey | gunpowder | unit | common | corsair | 2000 | 10.8% | -39.2 [-40.6, -37.8] | -9.8 [-12.0, -7.6] | -29.4 [-31.9, -26.8] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 2979 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 7996 | 2.48 | 111 | 1.16 | 18% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4735354 | 327150 | 14.47 |
| cuirassier | gunpowder | 21490035 | 1927500 | 11.15 |
| corsair | gunpowder | 14360690 | 1451350 | 9.89 |
| fusilier | gunpowder | 10143545 | 1241925 | 8.17 |
| grenadier | gunpowder | 8775408 | 1549500 | 5.66 |
| powder_monkey | gunpowder | 12701268 | 2264700 | 5.61 |
| field_surgeon | gunpowder | 2037512 | 784960 | 2.60 |



Bots: src/ai. 4000 matches, 166 ms per match on average.
