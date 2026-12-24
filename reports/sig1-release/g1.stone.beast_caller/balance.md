# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-24T09:12:43.131Z in 117.6 s by `tools/balance`.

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
| contentHash | 01fd449e |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, beast_caller (stone epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.3 pts [-1.1, 0.6]; live 0.4 pts [-0.2, 1.1]; drop − live -0.7 pts [-1.7, 0.3] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| beast_caller | stone | unit | epic | drum_shaman | 2000 | 49.8% | -0.3 [-1.1, 0.6] | 0.4 [-0.2, 1.1] | -0.7 [-1.7, 0.3] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7445 | 2.17 | 86 | 0.89 | 27% |
| stampede | - | - | - | - | 17473 | 3.05 | 97 | 1.27 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12227928 | 2560300 | 4.78 |
| rock_tosser | stone | 1302664 | 291000 | 4.48 |
| tuskback | stone | 10118927 | 2972700 | 3.40 |
| bonker | stone | 11020464 | 4098150 | 2.69 |
| pebbler | stone | 4018941 | 1701000 | 2.36 |
| angry_beehive | stone | 192607 | 81550 | 2.36 |
| drum_shaman | stone | 66039 | 76890 | 0.86 |
| beast_caller | stone | 3540 | 18600 | 0.19 |



Bots: src/ai. 4000 matches, 116 ms per match on average.
