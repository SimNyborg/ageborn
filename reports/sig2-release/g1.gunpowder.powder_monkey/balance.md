# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T08:30:03.842Z in 165.4 s by `tools/balance`.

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
| contentHash | f3b63269 |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, powder_monkey (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -7.1 pts [-9.2, -5.0]; live -11.0 pts [-13.2, -8.9]; drop − live 4.0 pts [0.9, 7.0] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| powder_monkey | gunpowder | unit | common | corsair | 2000 | 42.9% | -7.1 [-9.2, -5.0] | -11.0 [-13.2, -8.9] | 4.0 [0.9, 7.0] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 4287 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 9015 | 2.45 | 112 | 1.17 | 19% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 2591049 | 282600 | 9.17 |
| cuirassier | gunpowder | 16735850 | 1900200 | 8.81 |
| powder_monkey | gunpowder | 15353788 | 1824700 | 8.41 |
| corsair | gunpowder | 14904127 | 2007700 | 7.42 |
| fusilier | gunpowder | 16260083 | 2246475 | 7.24 |
| grenadier | gunpowder | 12796701 | 2028700 | 6.31 |
| field_surgeon | gunpowder | 2266301 | 1004080 | 2.26 |



Bots: src/ai. 4000 matches, 164 ms per match on average.
