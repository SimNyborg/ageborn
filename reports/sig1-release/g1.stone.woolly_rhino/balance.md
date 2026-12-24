# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:08:23.417Z in 127.4 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["woolly_rhino"] |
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
| PASS | Win-rate delta, woolly_rhino (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -1.2 pts [-3.2, 0.9]; live 1.6 pts [-0.5, 3.7]; drop − live -2.8 pts [-5.7, 0.1] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| woolly_rhino | stone | unit | common | tuskback | 2000 | 48.9% | -1.2 [-3.2, 0.9] | 1.6 [-0.5, 3.7] | -2.8 [-5.7, 0.1] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7882 | 2.16 | 86 | 0.90 | 28% |
| stampede | - | - | - | - | 17838 | 3.06 | 97 | 1.27 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12835166 | 2710700 | 4.74 |
| rock_tosser | stone | 1265782 | 282900 | 4.47 |
| tuskback | stone | 5042301 | 1465050 | 3.44 |
| bonker | stone | 10801132 | 3975900 | 2.72 |
| woolly_rhino | stone | 3619266 | 1512150 | 2.39 |
| pebbler | stone | 3961692 | 1706175 | 2.32 |
| angry_beehive | stone | 191144 | 87325 | 2.19 |
| drum_shaman | stone | 128002 | 156530 | 0.82 |



Bots: src/ai. 4000 matches, 126 ms per match on average.
