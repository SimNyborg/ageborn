# Ageborn skill board (item 58, change 0): does a better player win more with the same cards?

Generated 2026-12-25T04:05:30.091Z in 427.0 s by `tools/skill`.

**Checks:** 4 pass, 3 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| rows | ["SK1","SK3","SK5","SK6","SK8"] |
| guardMatches | 200 |
| detectMatches | 800 |
| robinMatches | 40 |
| formats | ["full"] |
| level | 7 |
| floorLevel | 1 |
| botRules | [] |
| seed | 58001 |
| workers | 3 |
| contentHash | 7261ed9b |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 3200 |  |
| PASS | SK1 (gate): Decisions matter: the two-rule script / bank only / counter only vs the plain script (same deck, both seats) | ≥ 85 / 70 / 70% | two-rule script 99.0% [96.4, 100.0] (n 200); bank only 80.5% [74.5, 86.2] (n 200); counter only 86.0% [80.5, 90.8] (n 200) |  |
| info | SK3 (report): Lever age_window (change 1, full): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 4.1 points [0.5, 7.6] (n 800; Bell 37%) | change 1's age-window lever (≥ +5 with change 1 on); would pass (judged when the change is built) |
| FAIL | SK5 (gate): The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first | ≥ 70% | 41.5% [34.9, 48.4] (n 200) |  |
| FAIL | SK5 (gate): Tier VII mirror (full): gap between first evolves, median and p90 | median 5-15 s, p90 ≤ 30 s | 0.8 s; p90 6.8 s (n 200) |  |
| FAIL | SK5 (gate): Tier VII mirror (full): the first evolver wins | 55-65% | 50.0% [41.2, 58.8] (n 120) |  |
| info | SK5 (report): Change 1's guards, tier VII mirror (full): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | 72.8 s; 55.1% [47.9, 62.1] (n 185); 19.5% [14.6, 25.5] (n 200); 4.5%; 937 s |  |
| PASS | SK8 (gate): Ceiling (full): the two-rule script vs tier VII | ≤ 45% | 22.1% [19.1, 25.1] (n 800); Bell 25% |  |
| PASS | SK8 (gate): Ceiling (full): the two-rule script vs tier X | ≤ 30% | 12.4% [10.2, 14.8] (n 800); Bell 25% |  |

## The board



| Row | Kind | What it measures | Value | Target | Verdict |
| --- | --- | --- | --- | --- | --- |
| SK1 | gate | Decisions matter: the two-rule script / bank only / counter only vs the plain script (same deck, both seats) | two-rule script 99.0% [96.4, 100.0] (n 200); bank only 80.5% [74.5, 86.2] (n 200); counter only 86.0% [80.5, 90.8] (n 200) | ≥ 85 / 70 / 70% | pass |
| SK3 | report | Lever age_window (change 1, full): the reference with the habit vs without, paired seeds (change 1's age-window lever (≥ +5 with change 1 on); would pass (judged when the change is built)) | 4.1 points [0.5, 7.6] (n 800; Bell 37%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK5 | gate | The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first | 41.5% [34.9, 48.4] (n 200) | ≥ 70% | fail |
| SK5 | gate | Tier VII mirror (full): gap between first evolves, median and p90 | 0.8 s; p90 6.8 s (n 200) | median 5-15 s, p90 ≤ 30 s | fail |
| SK5 | gate | Tier VII mirror (full): the first evolver wins | 50.0% [41.2, 58.8] (n 120) | 55-65% | fail |
| SK5 | report | Change 1's guards, tier VII mirror (full): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 72.8 s; 55.1% [47.9, 62.1] (n 185); 19.5% [14.6, 25.5] (n 200); 4.5%; 937 s | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | info |
| SK8 | gate | Ceiling (full): the two-rule script vs tier VII | 22.1% [19.1, 25.1] (n 800); Bell 25% | ≤ 45% | pass |
| SK8 | gate | Ceiling (full): the two-rule script vs tier X | 12.4% [10.2, 14.8] (n 800); Bell 25% | ≤ 30% | pass |



## Tier VII mirrors (timeline rows)



| Mirror | Matches | Median length | Bell | Evolve gap median / p90 | First evolver wins | Lead changes | Winner trailed ≥ 20 | Loser damage before Overdrive | Time left at first 25-point lead | Army-lead holder wins | Trade leader wins | First evolve (median) | Army leader at 3:00 wins |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mirror7.full | 200 | 937 s | 4.5% | 0.8 / 6.8 s | 50.0% [41.2, 58.8] (n 120) | 8.0 | 19.5% [14.6, 25.5] (n 200) | 5.0% | 151 s | 69.5% [62.8, 75.5] (n 200) | 69.8% [63.1, 75.8] (n 199) | 72.8 s | 55.1% [47.9, 62.1] (n 185) |



## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| sk1.steady_ctrbank | 200 | 99.0% [96.4, 100.0] (n 200) | 0% | 413 s |
| sk1.steady_wave | 200 | 80.5% [74.5, 86.2] (n 200) | 1% | 441 s |
| sk1.steady_counter | 200 | 86.0% [80.5, 90.8] (n 200) | 0% | 419 s |
| sk3.age_window.full | 800 | 54.1% [50.5, 57.6] (n 800) | 37% | 1033 s |
| sk8.7.full | 800 | 22.1% [19.1, 25.1] (n 800) | 25% | 990 s |
| sk8.10.full | 800 | 12.4% [10.2, 14.8] (n 800) | 25% | 999 s |



Bots: src/ai. 3200 matches.
