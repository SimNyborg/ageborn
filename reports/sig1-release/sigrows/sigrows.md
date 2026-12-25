# Signature rows: the new-player raid report and the Heavy share (DESIGN A18.17.12, A18.17.14 G8), signatures drop 1

Generated 2026-12-25T08:43:47.730Z in 463.9 s by `tools/sigrows`.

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
| contentHash | d20a3fe7 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 7080 |  |
| info | Raids > 30% of the loser's base damage: Short War vs tier 2 (the Generals' War Plans) | reported, not gated | 1.1% [0.4, 2.8] of 359 matches; mean raid share 0.8% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: Short War vs tier 3 (the Generals' War Plans) | reported, not gated | 0.8% [0.3, 2.4] of 360 matches; mean raid share 1.0% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: Short War vs tier 4 (the Generals' War Plans) | reported, not gated | 1.1% [0.4, 2.8] of 359 matches; mean raid share 1.5% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: War Path stone levels (Normal) | reported, not gated | 3.0% [1.4, 6.4] of 199 matches; mean raid share 2.5% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: War Path bronze levels (Normal) | reported, not gated | 3.0% [1.4, 6.5] of 198 matches; mean raid share 2.2% | A18.17.12: reported; the hold-back order is the lever |
| info | War Path wp.bronze.l01 (w1.bronze, pip at tier 0): the new player's win rate, drop against live | reported, not gated | drop 96.9% [94.7, 98.2]; live 98.3% [96.4, 99.1]; drop − live -1.4 pts [-3.5, 0.8] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.bronze.l02 (w2.stone, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 66.5% [61.7, 70.9]; live 64.0% [59.2, 68.6]; drop − live 2.5 pts [-3.4, 8.4] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.bronze.l03 (w2.stone, moss at tier 1): the new player's win rate, drop against live | reported, not gated | drop 40.6% [35.9, 45.5]; live 48.4% [43.5, 53.3]; drop − live -7.8 pts [-14.0, -1.5] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 43.0% [38.2, 47.9]; live 45.4% [40.6, 50.3]; drop − live -2.4 pts [-7.9, 3.2] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2): the new player's win rate, drop against live | reported, not gated | drop 76.4% [72.0, 80.3]; live 88.9% [85.4, 91.6]; drop − live -12.5 pts [-17.7, -7.3] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.medieval.l03 (w2.bronze, moss at tier 2): the new player's win rate, drop against live | reported, not gated | drop 43.9% [39.1, 48.8]; live 46.0% [41.2, 50.9]; drop − live -2.1 pts [-9.2, 4.9] | reported (review 9b, PLAN 10.2) |
| info | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | 30.4% over 399 matches | G8: reported (28.5-31.2% before the drop) |
| info | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | 30.5% over 400 matches | G8: reported (28.5-31.2% before the drop) |

## Notes

- War Path levels play without their modifiers and boss bases; the stand-in plays at the level's bot level.

## New-player raid report (A18.17.12)



| Set | Matches | Judged | Raids > 30% [95% CI] | Mean raid share |
| --- | --- | --- | --- | --- |
| Short War vs tier 2 (the Generals' War Plans) | 360 | 359 | 1.1% [0.4, 2.8] | 0.8% |
| Short War vs tier 3 (the Generals' War Plans) | 360 | 360 | 0.8% [0.3, 2.4] | 1.0% |
| Short War vs tier 4 (the Generals' War Plans) | 360 | 359 | 1.1% [0.4, 2.8] | 1.5% |
| War Path stone levels (Normal) | 200 | 199 | 3.0% [1.4, 6.4] | 2.5% |
| War Path bronze levels (Normal) | 200 | 198 | 3.0% [1.4, 6.5] | 2.2% |



## The War Path's early levels, drop against live (review 9b, reported)



| Level | Window | General (tier) | Matches a content | Drop [95% CI] | Live [95% CI] | Drop − live [95% CI] |
| --- | --- | --- | --- | --- | --- | --- |
| wp.bronze.l01 | w1.bronze | pip (0) | 400 | 96.9% [94.7, 98.2] | 98.3% [96.4, 99.1] | -1.4 pts [-3.5, 0.8] |
| wp.bronze.l02 | w2.stone | kettle (1) | 400 | 66.5% [61.7, 70.9] | 64.0% [59.2, 68.6] | 2.5 pts [-3.4, 8.4] |
| wp.bronze.l03 | w2.stone | moss (1) | 400 | 40.6% [35.9, 45.5] | 48.4% [43.5, 53.3] | -7.8 pts [-14.0, -1.5] |
| wp.medieval.l01 | w1.medieval | kettle (1) | 400 | 43.0% [38.2, 47.9] | 45.4% [40.6, 50.3] | -2.4 pts [-7.9, 3.2] |
| wp.medieval.l02 | w2.bronze | ledger (2) | 400 | 76.4% [72.0, 80.3] | 88.9% [85.4, 91.6] | -12.5 pts [-17.7, -7.3] |
| wp.medieval.l03 | w2.bronze | moss (2) | 400 | 43.9% [39.1, 48.8] | 46.0% [41.2, 50.9] | -2.1 pts [-9.2, 4.9] |



## Heavy share of winning armies (G8, reported)



| Format | Matches with a winner | Winners' Heavy share |
| --- | --- | --- |
| short | 399 | 30.4% |
| standard | 400 | 30.5% |



Bots: src/ai. 7080 matches.
