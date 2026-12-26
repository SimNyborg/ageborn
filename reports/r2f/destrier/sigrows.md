# Signature rows: the new-player raid report and the Heavy share (DESIGN A18.17.12, A18.17.14 G8), signatures drop 1

Generated 2026-12-26T00:06:27.604Z in 173.4 s by `tools/sigrows`.

**Checks:** 1 pass, 0 fail, 0 skipped, 4 info.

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
| wpIds | ["wp.medieval.l01"] |
| variant | revert.destrier_knight |
| level | 7 |
| seed | 1 |
| workers | 3 |
| contentHash | d20a3fe7 |
| signatures | 1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 1600 |  |
| info | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1, level 3): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 45.8% [40.9, 50.6]; live 45.4% [40.6, 50.3]; drop − live 0.4 pts [-5.1, 5.9] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.medieval.l01 (w1.medieval, kettle at tier 1, level 3): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 52.1% [47.2, 57.0]; live 52.8% [47.9, 57.6]; drop − live -0.6 pts [-6.9, 5.6] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | - over 0 matches | G8: reported (28.5-31.2% before the drop) |
| info | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | - over 0 matches | G8: reported (28.5-31.2% before the drop) |

## Notes

- War Path levels play without their modifiers and boss bases; the player's cards play at the live game's bot level of the level, the bot's at the content's (PLAN 10.9).
- The drop's War Path rows play the content variant `revert.destrier_knight` (a diagnosis); the live rows play the live game.

## New-player raid report (A18.17.12)



| Set | Matches | Judged | Raids > 30% [95% CI] | Mean raid share |
| --- | --- | --- | --- | --- |



## The War Path's early levels, drop against live (review 9b, reported)



| Level | Deck | Window | General (tier) | Bot level (player) | Matches a content | Drop [95% CI] | Live [95% CI] | Drop − live [95% CI] |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wp.medieval.l01 | standin | w1.medieval | kettle (1) | 3 (3) | 400 | 45.8% [40.9, 50.6] | 45.4% [40.6, 50.3] | 0.4 pts [-5.1, 5.9] |
| wp.medieval.l01 | starter | w1.medieval | kettle (1) | 3 (3) | 400 | 52.1% [47.2, 57.0] | 52.8% [47.9, 57.6] | -0.6 pts [-6.9, 5.6] |



## Heavy share of winning armies (G8, reported)



| Format | Matches with a winner | Winners' Heavy share |
| --- | --- | --- |
| short | 0 | - |
| standard | 0 | - |



Bots: src/ai. 1600 matches.
