# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2027-01-02T00:27:50.156Z in 266.8 s by `tools/balance`.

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
| contentHash | a6c6e5b2 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, wall_gunner (gunpowder rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 11.3 pts [9.3, 13.3]; live 12.7 pts [10.7, 14.6]; drop − live -1.4 pts [-4.2, 1.5] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wall_gunner | gunpowder | unit | rare | grenadier | 2000 | 61.3% | 11.3 [9.3, 13.3] | 12.7 [10.7, 14.6] | -1.4 [-4.2, 1.5] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3577 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8152 | 2.44 | 95 | 0.99 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4824202 | 380400 | 12.68 |
| cuirassier | gunpowder | 28227480 | 3250500 | 8.68 |
| corsair | gunpowder | 28105627 | 3786450 | 7.42 |
| fusilier | gunpowder | 10402506 | 1461900 | 7.12 |
| grenadier | gunpowder | 9339610 | 1382900 | 6.75 |
| wall_gunner | gunpowder | 589465 | 191700 | 3.07 |
| field_surgeon | gunpowder | 2248047 | 786390 | 2.86 |



Bots: src/ai. 4000 matches, 264 ms per match on average.
