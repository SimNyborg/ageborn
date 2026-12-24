# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:04:14.470Z in 125.3 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["torch_runner"] |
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
| PASS | Win-rate delta, torch_runner (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 2.1 pts [-0.0, 4.3]; live 14.5 pts [12.4, 16.7]; drop − live -12.4 pts [-15.3, -9.5] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| torch_runner | stone | unit | common | bonker | 2000 | 52.1% | 2.1 [-0.0, 4.3] | 14.5 [12.4, 16.7] | -12.4 [-15.3, -9.5] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 8300 | 2.07 | 102 | 1.06 | 21% |
| stampede | - | - | - | - | 20397 | 2.82 | 130 | 1.69 | 10% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 8919031 | 2109700 | 4.23 |
| rock_tosser | stone | 864755 | 252150 | 3.43 |
| tuskback | stone | 7285018 | 2309250 | 3.15 |
| bonker | stone | 5044809 | 1613250 | 3.13 |
| torch_runner | stone | 6303859 | 2095850 | 3.01 |
| pebbler | stone | 6399832 | 3262350 | 1.96 |
| angry_beehive | stone | 133906 | 73150 | 1.83 |
| drum_shaman | stone | 88187 | 134200 | 0.66 |



Bots: src/ai. 4000 matches, 124 ms per match on average.
