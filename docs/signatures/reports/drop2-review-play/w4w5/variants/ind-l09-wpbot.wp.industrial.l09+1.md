# Signature rows: the new-player raid report and the Heavy share (DESIGN A18.17.12, A18.17.14 G8), signatures drop 2

Generated 2027-01-01T20:33:27.048Z in 211.9 s by `tools/sigrows`.

**Checks:** 1 pass, 0 fail, 0 skipped, 4 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | smoke |
| shortSeeds | 0 |
| tiers | [2,3,4] |
| levelSeeds | 0 |
| regions | ["stone","bronze"] |
| mirrorMatches | 0 |
| wpRegions | ["industrial"] |
| wpLevels | 10 |
| wpSeeds | 200 |
| wpIds | ["wp.industrial.l09"] |
| variant | wpbot.wp.industrial.l09+1 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| contentHash | 401860da |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 1600 |  |
| info | War Path wp.industrial.l09 (w2.gunpowder, ledger at tier 5, the bot at level 6, the player at 5): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 23.6% [19.7, 28.0]; live 13.3% [10.3, 16.9]; drop − live 10.4 pts [5.3, 15.4] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.industrial.l09 (w2.gunpowder, ledger at tier 5, the bot at level 6, the player at 5): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 27.9% [23.7, 32.5]; live 12.9% [9.9, 16.5]; drop − live 15.0 pts [9.6, 20.4] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | - over 0 matches | G8: reported (28.5-31.2% before the drop) |
| info | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | - over 0 matches | G8: reported (28.5-31.2% before the drop) |

## Notes

- War Path levels play without their modifiers and boss bases; the player's cards play at the live game's bot level of the level, the bot's at the content's (PLAN 10.9).
- The drop's War Path rows play the content variant `wpbot.wp.industrial.l09+1` (a diagnosis); the live rows play the live game.

## New-player raid report (A18.17.12)



| Set | Matches | Judged | Raids > 30% [95% CI] | Mean raid share |
| --- | --- | --- | --- | --- |



## The War Path's early levels, drop against live (review 9b, reported)



| Level | Deck | Window | General (tier) | Bot level (player) | Matches a content | Drop [95% CI] | Live [95% CI] | Drop − live [95% CI] |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wp.industrial.l09 | standin | w2.gunpowder | ledger (5) | 6 (5) | 400 | 23.6% [19.7, 28.0] | 13.3% [10.3, 16.9] | 10.4 pts [5.3, 15.4] |
| wp.industrial.l09 | starter | w2.gunpowder | ledger (5) | 6 (5) | 400 | 27.9% [23.7, 32.5] | 12.9% [9.9, 16.5] | 15.0 pts [9.6, 20.4] |



## Heavy share of winning armies (G8, reported)



| Format | Matches with a winner | Winners' Heavy share |
| --- | --- | --- |
| short | 0 | - |
| standard | 0 | - |



Bots: src/ai. 1600 matches.
