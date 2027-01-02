# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2027-01-01T23:58:29.897Z in 97.3 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["mammoth_matriarch"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | a6c6e5b2 |
| cardFormat | w1.stone |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| FAIL | Win-rate delta, mammoth_matriarch (stone legendary unit) | 95% CI within ±3 points | 45.3 pts [44.4, 46.2] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mammoth_matriarch | stone | unit | legendary | drum_shaman | 2000 | 95.3% | 45.3 [44.4, 46.2] | 0.00 | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| rockslide | - | - | - | - | 4962 | 2.11 | 81 | 0.84 | 32% |
| stampede | - | - | - | - | 11797 | 2.89 | 100 | 1.30 | 17% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| mammoth_matriarch | stone | 9688008 | 805000 | 12.03 |
| rock_tosser | stone | 1010508 | 186000 | 5.43 |
| spear_hunter | stone | 8030001 | 1919900 | 4.18 |
| angry_beehive | stone | 653295 | 207725 | 3.14 |
| tuskback | stone | 6232553 | 2017800 | 3.09 |
| bonker | stone | 8272838 | 3126100 | 2.65 |
| pebbler | stone | 3370300 | 1477125 | 2.28 |
| drum_shaman | stone | 19464 | 51590 | 0.38 |



Bots: src/ai. 2000 matches, 192 ms per match on average.
