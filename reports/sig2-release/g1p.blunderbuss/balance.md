# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:19:49.400Z in 202.7 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["blunderbuss"] |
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
| PASS | Win-rate delta, blunderbuss (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -7.9 pts [-10.1, -5.6]; live -6.8 pts [-8.9, -4.6]; drop − live -1.1 pts [-4.1, 1.9] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| blunderbuss | gunpowder | unit | common | fusilier | 2000 | 42.1% | -7.9 [-10.1, -5.6] | -6.8 [-8.9, -4.6] | -1.1 [-4.1, 1.9] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3448 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 7646 | 2.59 | 99 | 1.03 | 22% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4078117 | 329850 | 12.36 |
| cuirassier | gunpowder | 21713180 | 2199600 | 9.87 |
| fusilier | gunpowder | 6304960 | 672450 | 9.38 |
| corsair | gunpowder | 31249275 | 3844600 | 8.13 |
| grenadier | gunpowder | 11064842 | 1890200 | 5.85 |
| blunderbuss | gunpowder | 1931662 | 441300 | 4.38 |
| field_surgeon | gunpowder | 2509967 | 983840 | 2.55 |



Bots: src/ai. 4000 matches, 201 ms per match on average.
