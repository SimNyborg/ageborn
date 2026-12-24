# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:06:48.055Z in 183.2 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["voltigeurs"] |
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
| FAIL | Win-rate delta, voltigeurs (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 4.2 pts [2.0, 6.5]; live -6.2 pts [-8.4, -4.0]; drop − live 10.5 pts [7.4, 13.6] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| voltigeurs | gunpowder | unit | common | fusilier | 2000 | 54.3% | 4.2 [2.0, 6.5] | -6.2 [-8.4, -4.0] | 10.5 [7.4, 13.6] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3746 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 7648 | 2.62 | 111 | 1.15 | 22% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4188586 | 319050 | 13.13 |
| cuirassier | gunpowder | 22266079 | 2356200 | 9.45 |
| corsair | gunpowder | 29232443 | 3681900 | 7.94 |
| fusilier | gunpowder | 5300740 | 725325 | 7.31 |
| grenadier | gunpowder | 11660603 | 1967100 | 5.93 |
| field_surgeon | gunpowder | 2356680 | 892100 | 2.64 |
| voltigeurs | gunpowder | 4520173 | 2044125 | 2.21 |



Bots: src/ai. 4000 matches, 181 ms per match on average.
