# Ageborn skill board (item 58, change 0): does a better player win more with the same cards?

Generated 2026-12-25T08:37:32.226Z in 225.8 s by `tools/skill`.

**Checks:** 6 pass, 0 fail, 0 skipped, 2 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| rows | ["SK9","SK9b","SK13","SK3"] |
| guardMatches | 200 |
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
| PASS | Matches that crashed | 0 | 0 of 3800 |  |
| info | SK3 (report): Lever fall_back (change 7, short): the reference with the habit vs without, paired seeds (a phase C target) | +3 to +12 points, interval excludes 0, none above +15 | -0.1 points [-3.5, 3.5] (n 800; Bell 31%) | change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); the script counts its own turrets before it falls back; would fail (judged when the change is built) |
| info | SK3 (report): Lever fall_back (change 7, standard): the reference with the habit vs without, paired seeds (a phase C target) | +3 to +12 points, interval excludes 0, none above +15 | -3.6 points [-7.1, -0.1] (n 800; Bell 36%) | change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); the script counts its own turrets before it falls back; would fail (judged when the change is built) |
| PASS | SK9 (gate): Floor, Arena 1 (L1, floor-home): the new player minus cheap spam against tiers 0 and II, points | ≥ +5 points | 9.2 points [2.5, 16.0] (new player 65.3% [60.5, 69.8] (n 400); spam 56.0% [50.9, 61.1] (n 400): 0 59.5%, II 52.5%) |  |
| PASS | SK9 (gate): Floor, Arena 2 (L2, floor-home+floor-counter): cheap spam vs tier 0 | ≤ 40% | 33.0% [26.6, 39.8] (n 200) |  |
| PASS | SK9 (gate): Floor, Arena 2 (L2, floor-home+floor-counter): cheap spam vs tier II | ≤ 40% | 34.0% [27.8, 40.8] (n 200) |  |
| PASS | SK9b (gate): The new player, Arena 1: matches 3-20 proxy (starter plan, L1) vs tiers 0-II, pooled, floor-home | 60-70% with Arena 1's floor (Home defence) | 65.8% [61.9, 69.5] (n 600) (0: 69.5%, I: 67.0%, II: 61.0%) |  |
| PASS | SK13 (gate): Attention: the frequency-neutral two-rule script deciding every 3 s vs every 0.5 s (points the slow twin loses) | \|fast − slow\| ≤ 10 points | -5.2 points (slow twin 55.2% [51.8, 58.7] (n 800)) | ctrbank_hyst(_slow): the pick changes only with the largest enemy group, the bank spends exactly 400 |

## The board



| Row | Kind | What it measures | Value | Target | Verdict |
| --- | --- | --- | --- | --- | --- |
| SK3 | report | Lever fall_back (change 7, short): the reference with the habit vs without, paired seeds (a phase C target) (change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); the script counts its own turrets before it falls back; would fail (judged when the change is built)) | -0.1 points [-3.5, 3.5] (n 800; Bell 31%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever fall_back (change 7, standard): the reference with the habit vs without, paired seeds (a phase C target) (change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); the script counts its own turrets before it falls back; would fail (judged when the change is built)) | -3.6 points [-7.1, -0.1] (n 800; Bell 36%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK9 | gate | Floor, Arena 1 (L1, floor-home): the new player minus cheap spam against tiers 0 and II, points | 9.2 points [2.5, 16.0] (new player 65.3% [60.5, 69.8] (n 400); spam 56.0% [50.9, 61.1] (n 400): 0 59.5%, II 52.5%) | ≥ +5 points | pass |
| SK9 | gate | Floor, Arena 2 (L2, floor-home+floor-counter): cheap spam vs tier 0 | 33.0% [26.6, 39.8] (n 200) | ≤ 40% | pass |
| SK9 | gate | Floor, Arena 2 (L2, floor-home+floor-counter): cheap spam vs tier II | 34.0% [27.8, 40.8] (n 200) | ≤ 40% | pass |
| SK9b | gate | The new player, Arena 1: matches 3-20 proxy (starter plan, L1) vs tiers 0-II, pooled, floor-home | 65.8% [61.9, 69.5] (n 600) (0: 69.5%, I: 67.0%, II: 61.0%) | 60-70% with Arena 1's floor (Home defence) | pass |
| SK13 | gate | Attention: the frequency-neutral two-rule script deciding every 3 s vs every 0.5 s (points the slow twin loses) (ctrbank_hyst(_slow): the pick changes only with the largest enemy group, the bank spends exactly 400) | -5.2 points (slow twin 55.2% [51.8, 58.7] (n 800)) | \|fast − slow\| ≤ 10 points | pass |



## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| sk3.fall_back.short | 800 | 49.9% [46.5, 53.5] (n 800) | 31% | 494 s |
| sk3.fall_back.standard | 800 | 46.4% [42.9, 49.9] (n 800) | 36% | 736 s |
| sk9b.0 | 200 | 69.5% [62.8, 75.5] (n 200) | 0% | 394 s |
| sk9b.1 | 200 | 67.0% [60.2, 73.4] (n 200) | 0% | 403 s |
| sk9b.2 | 200 | 61.0% [54.1, 67.6] (n 200) | 0% | 407 s |
| sk9.a1.0 | 200 | 59.5% [52.6, 66.1] (n 200) | 0% | 403 s |
| sk9.a1.2 | 200 | 52.5% [44.8, 60.2] (n 200) | 0% | 416 s |
| sk9.a2.0 | 200 | 33.0% [26.6, 39.8] (n 200) | 0% | 411 s |
| sk9.a2.2 | 200 | 34.0% [27.8, 40.8] (n 200) | 0% | 417 s |
| sk13 | 800 | 55.2% [51.8, 58.7] (n 800) | 32% | 497 s |



Bots: src/ai. 3800 matches.
