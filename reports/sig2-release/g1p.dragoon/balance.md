# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-26T08:43:34.903Z in 159.5 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["dragoon"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8fd22de2 |
| variant | revert.dragoon |
| cardFormat | w1.gunpowder |
| liveRows | true |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, dragoon (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.8 pts [-2.8, 1.3]; live -3.5 pts [-5.5, -1.4]; drop − live 2.7 pts [-0.1, 5.5] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| dragoon | gunpowder | unit | common | cuirassier | 2000 | 49.3% | -0.8 [-2.8, 1.3] | -3.5 [-5.5, -1.4] | 2.7 [-0.1, 5.5] | 0.00 (live row 0.00) | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 4077 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 8118 | 2.47 | 106 | 1.11 | 23% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 3896369 | 328650 | 11.86 |
| cuirassier | gunpowder | 10820722 | 1211250 | 8.93 |
| corsair | gunpowder | 30231710 | 3722400 | 8.12 |
| fusilier | gunpowder | 10857241 | 1547325 | 7.02 |
| dragoon | gunpowder | 7995662 | 1340100 | 5.97 |
| grenadier | gunpowder | 11771007 | 1993900 | 5.90 |
| field_surgeon | gunpowder | 2652800 | 927740 | 2.86 |



Bots: src/ai. 4000 matches, 158 ms per match on average.
