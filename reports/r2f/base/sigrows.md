# Signature rows: the new-player raid report and the Heavy share (DESIGN A18.17.12, A18.17.14 G8), signatures drop 1

Generated 2026-12-25T23:46:05.798Z in 814.2 s by `tools/sigrows`.

**Checks:** 1 pass, 0 fail, 0 skipped, 10 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| shortSeeds | 0 |
| tiers | [2,3,4] |
| levelSeeds | 0 |
| regions | ["stone","bronze"] |
| mirrorMatches | 0 |
| wpRegions | ["stone","bronze","medieval"] |
| wpLevels | 5 |
| wpSeeds | 200 |
| wpIds | ["wp.bronze.l03","wp.bronze.l05","wp.medieval.l01","wp.medieval.l02"] |
| level | 7 |
| seed | 1 |
| workers | 3 |
| contentHash | d20a3fe7 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 6400 |  |
| info | War Path wp.bronze.l03 (w2.stone, moss at tier 1, level 2): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 40.6% [35.9, 45.5]; live 48.4% [43.5, 53.3]; drop − live -7.8 pts [-14.0, -1.5] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.bronze.l03 (w2.stone, moss at tier 1, level 2): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 37.3% [32.7, 42.1]; live 51.4% [46.5, 56.2]; drop − live -14.1 pts [-20.2, -8.0] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.bronze.l05 (w2.stone, ledger at tier 2, level 2): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 70.9% [66.2, 75.1]; live 86.5% [82.8, 89.5]; drop − live -15.6 pts [-20.9, -10.3] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.bronze.l05 (w2.stone, ledger at tier 2, level 2): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 70.5% [65.9, 74.8]; live 82.4% [78.3, 85.8]; drop − live -11.9 pts [-17.9, -5.9] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1, level 3): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 43.0% [38.2, 47.9]; live 45.4% [40.6, 50.3]; drop − live -2.4 pts [-7.9, 3.2] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1, level 3): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 45.5% [40.7, 50.4]; live 52.8% [47.9, 57.6]; drop − live -7.2 pts [-13.2, -1.3] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2, level 3): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 76.4% [72.0, 80.3]; live 88.9% [85.4, 91.6]; drop − live -12.5 pts [-17.7, -7.3] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2, level 3): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 78.6% [74.3, 82.4]; live 84.8% [80.9, 87.9]; drop − live -6.1 pts [-11.6, -0.6] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | - over 0 matches | G8: reported (28.5-31.2% before the drop) |
| info | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | - over 0 matches | G8: reported (28.5-31.2% before the drop) |

## Notes

- War Path levels play without their modifiers and boss bases; the player's cards play at the live game's bot level of the level, the bot's at the content's (PLAN 10.9).

## New-player raid report (A18.17.12)



| Set | Matches | Judged | Raids > 30% [95% CI] | Mean raid share |
| --- | --- | --- | --- | --- |



## The War Path's early levels, drop against live (review 9b, reported)



| Level | Deck | Window | General (tier) | Bot level (player) | Matches a content | Drop [95% CI] | Live [95% CI] | Drop − live [95% CI] |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wp.bronze.l03 | standin | w2.stone | moss (1) | 2 (2) | 400 | 40.6% [35.9, 45.5] | 48.4% [43.5, 53.3] | -7.8 pts [-14.0, -1.5] |
| wp.bronze.l03 | starter | w2.stone | moss (1) | 2 (2) | 400 | 37.3% [32.7, 42.1] | 51.4% [46.5, 56.2] | -14.1 pts [-20.2, -8.0] |
| wp.bronze.l05 | standin | w2.stone | ledger (2) | 2 (2) | 400 | 70.9% [66.2, 75.1] | 86.5% [82.8, 89.5] | -15.6 pts [-20.9, -10.3] |
| wp.bronze.l05 | starter | w2.stone | ledger (2) | 2 (2) | 400 | 70.5% [65.9, 74.8] | 82.4% [78.3, 85.8] | -11.9 pts [-17.9, -5.9] |
| wp.medieval.l01 | standin | w1.medieval | kettle (1) | 3 (3) | 400 | 43.0% [38.2, 47.9] | 45.4% [40.6, 50.3] | -2.4 pts [-7.9, 3.2] |
| wp.medieval.l01 | starter | w1.medieval | kettle (1) | 3 (3) | 400 | 45.5% [40.7, 50.4] | 52.8% [47.9, 57.6] | -7.2 pts [-13.2, -1.3] |
| wp.medieval.l02 | standin | w2.bronze | ledger (2) | 3 (3) | 400 | 76.4% [72.0, 80.3] | 88.9% [85.4, 91.6] | -12.5 pts [-17.7, -7.3] |
| wp.medieval.l02 | starter | w2.bronze | ledger (2) | 3 (3) | 400 | 78.6% [74.3, 82.4] | 84.8% [80.9, 87.9] | -6.1 pts [-11.6, -0.6] |



## Heavy share of winning armies (G8, reported)



| Format | Matches with a winner | Winners' Heavy share |
| --- | --- | --- |
| short | 0 | - |
| standard | 0 | - |



Bots: src/ai. 6400 matches.
