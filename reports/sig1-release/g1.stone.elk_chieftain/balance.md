# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:41:33.811Z in 212.2 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["elk_chieftain"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 8222bb3c |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, elk_chieftain (stone legendary unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.3 pts [-1.9, 2.4]; live 9.5 pts [7.4, 11.6]; drop − live -9.2 pts [-12.3, -6.2] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| elk_chieftain | stone | unit | legendary | drum_shaman | 2000 | 50.3% | 0.3 [-1.9, 2.4] | 9.5 [7.4, 11.6] | -9.2 [-12.3, -6.2] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 8033 | 2.14 | 91 | 0.95 | 29% |
| stampede | - | - | - | - | 18441 | 3.14 | 103 | 1.33 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 11631092 | 2618100 | 4.44 |
| rock_tosser | stone | 913119 | 206550 | 4.42 |
| tuskback | stone | 7917612 | 2598750 | 3.05 |
| angry_beehive | stone | 725686 | 240800 | 3.01 |
| bonker | stone | 9233632 | 3716950 | 2.48 |
| pebbler | stone | 3900466 | 1710825 | 2.28 |
| elk_chieftain | stone | 2298589 | 1127700 | 2.04 |
| drum_shaman | stone | 54030 | 92730 | 0.58 |



Bots: src/ai. 4000 matches, 210 ms per match on average.
