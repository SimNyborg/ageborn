# Ageborn balance matrix (DESIGN A2.14), signatures drop 1

Generated 2026-12-25T08:41:58.938Z in 165.1 s by `tools/balance`.

**Checks:** 2 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| deck | 5 |
| pairsPerCard | 1000 |
| matchesPerCard | 2000 |
| mirrorMatchesPerFormat | 0 |
| cards | ["aulos_piper"] |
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
| PASS | Win-rate delta, aulos_piper (bronze rare unit) | estimate within ±3 points and its 95% CI within ±6, of 0 or of its live row (paired seeds) | -0.1 pts [-0.7, 0.5]; live 0.3 pts [-0.3, 0.9]; drop − live -0.4 pts [-1.2, 0.4] | passes against 0 |
| info | Damage per gold per card | reported, not gated | 8 cards, see table |  |

## Cards



| Card | Age | Kind | Rarity | Replaces | Matches | Win rate | Delta [95% CI] | Live row [95% CI] | Drop − live [95% CI] | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| aulos_piper | bronze | unit | rare | standard_bearer | 2000 | 49.9% | -0.1 [-0.7, 0.5] | 0.3 [-0.3, 0.9] | -0.4 [-1.2, 0.4] | pass |

## Powers



| Power | Budget (A2.9.6) | A2.9 damage per unit | vs Infantry | vs Heavy | Casts in matches | Enemies hit per cast | Value killed per cast | Value per gold | Casts that killed nothing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| chariot_rush | - | - | - | - | 17091 | 2.93 | 99 | 1.28 | 16% |
| tidal_wave | - | - | - | - | 7760 | 2.20 | 90 | 0.93 | 26% |

## Damage per gold (reported per age, not gated)



| Card | Age | Damage | Gold | Damage per gold |
| --- | --- | --- | --- | --- |
| phalangite | bronze | 13748739 | 2481700 | 5.54 |
| archer_tower | bronze | 1648371 | 303150 | 5.44 |
| war_chariot | bronze | 12841221 | 3014700 | 4.26 |
| hoplite | bronze | 12114181 | 3795500 | 3.19 |
| sun_mirror | bronze | 252956 | 89075 | 2.84 |
| javelineer | bronze | 4796033 | 1895100 | 2.53 |
| aulos_piper | bronze | 79360 | 80850 | 0.98 |
| standard_bearer | bronze | 74766 | 81510 | 0.92 |



Bots: src/ai. 4000 matches, 163 ms per match on average.
