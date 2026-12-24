# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:38:04.490Z in 207.7 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["beast_caller"] |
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
| PASS | Win-rate delta, beast_caller (stone epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.0 pts [-0.8, 0.9]; live 0.4 pts [-0.2, 1.1]; drop − live -0.4 pts [-1.5, 0.7] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| beast_caller | stone | unit | epic | drum_shaman | 2000 | 50.0% | 0.0 [-0.8, 0.9] | 0.4 [-0.2, 1.1] | -0.4 [-1.5, 0.7] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7475 | 2.16 | 85 | 0.89 | 27% |
| stampede | - | - | - | - | 17525 | 3.05 | 98 | 1.27 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12204454 | 2557000 | 4.77 |
| rock_tosser | stone | 1296654 | 290850 | 4.46 |
| tuskback | stone | 10185116 | 2991450 | 3.40 |
| bonker | stone | 10964473 | 4093950 | 2.68 |
| pebbler | stone | 3980299 | 1702050 | 2.34 |
| angry_beehive | stone | 191806 | 83125 | 2.31 |
| drum_shaman | stone | 66795 | 77440 | 0.86 |
| beast_caller | stone | 3625 | 20600 | 0.18 |



Bots: src/ai. 4000 matches, 206 ms per match on average.
