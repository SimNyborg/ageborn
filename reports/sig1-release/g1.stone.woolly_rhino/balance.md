# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T15:30:28.369Z in 220.7 s by `tools/balance`.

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
| contentHash | 8222bb3c |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, woolly_rhino (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -2.0 pts [-4.1, 0.1]; live 1.6 pts [-0.5, 3.7]; drop − live -3.6 pts [-6.5, -0.7] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| woolly_rhino | stone | unit | common | tuskback | 2000 | 48.0% | -2.0 [-4.1, 0.1] | 1.6 [-0.5, 3.7] | -3.6 [-6.5, -0.7] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7878 | 2.16 | 87 | 0.90 | 28% |
| stampede | - | - | - | - | 17873 | 3.05 | 97 | 1.26 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12881011 | 2718400 | 4.74 |
| rock_tosser | stone | 1264440 | 282450 | 4.48 |
| tuskback | stone | 5105221 | 1479750 | 3.45 |
| bonker | stone | 10745077 | 3967300 | 2.71 |
| woolly_rhino | stone | 3609496 | 1515000 | 2.38 |
| pebbler | stone | 3949071 | 1694925 | 2.33 |
| angry_beehive | stone | 191662 | 86625 | 2.21 |
| drum_shaman | stone | 126329 | 154440 | 0.82 |



Bots: src/ai. 4000 matches, 219 ms per match on average.
