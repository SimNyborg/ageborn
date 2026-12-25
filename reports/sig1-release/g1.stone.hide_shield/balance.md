# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:05:18.543Z in 175.7 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["hide_shield"] |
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
| PASS | Win-rate delta, hide_shield (stone common unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.8 pts [-2.9, 1.3]; live 6.9 pts [4.7, 9.0]; drop − live -7.6 pts [-10.5, -4.8] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hide_shield | stone | unit | common | bonker | 2000 | 49.2% | -0.8 [-2.9, 1.3] | 6.9 [4.7, 9.0] | -7.6 [-10.5, -4.8] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 7628 | 2.20 | 88 | 0.92 | 28% |
| stampede | - | - | - | - | 18254 | 3.12 | 98 | 1.28 | 16% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| spear_hunter | stone | 11914468 | 2396200 | 4.97 |
| rock_tosser | stone | 1289362 | 282900 | 4.56 |
| tuskback | stone | 11174992 | 3082950 | 3.62 |
| bonker | stone | 6922266 | 2255700 | 3.07 |
| angry_beehive | stone | 202712 | 81550 | 2.49 |
| pebbler | stone | 4409237 | 1801275 | 2.45 |
| hide_shield | stone | 4279297 | 1802900 | 2.37 |
| drum_shaman | stone | 96336 | 125290 | 0.77 |



Bots: src/ai. 4000 matches, 174 ms per match on average.
