# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:12:50.922Z in 193.3 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["wall_gunner"] |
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
| PASS | Win-rate delta, wall_gunner (gunpowder rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 11.4 pts [9.4, 13.4]; live 11.0 pts [9.1, 12.9]; drop − live 0.4 pts [-2.4, 3.3] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wall_gunner | gunpowder | unit | rare | grenadier | 2000 | 61.4% | 11.4 [9.4, 13.4] | 11.0 [9.1, 12.9] | 0.4 [-2.4, 3.3] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3579 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8657 | 2.50 | 101 | 1.05 | 23% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4631344 | 385950 | 12.00 |
| cuirassier | gunpowder | 27107484 | 2980350 | 9.10 |
| corsair | gunpowder | 30151280 | 3955300 | 7.62 |
| fusilier | gunpowder | 9656470 | 1394475 | 6.92 |
| grenadier | gunpowder | 8137145 | 1320100 | 6.16 |
| wall_gunner | gunpowder | 1323785 | 336700 | 3.93 |
| field_surgeon | gunpowder | 2106451 | 782980 | 2.69 |



Bots: src/ai. 4000 matches, 191 ms per match on average.
