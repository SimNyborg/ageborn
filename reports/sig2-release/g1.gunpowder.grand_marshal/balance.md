# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:16:05.864Z in 221.0 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["grand_marshal"] |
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
| PASS | Win-rate delta, grand_marshal (gunpowder legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.1 pts [-4.3, 0.1]; live 1.2 pts [-1.0, 3.5]; drop − live -3.4 pts [-6.4, -0.3] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| grand_marshal | gunpowder | unit | legendary | field_surgeon | 2000 | 47.9% | -2.1 [-4.3, 0.1] | 1.2 [-1.0, 3.5] | -3.4 [-6.4, -0.3] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 5314 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 9028 | 2.49 | 103 | 1.07 | 22% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4954121 | 478050 | 10.36 |
| cuirassier | gunpowder | 15919279 | 2179050 | 7.31 |
| grand_marshal | gunpowder | 8496842 | 1185800 | 7.17 |
| fusilier | gunpowder | 10610819 | 1588875 | 6.68 |
| corsair | gunpowder | 24604624 | 3685000 | 6.68 |
| grenadier | gunpowder | 13164616 | 2255200 | 5.84 |
| field_surgeon | gunpowder | 1206769 | 481690 | 2.51 |



Bots: src/ai. 4000 matches, 219 ms per match on average.
