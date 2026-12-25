# Ageborn skill board (item 58, change 0): does a better player win more with the same cards?

Generated 2026-12-25T04:12:38.343Z in 853.7 s by `tools/skill`.

**Checks:** 9 pass, 8 fail, 0 skipped, 6 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| rows | ["SK1","SK3","SK5","SK6","SK8"] |
| guardMatches | 200 |
| detectMatches | 800 |
| robinMatches | 40 |
| formats | ["short","standard","full"] |
| level | 7 |
| floorLevel | 1 |
| botRules | ["age-window"] |
| seed | 58001 |
| workers | 3 |
| contentHash | 7261ed9b+item58-change1 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 8400 |  |
| PASS | SK1 (gate): Decisions matter: the two-rule script / bank only / counter only vs the plain script (same deck, both seats) | ≥ 85 / 70 / 70% | two-rule script 95.0% [91.0, 98.0] (n 200); bank only 79.8% [73.9, 85.5] (n 200); counter only 89.0% [83.9, 93.3] (n 200) |  |
| info | SK3 (report): Lever age_window (change 1, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 1.7 points [-1.8, 5.3] (n 800; Bell 36%) | change 1's age-window lever (≥ +5 with change 1 on); would fail (judged when the change is built) |
| info | SK3 (report): Lever age_window (change 1, standard): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 2.1 points [-1.3, 5.6] (n 800; Bell 34%) | change 1's age-window lever (≥ +5 with change 1 on); would fail (judged when the change is built) |
| info | SK3 (report): Lever age_window (change 1, full): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 4.9 points [1.4, 8.5] (n 800; Bell 39%) | change 1's age-window lever (≥ +5 with change 1 on); would pass (judged when the change is built) |
| PASS | SK5 (gate): The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first | ≥ 70% | 95.0% [91.0, 97.3] (n 200) |  |
| FAIL | SK5 (gate): Tier VII mirror (short): gap between first evolves, median and p90 | median 5-15 s, p90 ≤ 30 s | 0.8 s; p90 20.4 s (n 200) |  |
| FAIL | SK5 (gate): Tier VII mirror (short): the first evolver wins | 55-65% | 53.0% [44.6, 61.3] (n 132) |  |
| info | SK5 (report): Change 1's guards, tier VII mirror (short): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | 75.3 s; 53.5% [46.3, 60.6] (n 185); 16.0% [11.6, 21.7] (n 200); 2.5%; 453 s |  |
| FAIL | SK5 (gate): Tier VII mirror (standard): gap between first evolves, median and p90 | median 5-15 s, p90 ≤ 30 s | 0.8 s; p90 20.4 s (n 200) |  |
| PASS | SK5 (gate): Tier VII mirror (standard): the first evolver wins | 55-65% | 59.8% [51.3, 67.8] (n 132) |  |
| info | SK5 (report): Change 1's guards, tier VII mirror (standard): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | 75.3 s; 59.5% [52.3, 66.3] (n 185); 11.0% [7.4, 16.1] (n 200); 7.0%; 669 s |  |
| FAIL | SK5 (gate): Tier VII mirror (full): gap between first evolves, median and p90 | median 5-15 s, p90 ≤ 30 s | 0.8 s; p90 20.4 s (n 200) |  |
| PASS | SK5 (gate): Tier VII mirror (full): the first evolver wins | 55-65% | 58.3% [49.8, 66.4] (n 132) |  |
| info | SK5 (report): Change 1's guards, tier VII mirror (full): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | 75.3 s; 58.8% [51.5, 65.7] (n 182); 11.0% [7.4, 16.1] (n 200); 2.5%; 929 s |  |
| PASS | SK6 (gate): The arc, tier VII mirror (Short): army-lead changes, median | ≥ 2 | 4.0 | lead rule: TIMELINE_RULES (×1.25 and +100 gold for 5 s) |
| PASS | SK6 (gate): The arc, tier VII mirror (Short): the winner trailed by ≥ 20 base points at some time | 10-30% | 16.0% [11.6, 21.7] (n 200) |  |
| FAIL | SK8 (gate): Ceiling (short): the two-rule script vs tier VII | ≤ 45% | 49.6% [46.2, 53.1] (n 800); Bell 13% |  |
| FAIL | SK8 (gate): Ceiling (short): the two-rule script vs tier X | ≤ 30% | 48.4% [44.8, 51.9] (n 800); Bell 15% |  |
| FAIL | SK8 (gate): Ceiling (standard): the two-rule script vs tier VII | ≤ 45% | 52.5% [49.0, 56.0] (n 800); Bell 30% |  |
| FAIL | SK8 (gate): Ceiling (standard): the two-rule script vs tier X | ≤ 30% | 39.1% [35.6, 42.6] (n 800); Bell 34% |  |
| PASS | SK8 (gate): Ceiling (full): the two-rule script vs tier VII | ≤ 45% | 31.5% [28.3, 34.8] (n 800); Bell 24% |  |
| PASS | SK8 (gate): Ceiling (full): the two-rule script vs tier X | ≤ 30% | 17.0% [14.4, 19.8] (n 800); Bell 24% |  |

## The board



| Row | Kind | What it measures | Value | Target | Verdict |
| --- | --- | --- | --- | --- | --- |
| SK1 | gate | Decisions matter: the two-rule script / bank only / counter only vs the plain script (same deck, both seats) | two-rule script 95.0% [91.0, 98.0] (n 200); bank only 79.8% [73.9, 85.5] (n 200); counter only 89.0% [83.9, 93.3] (n 200) | ≥ 85 / 70 / 70% | pass |
| SK3 | report | Lever age_window (change 1, short): the reference with the habit vs without, paired seeds (change 1's age-window lever (≥ +5 with change 1 on); would fail (judged when the change is built)) | 1.7 points [-1.8, 5.3] (n 800; Bell 36%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever age_window (change 1, standard): the reference with the habit vs without, paired seeds (change 1's age-window lever (≥ +5 with change 1 on); would fail (judged when the change is built)) | 2.1 points [-1.3, 5.6] (n 800; Bell 34%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever age_window (change 1, full): the reference with the habit vs without, paired seeds (change 1's age-window lever (≥ +5 with change 1 on); would pass (judged when the change is built)) | 4.9 points [1.4, 8.5] (n 800; Bell 39%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK5 | gate | The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first | 95.0% [91.0, 97.3] (n 200) | ≥ 70% | pass |
| SK5 | gate | Tier VII mirror (short): gap between first evolves, median and p90 | 0.8 s; p90 20.4 s (n 200) | median 5-15 s, p90 ≤ 30 s | fail |
| SK5 | gate | Tier VII mirror (short): the first evolver wins | 53.0% [44.6, 61.3] (n 132) | 55-65% | fail |
| SK5 | report | Change 1's guards, tier VII mirror (short): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 75.3 s; 53.5% [46.3, 60.6] (n 185); 16.0% [11.6, 21.7] (n 200); 2.5%; 453 s | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | info |
| SK5 | gate | Tier VII mirror (standard): gap between first evolves, median and p90 | 0.8 s; p90 20.4 s (n 200) | median 5-15 s, p90 ≤ 30 s | fail |
| SK5 | gate | Tier VII mirror (standard): the first evolver wins | 59.8% [51.3, 67.8] (n 132) | 55-65% | pass |
| SK5 | report | Change 1's guards, tier VII mirror (standard): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 75.3 s; 59.5% [52.3, 66.3] (n 185); 11.0% [7.4, 16.1] (n 200); 7.0%; 669 s | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | info |
| SK5 | gate | Tier VII mirror (full): gap between first evolves, median and p90 | 0.8 s; p90 20.4 s (n 200) | median 5-15 s, p90 ≤ 30 s | fail |
| SK5 | gate | Tier VII mirror (full): the first evolver wins | 58.3% [49.8, 66.4] (n 132) | 55-65% | pass |
| SK5 | report | Change 1's guards, tier VII mirror (full): first evolve (median); the army leader at 3:00 wins; the winner trailed ≥ 20; Final Bell; median length | 75.3 s; 58.8% [51.5, 65.7] (n 182); 11.0% [7.4, 16.1] (n 200); 2.5%; 929 s | 60-75 s; ≤ 80%; ≥ 10%; reported; reported | info |
| SK6 | gate | The arc, tier VII mirror (Short): army-lead changes, median (lead rule: TIMELINE_RULES (×1.25 and +100 gold for 5 s)) | 4.0 | ≥ 2 | pass |
| SK6 | gate | The arc, tier VII mirror (Short): the winner trailed by ≥ 20 base points at some time | 16.0% [11.6, 21.7] (n 200) | 10-30% | pass |
| SK8 | gate | Ceiling (short): the two-rule script vs tier VII | 49.6% [46.2, 53.1] (n 800); Bell 13% | ≤ 45% | fail |
| SK8 | gate | Ceiling (short): the two-rule script vs tier X | 48.4% [44.8, 51.9] (n 800); Bell 15% | ≤ 30% | fail |
| SK8 | gate | Ceiling (standard): the two-rule script vs tier VII | 52.5% [49.0, 56.0] (n 800); Bell 30% | ≤ 45% | fail |
| SK8 | gate | Ceiling (standard): the two-rule script vs tier X | 39.1% [35.6, 42.6] (n 800); Bell 34% | ≤ 30% | fail |
| SK8 | gate | Ceiling (full): the two-rule script vs tier VII | 31.5% [28.3, 34.8] (n 800); Bell 24% | ≤ 45% | pass |
| SK8 | gate | Ceiling (full): the two-rule script vs tier X | 17.0% [14.4, 19.8] (n 800); Bell 24% | ≤ 30% | pass |



## Tier VII mirrors (timeline rows)



| Mirror | Matches | Median length | Bell | Evolve gap median / p90 | First evolver wins | Lead changes | Winner trailed ≥ 20 | Loser damage before Overdrive | Time left at first 25-point lead | Army-lead holder wins | Trade leader wins | First evolve (median) | Army leader at 3:00 wins |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mirror7.short | 200 | 453 s | 2.5% | 0.8 / 20.4 s | 53.0% [44.6, 61.3] (n 132) | 4.0 | 16.0% [11.6, 21.7] (n 200) | 0.0% | 50 s | 79.5% [73.4, 84.5] (n 200) | 72.7% [66.1, 78.5] (n 198) | 75.3 s | 53.5% [46.3, 60.6] (n 185) |
| mirror7.standard | 200 | 669 s | 7.0% | 0.8 / 20.4 s | 59.8% [51.3, 67.8] (n 132) | 5.0 | 11.0% [7.4, 16.1] (n 200) | 0.0% | 81 s | 78.0% [71.8, 83.2] (n 200) | 65.5% [58.7, 71.7] (n 200) | 75.3 s | 59.5% [52.3, 66.3] (n 185) |
| mirror7.full | 200 | 929 s | 2.5% | 0.8 / 20.4 s | 58.3% [49.8, 66.4] (n 132) | 7.5 | 11.0% [7.4, 16.1] (n 200) | 3.5% | 89 s | 77.0% [70.7, 82.3] (n 200) | 72.9% [66.3, 78.6] (n 199) | 75.3 s | 58.8% [51.5, 65.7] (n 182) |



## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| sk1.steady_ctrbank | 200 | 95.0% [91.0, 98.0] (n 200) | 0% | 411 s |
| sk1.steady_wave | 200 | 79.8% [73.9, 85.5] (n 200) | 3% | 440 s |
| sk1.steady_counter | 200 | 89.0% [83.9, 93.3] (n 200) | 0% | 418 s |
| sk3.age_window.short | 800 | 51.7% [48.2, 55.3] (n 800) | 36% | 498 s |
| sk3.age_window.standard | 800 | 52.1% [48.7, 55.6] (n 800) | 34% | 730 s |
| sk3.age_window.full | 800 | 54.9% [51.4, 58.5] (n 800) | 39% | 1035 s |
| sk8.7.short | 800 | 49.6% [46.2, 53.1] (n 800) | 13% | 475 s |
| sk8.10.short | 800 | 48.4% [44.8, 51.9] (n 800) | 15% | 480 s |
| sk8.7.standard | 800 | 52.5% [49.0, 56.0] (n 800) | 30% | 717 s |
| sk8.10.standard | 800 | 39.1% [35.6, 42.6] (n 800) | 34% | 731 s |
| sk8.7.full | 800 | 31.5% [28.3, 34.8] (n 800) | 24% | 987 s |
| sk8.10.full | 800 | 17.0% [14.4, 19.8] (n 800) | 24% | 987 s |



Bots: src/ai. 8400 matches.
