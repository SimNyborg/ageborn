# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-25T13:08:55.430Z in 192.4 s by `tools/balance`.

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
| variant | holdback.powder_monkey+dispatch_rider |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, powder_monkey (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -3.9 pts [-6.1, -1.7]; live -11.0 pts [-13.2, -8.9]; drop − live 7.1 pts [4.0, 10.3] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| powder_monkey | gunpowder | unit | common | corsair | 2000 | 46.1% | -3.9 [-6.1, -1.7] | -11.0 [-13.2, -8.9] | 7.1 [4.0, 10.3] | 0.00 (live row 0.00) | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 4411 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8648 | 2.58 | 118 | 1.23 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 3102295 | 305700 | 10.15 |
| powder_monkey | gunpowder | 14353214 | 1661600 | 8.64 |
| cuirassier | gunpowder | 15453849 | 1854900 | 8.33 |
| corsair | gunpowder | 13646215 | 1789400 | 7.63 |
| fusilier | gunpowder | 15382394 | 2382150 | 6.46 |
| grenadier | gunpowder | 11780073 | 2182200 | 5.40 |
| field_surgeon | gunpowder | 2249091 | 1057100 | 2.13 |



Bots: src/ai. 4000 matches, 191 ms per match on average.
