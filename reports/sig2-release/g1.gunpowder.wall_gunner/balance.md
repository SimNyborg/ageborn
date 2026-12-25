# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:38:27.171Z in 181.4 s by `tools/balance`.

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
| contentHash | f3b63269 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, wall_gunner (gunpowder rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 13.9 pts [12.0, 15.9]; live 14.6 pts [12.7, 16.6]; drop − live -0.7 pts [-3.4, 2.0] | passes against its live row |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wall_gunner | gunpowder | unit | rare | grenadier | 2000 | 64.0% | 13.9 [12.0, 15.9] | 14.6 [12.7, 16.6] | -0.7 [-3.4, 2.0] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3342 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8034 | 2.47 | 94 | 0.98 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4867173 | 386550 | 12.59 |
| cuirassier | gunpowder | 30243529 | 3354150 | 9.02 |
| corsair | gunpowder | 27401782 | 3652400 | 7.50 |
| fusilier | gunpowder | 9799982 | 1400850 | 7.00 |
| grenadier | gunpowder | 8947743 | 1330400 | 6.73 |
| wall_gunner | gunpowder | 642003 | 195200 | 3.29 |
| field_surgeon | gunpowder | 2182233 | 760540 | 2.87 |



Bots: src/ai. 4000 matches, 180 ms per match on average.
