# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:20:47.374Z in 190.3 s by `tools/balance`.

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
| contentHash | d20a3fe7 |
| cardFormat | w1.stone |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, beast_caller (stone epic unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 0.4 pts [-0.4, 1.3]; live 0.4 pts [-0.2, 1.1]; drop − live 0.0 pts [-1.0, 1.0] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| beast_caller | stone | unit | epic | drum_shaman | 2000 | 50.5% | 0.4 [-0.4, 1.3] | 0.4 [-0.2, 1.1] | 0.0 [-1.0, 1.0] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7469 | 2.19 | 87 | 0.90 | 27% |
| stampede | - | - | - | - | 17373 | 3.06 | 97 | 1.26 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 12135271 | 2519700 | 4.82 |
| rock_tosser | stone | 1264317 | 289050 | 4.37 |
| tuskback | stone | 10216196 | 2979900 | 3.43 |
| bonker | stone | 10932515 | 4058250 | 2.69 |
| angry_beehive | stone | 217546 | 87850 | 2.48 |
| pebbler | stone | 3970175 | 1692750 | 2.35 |
| drum_shaman | stone | 58437 | 81070 | 0.72 |
| beast_caller | stone | 7195 | 24400 | 0.29 |



Bots: src/ai. 4000 matches, 188 ms per match on average.
