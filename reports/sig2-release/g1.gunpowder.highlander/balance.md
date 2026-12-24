# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2026-12-24T23:00:53.881Z in 183.6 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["highlander"] |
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
| FAIL | Win-rate delta, highlander (gunpowder common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -4.4 pts [-6.5, -2.4]; live 3.5 pts [1.5, 5.5]; drop − live -8.0 pts [-10.8, -5.1] |  |
| info | Damage per gold per card | reported, not gated | 7 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| highlander | gunpowder | unit | common | corsair | 2000 | 45.5% | -4.4 [-6.5, -2.4] | 3.5 [1.5, 5.5] | -8.0 [-10.8, -5.1] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| smoke_screen | - | - | - | - | 3660 | 0.00 | 0 | 0.00 | 100% |
| volley_fire | - | - | - | - | 7459 | 2.50 | 96 | 1.00 | 25% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| swivel_gun | gunpowder | 4056817 | 311100 | 13.04 |
| cuirassier | gunpowder | 21103807 | 2237700 | 9.43 |
| corsair | gunpowder | 20746051 | 2262400 | 9.17 |
| fusilier | gunpowder | 10135904 | 1394775 | 7.27 |
| highlander | gunpowder | 10899615 | 1624550 | 6.71 |
| grenadier | gunpowder | 11934071 | 1934200 | 6.17 |
| field_surgeon | gunpowder | 2588477 | 915310 | 2.83 |



Bots: src/ai. 4000 matches, 182 ms per match on average.
