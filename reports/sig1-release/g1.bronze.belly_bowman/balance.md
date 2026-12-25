# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:39:11.592Z in 166.0 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["belly_bowman"] |
| tier | 5 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| ciBound | 3 |
| contentHash | d20a3fe7 |
| cardFormat | w1.bronze |
| liveRows | true |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | Win-rate delta, belly_bowman (bronze rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | 2.7 pts [0.6, 4.8]; live 1.5 pts [-0.5, 3.6]; drop − live 1.1 pts [-1.8, 4.1] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| belly_bowman | bronze | unit | rare | phalangite | 2000 | 52.7% | 2.7 [0.6, 4.8] | 1.5 [-0.5, 3.6] | 1.1 [-1.8, 4.1] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 16460 | 3.04 | 91 | 1.18 | 19% |
| tidal_wave | - | - | - | - | 7745 | 2.25 | 91 | 0.95 | 27% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| belly_bowman | bronze | 9244947 | 1441000 | 6.42 |
| phalangite | bronze | 7752039 | 1370100 | 5.66 |
| archer_tower | bronze | 1586429 | 295650 | 5.37 |
| war_chariot | bronze | 11601409 | 3034950 | 3.82 |
| hoplite | bronze | 13169369 | 4150400 | 3.17 |
| sun_mirror | bronze | 265762 | 91875 | 2.89 |
| javelineer | bronze | 3559326 | 1405500 | 2.53 |
| standard_bearer | bronze | 145823 | 173580 | 0.84 |



Bots: src/ai. 4000 matches, 164 ms per match on average.
