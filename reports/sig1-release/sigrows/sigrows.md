# Signature rows: the new-player raid report and the Heavy share (DESIGN A18.17.12, A18.17.14 G8), signatures drop 1

Generated 2026-12-24T09:52:12.687Z in 657.7 s by `tools/sigrows`.

**Checks:** 1 pass, 0 fail, 0 skipped, 13 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| shortSeeds | 20 |
| tiers | [2,3,4] |
| levelSeeds | 10 |
| regions | ["stone","bronze"] |
| mirrorMatches | 400 |
| wpRegions | ["bronze","medieval"] |
| wpLevels | 3 |
| wpSeeds | 200 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| contentHash | 01fd449e |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 7080 |  |
| info | Raids > 30% of the loser's base damage: Short War vs tier 2 (the Generals' War Plans) | reported, not gated | 7.5% [5.2, 10.7] of 359 matches; mean raid share 6.6% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: Short War vs tier 3 (the Generals' War Plans) | reported, not gated | 3.3% [1.9, 5.8] of 359 matches; mean raid share 3.0% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: Short War vs tier 4 (the Generals' War Plans) | reported, not gated | 2.2% [1.1, 4.3] of 360 matches; mean raid share 2.2% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: War Path stone levels (Normal) | reported, not gated | 5.0% [2.8, 9.0] of 199 matches; mean raid share 3.9% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: War Path bronze levels (Normal) | reported, not gated | 3.5% [1.7, 7.0] of 200 matches; mean raid share 2.6% | A18.17.12: reported; the hold-back order is the lever |
| info | War Path wp.bronze.l01 (w1.bronze, pip at tier 0): the new player's win rate, drop against live | reported, not gated | drop 96.4% [94.1, 97.8]; live 98.3% [96.4, 99.1]; drop − live -1.9 pts [-4.0, 0.3] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.bronze.l02 (w2.stone, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 63.0% [58.2, 67.6]; live 64.0% [59.2, 68.6]; drop − live -1.0 pts [-7.0, 5.0] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.bronze.l03 (w2.stone, moss at tier 1): the new player's win rate, drop against live | reported, not gated | drop 24.4% [20.4, 28.8]; live 48.4% [43.5, 53.3]; drop − live -24.0 pts [-30.4, -17.6] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 42.4% [37.6, 47.3]; live 45.4% [40.6, 50.3]; drop − live -3.0 pts [-8.6, 2.6] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2): the new player's win rate, drop against live | reported, not gated | drop 77.0% [72.6, 80.9]; live 88.9% [85.4, 91.6]; drop − live -11.9 pts [-17.0, -6.7] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.medieval.l03 (w2.bronze, moss at tier 2): the new player's win rate, drop against live | reported, not gated | drop 26.6% [22.5, 31.2]; live 46.0% [41.2, 50.9]; drop − live -19.4 pts [-26.1, -12.7] | reported (review 9b, PLAN 10.2) |
| info | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | 27.9% over 400 matches | G8: reported (28.5-31.2% before the drop) |
| info | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | 30.4% over 398 matches | G8: reported (28.5-31.2% before the drop) |

## Notes

- War Path levels play without their modifiers and boss bases; the stand-in plays at the level's bot level.

## New-player raid report (A18.17.12)



| Set | Matches | Judged | Raids > 30% [95% CI] | Mean raid share |
| --- | --- | --- | --- | --- |
| Short War vs tier 2 (the Generals' War Plans) | 360 | 359 | 7.5% [5.2, 10.7] | 6.6% |
| Short War vs tier 3 (the Generals' War Plans) | 360 | 359 | 3.3% [1.9, 5.8] | 3.0% |
| Short War vs tier 4 (the Generals' War Plans) | 360 | 360 | 2.2% [1.1, 4.3] | 2.2% |
| War Path stone levels (Normal) | 200 | 199 | 5.0% [2.8, 9.0] | 3.9% |
| War Path bronze levels (Normal) | 200 | 200 | 3.5% [1.7, 7.0] | 2.6% |



## The War Path's early levels, drop against live (review 9b, reported)



| Level | Window | General (tier) | Matches a content | Drop [95% CI] | Live [95% CI] | Drop − live [95% CI] |
| --- | --- | --- | --- | --- | --- | --- |
| wp.bronze.l01 | w1.bronze | pip (0) | 400 | 96.4% [94.1, 97.8] | 98.3% [96.4, 99.1] | -1.9 pts [-4.0, 0.3] |
| wp.bronze.l02 | w2.stone | kettle (1) | 400 | 63.0% [58.2, 67.6] | 64.0% [59.2, 68.6] | -1.0 pts [-7.0, 5.0] |
| wp.bronze.l03 | w2.stone | moss (1) | 400 | 24.4% [20.4, 28.8] | 48.4% [43.5, 53.3] | -24.0 pts [-30.4, -17.6] |
| wp.medieval.l01 | w1.medieval | kettle (1) | 400 | 42.4% [37.6, 47.3] | 45.4% [40.6, 50.3] | -3.0 pts [-8.6, 2.6] |
| wp.medieval.l02 | w2.bronze | ledger (2) | 400 | 77.0% [72.6, 80.9] | 88.9% [85.4, 91.6] | -11.9 pts [-17.0, -6.7] |
| wp.medieval.l03 | w2.bronze | moss (2) | 400 | 26.6% [22.5, 31.2] | 46.0% [41.2, 50.9] | -19.4 pts [-26.1, -12.7] |



## Heavy share of winning armies (G8, reported)



| Format | Matches with a winner | Winners' Heavy share |
| --- | --- | --- |
| short | 400 | 27.9% |
| standard | 398 | 30.4% |



Bots: src/ai. 7080 matches.
