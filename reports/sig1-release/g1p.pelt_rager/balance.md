# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:08:11.815Z in 206.9 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["pelt_rager"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | 01fd449e |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | Win-rate delta, pelt_rager (stone rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 8.9 pts [6.8, 10.9]; live 1.9 pts [-0.2, 4.0]; drop − live 7.0 pts [4.1, 9.8] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| pelt_rager | stone | unit | rare | bonker | 2000 | 58.9% | 8.9 [6.8, 10.9] | 1.9 [-0.2, 4.0] | 7.0 [4.1, 9.8] | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7870 | 2.10 | 84 | 0.87 | 29% |
| stampede | - | - | - | - | 18320 | 3.00 | 99 | 1.28 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12049177 | 2673000 | 4.51 |
| rock_tosser | stone | 1274200 | 302250 | 4.22 |
| tuskback | stone | 10409523 | 3044850 | 3.42 |
| pelt_rager | stone | 6630136 | 1995450 | 3.32 |
| angry_beehive | stone | 215881 | 86100 | 2.51 |
| bonker | stone | 5110940 | 2070450 | 2.47 |
| pebbler | stone | 4021210 | 1791825 | 2.24 |
| drum_shaman | stone | 103879 | 145310 | 0.71 |



Bots: src/ai. 4000 matches, 205 ms per match on average.
