# Signature rows: the new-player raid report and the Heavy share (DESIGN A18.17.12, A18.17.14 G8), signatures drop 2

Generated 2026-12-24T23:32:40.606Z in 480.3 s by `tools/sigrows`.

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
| contentHash | 36bf1238 |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 7080 |  |
| info | Raids > 30% of the loser's base damage: Short War vs tier 2 (the Generals' War Plans) | reported, not gated | 1.1% [0.4, 2.8] of 360 matches; mean raid share 1.0% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: Short War vs tier 3 (the Generals' War Plans) | reported, not gated | 1.4% [0.6, 3.2] of 359 matches; mean raid share 0.7% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: Short War vs tier 4 (the Generals' War Plans) | reported, not gated | 0.6% [0.2, 2.0] of 359 matches; mean raid share 0.3% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: War Path stone levels (Normal) | reported, not gated | 2.0% [0.8, 5.0] of 200 matches; mean raid share 2.9% | A18.17.12: reported; the hold-back order is the lever |
| info | Raids > 30% of the loser's base damage: War Path bronze levels (Normal) | reported, not gated | 3.5% [1.7, 7.0] of 200 matches; mean raid share 2.4% | A18.17.12: reported; the hold-back order is the lever |
| info | War Path wp.bronze.l01 (w1.bronze, pip at tier 0): the new player's win rate, drop against live | reported, not gated | drop 96.4% [94.1, 97.8]; live 96.4% [94.1, 97.8]; drop − live 0.0 pts [0.0, 0.0] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.bronze.l02 (w2.stone, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 52.1% [47.2, 57.0]; live 52.1% [47.2, 57.0]; drop − live 0.0 pts [0.0, 0.0] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.bronze.l03 (w2.stone, moss at tier 1): the new player's win rate, drop against live | reported, not gated | drop 39.9% [35.2, 44.7]; live 39.9% [35.2, 44.7]; drop − live 0.0 pts [0.0, 0.0] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1): the new player's win rate, drop against live | reported, not gated | drop 42.5% [37.7, 47.4]; live 42.5% [37.7, 47.4]; drop − live 0.0 pts [0.0, 0.0] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2): the new player's win rate, drop against live | reported, not gated | drop 77.8% [73.4, 81.6]; live 77.8% [73.4, 81.6]; drop − live 0.0 pts [0.0, 0.0] | reported (review 9b, PLAN 10.2) |
| info | War Path wp.medieval.l03 (w2.bronze, moss at tier 2): the new player's win rate, drop against live | reported, not gated | drop 42.3% [37.5, 47.1]; live 42.3% [37.5, 47.1]; drop − live 0.0 pts [0.0, 0.0] | reported (review 9b, PLAN 10.2) |
| info | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | 30.4% over 399 matches | G8: reported (28.5-31.2% before the drop) |
| info | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | 29.9% over 400 matches | G8: reported (28.5-31.2% before the drop) |

## Notes

- War Path levels play without their modifiers and boss bases; the stand-in plays at the level's bot level.

## New-player raid report (A18.17.12)



| Set | Matches | Judged | Raids > 30% [95% CI] | Mean raid share |
| --- | --- | --- | --- | --- |
| Short War vs tier 2 (the Generals' War Plans) | 360 | 360 | 1.1% [0.4, 2.8] | 1.0% |
| Short War vs tier 3 (the Generals' War Plans) | 360 | 359 | 1.4% [0.6, 3.2] | 0.7% |
| Short War vs tier 4 (the Generals' War Plans) | 360 | 359 | 0.6% [0.2, 2.0] | 0.3% |
| War Path stone levels (Normal) | 200 | 200 | 2.0% [0.8, 5.0] | 2.9% |
| War Path bronze levels (Normal) | 200 | 200 | 3.5% [1.7, 7.0] | 2.4% |



## The War Path's early levels, drop against live (review 9b, reported)



| Level | Window | General (tier) | Matches a content | Drop [95% CI] | Live [95% CI] | Drop − live [95% CI] |
| --- | --- | --- | --- | --- | --- | --- |
| wp.bronze.l01 | w1.bronze | pip (0) | 400 | 96.4% [94.1, 97.8] | 96.4% [94.1, 97.8] | 0.0 pts [0.0, 0.0] |
| wp.bronze.l02 | w2.stone | kettle (1) | 400 | 52.1% [47.2, 57.0] | 52.1% [47.2, 57.0] | 0.0 pts [0.0, 0.0] |
| wp.bronze.l03 | w2.stone | moss (1) | 400 | 39.9% [35.2, 44.7] | 39.9% [35.2, 44.7] | 0.0 pts [0.0, 0.0] |
| wp.medieval.l01 | w1.medieval | kettle (1) | 400 | 42.5% [37.7, 47.4] | 42.5% [37.7, 47.4] | 0.0 pts [0.0, 0.0] |
| wp.medieval.l02 | w2.bronze | ledger (2) | 400 | 77.8% [73.4, 81.6] | 77.8% [73.4, 81.6] | 0.0 pts [0.0, 0.0] |
| wp.medieval.l03 | w2.bronze | moss (2) | 400 | 42.3% [37.5, 47.1] | 42.3% [37.5, 47.1] | 0.0 pts [0.0, 0.0] |



## Heavy share of winning armies (G8, reported)



| Format | Matches with a winner | Winners' Heavy share |
| --- | --- | --- |
| short | 399 | 30.4% |
| standard | 400 | 29.9% |



Bots: src/ai. 7080 matches.
