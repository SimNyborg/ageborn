# Signature rows: the new-player raid report and the Heavy share (DESIGN A18.17.12, A18.17.14 G8), signatures drop 1

Generated 2026-12-26T00:09:57.893Z in 716.3 s by `tools/sigrows`.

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
| variant | wpbot.wp.bronze.l03-1+wp.bronze.l05-1+wp.medieval.l01-1+wp.medieval.l02-1 |
| level | 7 |
| seed | 1 |
| workers | 3 |
| contentHash | d20a3fe7 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 6400 |  |
| info | War Path wp.bronze.l03 (w2.stone, moss at tier 1, the bot at level 1, the player at 2): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 52.6% [47.7, 57.5]; live 48.4% [43.5, 53.3]; drop − live 4.3 pts [-2.1, 10.6] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.bronze.l03 (w2.stone, moss at tier 1, the bot at level 1, the player at 2): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 54.3% [49.4, 59.1]; live 51.4% [46.5, 56.2]; drop − live 2.9 pts [-3.7, 9.4] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.bronze.l05 (w2.stone, ledger at tier 2, the bot at level 1, the player at 2): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 83.0% [79.0, 86.4]; live 86.5% [82.8, 89.5]; drop − live -3.5 pts [-8.3, 1.3] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.bronze.l05 (w2.stone, ledger at tier 2, the bot at level 1, the player at 2): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 81.6% [77.5, 85.1]; live 82.4% [78.3, 85.8]; drop − live -0.8 pts [-6.0, 4.5] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1, the bot at level 2, the player at 3): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 64.9% [60.1, 69.4]; live 45.4% [40.6, 50.3]; drop − live 19.5 pts [13.9, 25.1] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1, the bot at level 2, the player at 3): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 70.8% [66.1, 75.0]; live 52.8% [47.9, 57.6]; drop − live 18.0 pts [11.9, 24.1] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2, the bot at level 2, the player at 3): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 93.3% [90.4, 95.3]; live 88.9% [85.4, 91.6]; drop − live 4.4 pts [0.5, 8.3] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.medieval.l02 (w2.bronze, ledger at tier 2, the bot at level 2, the player at 3): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 87.1% [83.5, 90.1]; live 84.8% [80.9, 87.9]; drop − live 2.4 pts [-2.4, 7.2] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | - over 0 matches | G8: reported (28.5-31.2% before the drop) |
| info | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | - over 0 matches | G8: reported (28.5-31.2% before the drop) |

## Notes

- War Path levels play without their modifiers and boss bases; the player's cards play at the live game's bot level of the level, the bot's at the content's (PLAN 10.9).
- The drop's War Path rows play the content variant `wpbot.wp.bronze.l03-1+wp.bronze.l05-1+wp.medieval.l01-1+wp.medieval.l02-1` (a diagnosis); the live rows play the live game.

## New-player raid report (A18.17.12)



| Set | Matches | Judged | Raids > 30% [95% CI] | Mean raid share |
| --- | --- | --- | --- | --- |



## The War Path's early levels, drop against live (review 9b, reported)



| Level | Deck | Window | General (tier) | Bot level (player) | Matches a content | Drop [95% CI] | Live [95% CI] | Drop − live [95% CI] |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wp.bronze.l03 | standin | w2.stone | moss (1) | 1 (2) | 400 | 52.6% [47.7, 57.5] | 48.4% [43.5, 53.3] | 4.3 pts [-2.1, 10.6] |
| wp.bronze.l03 | starter | w2.stone | moss (1) | 1 (2) | 400 | 54.3% [49.4, 59.1] | 51.4% [46.5, 56.2] | 2.9 pts [-3.7, 9.4] |
| wp.bronze.l05 | standin | w2.stone | ledger (2) | 1 (2) | 400 | 83.0% [79.0, 86.4] | 86.5% [82.8, 89.5] | -3.5 pts [-8.3, 1.3] |
| wp.bronze.l05 | starter | w2.stone | ledger (2) | 1 (2) | 400 | 81.6% [77.5, 85.1] | 82.4% [78.3, 85.8] | -0.8 pts [-6.0, 4.5] |
| wp.medieval.l01 | standin | w1.medieval | kettle (1) | 2 (3) | 400 | 64.9% [60.1, 69.4] | 45.4% [40.6, 50.3] | 19.5 pts [13.9, 25.1] |
| wp.medieval.l01 | starter | w1.medieval | kettle (1) | 2 (3) | 400 | 70.8% [66.1, 75.0] | 52.8% [47.9, 57.6] | 18.0 pts [11.9, 24.1] |
| wp.medieval.l02 | standin | w2.bronze | ledger (2) | 2 (3) | 400 | 93.3% [90.4, 95.3] | 88.9% [85.4, 91.6] | 4.4 pts [0.5, 8.3] |
| wp.medieval.l02 | starter | w2.bronze | ledger (2) | 2 (3) | 400 | 87.1% [83.5, 90.1] | 84.8% [80.9, 87.9] | 2.4 pts [-2.4, 7.2] |



## Heavy share of winning armies (G8, reported)



| Format | Matches with a winner | Winners' Heavy share |
| --- | --- | --- |
| short | 0 | - |
| standard | 0 | - |



Bots: src/ai. 6400 matches.
