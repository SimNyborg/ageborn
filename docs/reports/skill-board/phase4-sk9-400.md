# Ageborn skill board (item 58, change 0): does a better player win more with the same cards?

Generated 2026-12-25T09:03:16.575Z in 186.6 s by `tools/skill`.

**Checks:** 5 pass, 0 fail, 0 skipped, 0 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| rows | ["SK9","SK9b"] |
| guardMatches | 400 |
| detectMatches | 800 |
| robinMatches | 40 |
| formats | ["short","standard"] |
| level | 7 |
| floorLevel | 1 |
| floorLevel2 | 2 |
| floor | phase-in |
| botRules | [] |
| seed | 58001 |
| workers | 3 |
| contentHash | 7261ed9b |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2800 |  |
| PASS | SK9 (gate): Floor, Arena 1 (L1, floor-home): the new player minus cheap spam against tiers 0 and II, points | ≥ +5 points | 7.4 points [2.6, 12.2] (new player 64.1% [60.7, 67.4] (n 800); spam 56.8% [53.3, 60.2] (n 800): 0 59.3%, II 54.3%) |  |
| PASS | SK9 (gate): Floor, Arena 2 (L2, floor-home+floor-counter): cheap spam vs tier 0 | ≤ 40% | 35.0% [30.4, 39.8] (n 400) |  |
| PASS | SK9 (gate): Floor, Arena 2 (L2, floor-home+floor-counter): cheap spam vs tier II | ≤ 40% | 33.0% [28.5, 37.8] (n 400) |  |
| PASS | SK9b (gate): The new player, Arena 1: matches 3-20 proxy (starter plan, L1) vs tiers 0-II, pooled, floor-home | 60-70% with Arena 1's floor (Home defence) | 65.1% [62.3, 67.8] (n 1200) (0: 68.0%, I: 67.0%, II: 60.3%) |  |

## The board



| Row | Kind | What it measures | Value | Target | Verdict |
| --- | --- | --- | --- | --- | --- |
| SK9 | gate | Floor, Arena 1 (L1, floor-home): the new player minus cheap spam against tiers 0 and II, points | 7.4 points [2.6, 12.2] (new player 64.1% [60.7, 67.4] (n 800); spam 56.8% [53.3, 60.2] (n 800): 0 59.3%, II 54.3%) | ≥ +5 points | pass |
| SK9 | gate | Floor, Arena 2 (L2, floor-home+floor-counter): cheap spam vs tier 0 | 35.0% [30.4, 39.8] (n 400) | ≤ 40% | pass |
| SK9 | gate | Floor, Arena 2 (L2, floor-home+floor-counter): cheap spam vs tier II | 33.0% [28.5, 37.8] (n 400) | ≤ 40% | pass |
| SK9b | gate | The new player, Arena 1: matches 3-20 proxy (starter plan, L1) vs tiers 0-II, pooled, floor-home | 65.1% [62.3, 67.8] (n 1200) (0: 68.0%, I: 67.0%, II: 60.3%) | 60-70% with Arena 1's floor (Home defence) | pass |



## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| sk9b.0 | 400 | 68.0% [63.3, 72.4] (n 400) | 0% | 396 s |
| sk9b.1 | 400 | 67.0% [62.2, 71.7] (n 400) | 0% | 402 s |
| sk9b.2 | 400 | 60.3% [55.4, 64.9] (n 400) | 0% | 407 s |
| sk9.a1.0 | 400 | 59.3% [54.4, 64.0] (n 400) | 0% | 405 s |
| sk9.a1.2 | 400 | 54.3% [49.1, 59.4] (n 400) | 0% | 416 s |
| sk9.a2.0 | 400 | 35.0% [30.4, 39.8] (n 400) | 0% | 414 s |
| sk9.a2.2 | 400 | 33.0% [28.5, 37.8] (n 400) | 0% | 417 s |



Bots: src/ai. 2800 matches.
