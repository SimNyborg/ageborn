# Signature rows: the new-player raid report and the Heavy share (DESIGN A18.17.12, A18.17.14 G8), signatures drop 2

Generated 2027-01-01T20:40:05.712Z in 125.7 s by `tools/sigrows`.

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
| wpIds | ["wp.industrial.l02"] |
| variant | wpbot.wp.industrial.l02+2 |
| level | 7 |
| seed | 1 |
| workers | 4 |
| contentHash | 401860da |
| signatures | 2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 1600 |  |
| info | War Path wp.industrial.l02 (w2.gunpowder, ledger at tier 4, the bot at level 7, the player at 5): the new player's win rate with GATES' stand-in, drop against live | reported, not gated | drop 25.4% [21.4, 29.9]; live 39.6% [35.0, 44.5]; drop − live -14.2 pts [-20.7, -7.8] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | War Path wp.industrial.l02 (w2.gunpowder, ledger at tier 4, the bot at level 7, the player at 5): the new player's win rate with the starter deck, drop against live | reported, not gated | drop 32.9% [28.5, 37.6]; live 38.5% [33.9, 43.4]; drop − live -5.6 pts [-12.0, 0.8] | reported (review 9b, PLAN 10.2 and 10.9: harder or easier by more than 10 is a finding) |
| info | Heavy share of winning armies, tier VII mirror (short) | reported, not gated | - over 0 matches | G8: reported (28.5-31.2% before the drop) |
| info | Heavy share of winning armies, tier VII mirror (standard) | reported, not gated | - over 0 matches | G8: reported (28.5-31.2% before the drop) |

## Notes

- War Path levels play without their modifiers and boss bases; the player's cards play at the live game's bot level of the level, the bot's at the content's (PLAN 10.9).
- The drop's War Path rows play the content variant `wpbot.wp.industrial.l02+2` (a diagnosis); the live rows play the live game.

## New-player raid report (A18.17.12)



| Set | Matches | Judged | Raids > 30% [95% CI] | Mean raid share |
| --- | --- | --- | --- | --- |



## The War Path's early levels, drop against live (review 9b, reported)



| Level | Deck | Window | General (tier) | Bot level (player) | Matches a content | Drop [95% CI] | Live [95% CI] | Drop − live [95% CI] |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| wp.industrial.l02 | standin | w2.gunpowder | ledger (4) | 7 (5) | 400 | 25.4% [21.4, 29.9] | 39.6% [35.0, 44.5] | -14.2 pts [-20.7, -7.8] |
| wp.industrial.l02 | starter | w2.gunpowder | ledger (4) | 7 (5) | 400 | 32.9% [28.5, 37.6] | 38.5% [33.9, 43.4] | -5.6 pts [-12.0, 0.8] |



## Heavy share of winning armies (G8, reported)



| Format | Matches with a winner | Winners' Heavy share |
| --- | --- | --- |
| short | 0 | - |
| standard | 0 | - |



Bots: src/ai. 1600 matches.
