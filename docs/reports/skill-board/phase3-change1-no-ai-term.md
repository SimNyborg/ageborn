# Ageborn skill board (item 58, change 0): does a better player win more with the same cards?

Generated 2026-12-25T04:26:53.387Z in 387.7 s by `tools/skill`.

**Checks:** 2 pass, 8 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| rows | ["SK5","SK8"] |
| guardMatches | 200 |
| detectMatches | 800 |
| robinMatches | 40 |
| formats | ["short","standard"] |
| level | 7 |
| floorLevel | 1 |
| botRules | [] |
| seed | 58001 |
| workers | 3 |
| contentHash | 7261ed9b+item58-change1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4200 |  |
| PASS | SK5 (gate): The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first | ≥ 70% | 95.0% [91.0, 97.3] (n 200) |  |
| FAIL | SK5 (gate): Tier VII mirror (short): gap between first evolves, median and p90 | median 5-15 s, p90 ≤ 30 s | 0.8 s; p90 20.4 s (n 200) |  |
| FAIL | SK5 (gate): Tier VII mirror (short): the first evolver wins | 55-65% | 50.8% [42.3, 59.1] (n 132) |  |
| info | SK5 (report): Change 1's guards, tier VII mirror (short): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | 75.3 s; 53.4% [46.3, 60.4] (n 189); 20.5% [15.5, 26.6] (n 200); 1.5%; 450 s |  |
| FAIL | SK5 (gate): Tier VII mirror (standard): gap between first evolves, median and p90 | median 5-15 s, p90 ≤ 30 s | 0.8 s; p90 20.4 s (n 200) |  |
| FAIL | SK5 (gate): Tier VII mirror (standard): the first evolver wins | 55-65% | 53.0% [44.6, 61.3] (n 132) |  |
| info | SK5 (report): Change 1's guards, tier VII mirror (standard): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | 75.3 s; 57.7% [50.5, 64.5] (n 189); 12.5% [8.6, 17.8] (n 200); 5.5%; 663 s |  |
| FAIL | SK8 (gate): Ceiling (short): the two-rule script vs tier VII | ≤ 45% | 49.3% [45.8, 52.8] (n 800); Bell 14% |  |
| FAIL | SK8 (gate): Ceiling (short): the two-rule script vs tier X | ≤ 30% | 46.9% [43.4, 50.5] (n 800); Bell 16% |  |
| FAIL | SK8 (gate): Ceiling (standard): the two-rule script vs tier VII | ≤ 45% | 52.1% [48.5, 55.6] (n 800); Bell 28% |  |
| FAIL | SK8 (gate): Ceiling (standard): the two-rule script vs tier X | ≤ 30% | 39.2% [35.8, 42.7] (n 800); Bell 35% |  |

## The board



| Row | Kind | What it measures | Value | Target | Verdict |
| --- | --- | --- | --- | --- | --- |
| SK5 | gate | The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first | 95.0% [91.0, 97.3] (n 200) | ≥ 70% | pass |
| SK5 | gate | Tier VII mirror (short): gap between first evolves, median and p90 | 0.8 s; p90 20.4 s (n 200) | median 5-15 s, p90 ≤ 30 s | fail |
| SK5 | gate | Tier VII mirror (short): the first evolver wins | 50.8% [42.3, 59.1] (n 132) | 55-65% | fail |
| SK5 | report | Change 1's guards, tier VII mirror (short): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 75.3 s; 53.4% [46.3, 60.4] (n 189); 20.5% [15.5, 26.6] (n 200); 1.5%; 450 s | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | info |
| SK5 | gate | Tier VII mirror (standard): gap between first evolves, median and p90 | 0.8 s; p90 20.4 s (n 200) | median 5-15 s, p90 ≤ 30 s | fail |
| SK5 | gate | Tier VII mirror (standard): the first evolver wins | 53.0% [44.6, 61.3] (n 132) | 55-65% | fail |
| SK5 | report | Change 1's guards, tier VII mirror (standard): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 75.3 s; 57.7% [50.5, 64.5] (n 189); 12.5% [8.6, 17.8] (n 200); 5.5%; 663 s | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | info |
| SK8 | gate | Ceiling (short): the two-rule script vs tier VII | 49.3% [45.8, 52.8] (n 800); Bell 14% | ≤ 45% | fail |
| SK8 | gate | Ceiling (short): the two-rule script vs tier X | 46.9% [43.4, 50.5] (n 800); Bell 16% | ≤ 30% | fail |
| SK8 | gate | Ceiling (standard): the two-rule script vs tier VII | 52.1% [48.5, 55.6] (n 800); Bell 28% | ≤ 45% | fail |
| SK8 | gate | Ceiling (standard): the two-rule script vs tier X | 39.2% [35.8, 42.7] (n 800); Bell 35% | ≤ 30% | fail |



## Tier VII mirrors (timeline rows)



| Mirror | Matches | Median length | Bell | Evolve gap median / p90 | First evolver wins | Lead changes | Winner trailed ≥ 20 | Loser damage before Overdrive | Time left at first 25-point lead | Army-lead holder wins | Trade leader wins | First evolve (median) | Army leader at 3:00 wins |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mirror7.short | 200 | 450 s | 1.5% | 0.8 / 20.4 s | 50.8% [42.3, 59.1] (n 132) | 4.0 | 20.5% [15.5, 26.6] (n 200) | 0.0% | 55 s | 78.0% [71.8, 83.2] (n 200) | 71.4% [64.7, 77.2] (n 199) | 75.3 s | 53.4% [46.3, 60.4] (n 189) |
| mirror7.standard | 200 | 663 s | 5.5% | 0.8 / 20.4 s | 53.0% [44.6, 61.3] (n 132) | 5.0 | 12.5% [8.6, 17.8] (n 200) | 0.0% | 83 s | 75.5% [69.1, 80.9] (n 200) | 61.8% [54.9, 68.3] (n 199) | 75.3 s | 57.7% [50.5, 64.5] (n 189) |



## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| sk1.steady_ctrbank | 200 | 95.0% [91.0, 98.0] (n 200) | 0% | 411 s |
| sk1.steady_wave | 200 | 79.8% [73.9, 85.5] (n 200) | 3% | 440 s |
| sk1.steady_counter | 200 | 89.0% [83.9, 93.3] (n 200) | 0% | 418 s |
| sk8.7.short | 800 | 49.3% [45.8, 52.8] (n 800) | 14% | 478 s |
| sk8.10.short | 800 | 46.9% [43.4, 50.5] (n 800) | 16% | 481 s |
| sk8.7.standard | 800 | 52.1% [48.5, 55.6] (n 800) | 28% | 719 s |
| sk8.10.standard | 800 | 39.2% [35.8, 42.7] (n 800) | 35% | 731 s |



Bots: src/ai. 4200 matches.
