# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T12:49:51.896Z in 194.7 s by `tools/balance`.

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
| contentHash | 05253a87 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, wall_gunner (gunpowder rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 12.1 pts [10.1, 14.1]; live 14.6 pts [12.7, 16.6]; drop − live -2.5 pts [-5.4, 0.3] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wall_gunner | gunpowder | unit | rare | grenadier | 2000 | 62.1% | 12.1 [10.1, 14.1] | 14.6 [12.7, 16.6] | -2.5 [-5.4, 0.3] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3483 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8126 | 2.45 | 94 | 0.98 | 28% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4868125 | 379050 | 12.84 |
| cuirassier | gunpowder | 28146668 | 3256350 | 8.64 |
| corsair | gunpowder | 28313474 | 3781150 | 7.49 |
| fusilier | gunpowder | 10171164 | 1447950 | 7.02 |
| grenadier | gunpowder | 9337118 | 1400100 | 6.67 |
| wall_gunner | gunpowder | 601106 | 193700 | 3.10 |
| field_surgeon | gunpowder | 2220692 | 780120 | 2.85 |



Bots: src/ai. 4000 matches, 193 ms per match on average.
