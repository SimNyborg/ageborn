# Ageborn balance matrix (DESIGN A2.14), signatures drop 2

Generated 2027-01-02T00:00:09.114Z in 121.2 s by `tools/balance`.

**Checks:** 1 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["hydra"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | a6c6e5b2 |
| cardFormat | w1.bronze |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| FAIL | Win-rate delta, hydra (bronze legendary unit) | 95% CI within ±3 points | -3.6 pts [-5.7, -1.5] |  |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Spotting shots a match | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hydra | bronze | unit | legendary | standard_bearer | 2000 | 46.4% | -3.6 [-5.7, -1.5] | 0.00 | fail |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17899 | 3.05 | 103 | 1.33 | 16% |
| tidal_wave | - | - | - | - | 7930 | 2.20 | 93 | 0.96 | 29% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| archer_tower | bronze | 1151215 | 227250 | 5.07 |
| phalangite | bronze | 13331659 | 2655500 | 5.02 |
| sun_mirror | bronze | 1141359 | 276675 | 4.13 |
| war_chariot | bronze | 9276714 | 2487000 | 3.73 |
| hydra | bronze | 3186530 | 1117550 | 2.85 |
| hoplite | bronze | 9768410 | 3425900 | 2.85 |
| javelineer | bronze | 4828157 | 1889100 | 2.56 |
| standard_bearer | bronze | 74022 | 98010 | 0.76 |



Bots: src/ai. 2000 matches, 240 ms per match on average.
