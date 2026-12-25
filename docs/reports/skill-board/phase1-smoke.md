# Ageborn skill board (item 58, change 0): does a better player win more with the same cards?

Generated 2026-12-25T02:27:38.821Z in 131.6 s by `tools/skill`.

**Checks:** 1 pass, 3 fail, 9 skipped, 26 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | smoke |
| rows | all |
| guardMatches | 40 |
| detectMatches | 40 |
| robinMatches | 4 |
| formats | ["short"] |
| level | 7 |
| floorLevel | 1 |
| botRules | [] |
| seed | 58001 |
| workers | 3 |
| contentHash | 7261ed9b |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 1580 |  |
| info | SK1 (gate): Decisions matter: the two-rule script / bank only / counter only vs the plain script (same deck, both seats) | ≥ 85 / 70 / 70% | two-rule script 100.0% [91.2, 100.0] (n 40); bank only 80.0% [65.2, 93.1] (n 40); counter only 75.0% [59.8, 88.3] (n 40) |  |
| info | SK2 (gate): No single line: the best policy's round-robin mean over 9 others; best minus worst | ≤ 85% while best − worst ≥ 50 points | steady_ctrbank 97.2% [85.8, 99.5] (n 36); spread 83.3 points (worst steady_no_research) |  |
| info | SK3 (report): Lever age_window (change 1, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 0.0 points [-15.9, 15.9] (n 40; Bell 30%) | change 1's age-window lever (≥ +5 with change 1 on); smoke (judged when the change is built) |
| info | SK3 (report): Lever horn_aware (change 2, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 5.0 points [-10.7, 20.7] (n 40; Bell 30%) | change 2's go/no-go for the horn band (≥ +5); smoke (judged when the change is built) |
| info | SK3 (report): Lever siege_aware (change 2, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 7.5 points [-8.8, 23.8] (n 40; Bell 33%) | reported; the Siege advice and the Charge glow ship only at ≥ +5; smoke (judged when the change is built) |
| info | SK3 (report): Lever cheapest_answer (change 4, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | -11.3 points [-26.5, 5.4] (n 40; Bell 33%) | change 4's lever (≥ +5); smoke (judged when the change is built) |
| info | SK3 (report): Lever fall_back (change 7, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 8.8 points [-5.4, 23.7] (n 40; Bell 20%) | change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); smoke (judged when the change is built) |
| SKIP | SK3 (stub): Lever power_read (change 8) with against without | +3 to +12 points | - | needs change 8 (caught committed) and drop 1 states |
| SKIP | SK3 (stub): Lever muster_punish (change 9) with against without | +3 to +12 points | - | needs change 9 (the Legendary musters) |
| SKIP | SK3 (stub): Lever single_value (change 11) with against without | +3 to +12 points | - | needs change 11 (Single out) |
| SKIP | SK3 (stub): Lever lead (change item 28) with against without | +3 to +12 points | - | needs item 28's Lead (prototype on lead-proto) |
| SKIP | SK3 (stub): Lever cache_aware (change 13) with against without | +3 to +12 points | - | needs change 13 (the Supply Cache, conditional) |
| info | SK4 (gate): Greed is punishable by banking: the two-rule script vs greedy_open | ≥ 70% | 97.5% [87.1, 100.0] (n 40) |  |
| SKIP | SK4 (stub): The same with the Mint in the greedy plan | ≥ 70% | - | needs item 42's Mint (MINT-42, behind its switch) |
| info | SK4b (trigger): Greed is punishable early: the steady opener (trains from 0:06, does not bank) vs greedy_open | ≥ 40% (trigger: decides change 13, never blocks) | 67.5% [51.2, 83.8] (n 40) | smoke |
| FAIL | SK5 (gate): The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first | ≥ 70% | 50.0% [35.2, 64.8] (n 40) |  |
| info | SK5 (gate): Tier VII mirror (short): gap between first evolves, median and p90 | median 5-15 s, p90 ≤ 30 s | 0.8 s; p90 6.8 s (n 40) |  |
| info | SK5 (gate): Tier VII mirror (short): the first evolver wins | 55-65% | 51.9% [34.0, 69.3] (n 27) |  |
| info | SK6 (gate): The arc, tier VII mirror (Short): army-lead changes, median | ≥ 2 | 4.0 | lead rule: TIMELINE_RULES (×1.25 and +100 gold for 5 s) |
| info | SK6 (gate): The arc, tier VII mirror (Short): the winner trailed by ≥ 20 base points at some time | 10-30% | 17.5% [8.7, 31.9] (n 40) |  |
| info | SK6b (trigger): The early score, tier VII mirror (short): the loser's base damage landed before Overdrive (median); time left at the first 25-point base lead (median) | ≥ 15%; ≥ 90 s (trigger: decides change 13, never blocks) | 0.0%; 60 s |  |
| info | SK7 (report): Tier ladder: adjacent tiers head to head (higher tier, L7, Short) | each pair 55-65% (after phase B: 0-VII where change 3's A/B found a lever; after phase C: all) | 1v0 55.0%, 2v1 40.0%, 3v2 90.0%, 4v3 60.0%, 5v4 70.0%, 6v5 60.0%, 7v6 60.0%, 8v7 35.0%, 9v8 60.0%, 10v9 40.0% |  |
| info | SK7 (report): Tier VII vs V; tier X vs VII | ≥ 65%; ≥ 60% (after phase C) | 63.8% [48.9, 78.6] (n 40); 40.0% [23.2, 56.8] (n 40) |  |
| info | SK7 (report): V → X in rating points (refitted anchors, tier V kept); the narrowest arena range | ≥ 300; ≥ 150 (after phase C) | 78; tar_pits 0 (anchors 736, 736, 736, 1082, 1153, 1300, 1370, 1378, 1378, 1378, 1378) |  |
| info | SK10 (report): Level edge: tier V mirror with one side +1 / +2 levels; the edge pooled (maximum likelihood) | reported; 66-74% for +1 and ≤ 85% for +2 if change 5 is adopted | L5 +1 short 77.5%; L5 +2 short 87.5%; edge 183 [117, 260] points per level |  |
| info | SK11 (report): Decisions over levels: rating points of X vs V ÷ rating points of +1 level | reported until phase C; then ≥ 1.8 | 0.43 |  |
| info | SK8 (gate): Ceiling (short): the two-rule script vs tier VII | ≤ 45% | 40.0% [24.8, 55.4] (n 40); Bell 20% |  |
| info | SK8 (gate): Ceiling (short): the two-rule script vs tier X | ≤ 30% | 42.5% [24.7, 60.3] (n 40); Bell 13% |  |
| FAIL | SK9 (gate): Floor: cheapest spam vs tier 0 (L1) | ≤ 40% | 67.5% [52.0, 82.2] (n 40) |  |
| FAIL | SK9 (gate): Floor: cheapest spam vs tier II (L1) | ≤ 25% | 57.5% [39.7, 75.3] (n 40) |  |
| info | SK9b (report): The new player: matches 3-20 proxy (starter plan, L1) vs tiers 0-II, pooled, live AI | 60-70% with change 3's floor on | 63.3% [54.4, 71.4] (n 120) (0: 62.5%, I: 62.5%, II: 65.0%) |  |
| info | SK12 (gate): Meta health: held ball longrange_ball vs tier VII (Short) | ≤ 45% | 42.5% [26.2, 58.8] (n 40); Bell 0% |  |
| info | SK12 (gate): Meta health: held ball shield_ball vs tier VII (Short) | ≤ 45% | 30.0% [15.1, 45.4] (n 40); Bell 3% |  |
| SKIP | SK12 (stub): Per-card match rows in their one-age windows | each card ±3 points | - | no reports/balance.json: run `sim-cli balance --mode full` (the release gate) |
| SKIP | SK12 (stub): Plan families (A16.13): no family wins ≥ 60% against every other | < 60% | - | needs change 4's family check (drop 1 on) |
| info | SK13 (gate): Attention: the two-rule script deciding every 3 s vs every 0.5 s (points lost) | ≤ 10 points | -3.8 points (slow twin 53.8% [39.8, 69.3] (n 40)) |  |
| info | SK14 (report): Legibility (partial): tier VII mirror, the side with the longer army lead wins; the side with more enemy value killed wins | ≥ 75% of tier VII mirrors (the match story's definitions are change 6's) | 77.5% [62.5, 87.7] (n 40); 67.5% [52.0, 79.9] (n 40) |  |
| SKIP | SK14 (stub): The Result's reason names the measured cause in 200 replayed losses | ≥ 80% (rope ≥ 90%) | - | needs change 2's reasons and change 6's classifier |

## Notes

- Smoke size: a row only fails on a clear failure (0% or 100% where the target lies between, or more than 15 points off); no row passes at this size (section 4).

## The board



| Row | Kind | What it measures | Value | Target | Verdict |
| --- | --- | --- | --- | --- | --- |
| SK1 | gate | Decisions matter: the two-rule script / bank only / counter only vs the plain script (same deck, both seats) | two-rule script 100.0% [91.2, 100.0] (n 40); bank only 80.0% [65.2, 93.1] (n 40); counter only 75.0% [59.8, 88.3] (n 40) | ≥ 85 / 70 / 70% | info |
| SK2 | gate | No single line: the best policy's round-robin mean over 9 others; best minus worst | steady_ctrbank 97.2% [85.8, 99.5] (n 36); spread 83.3 points (worst steady_no_research) | ≤ 85% while best − worst ≥ 50 points | info |
| SK3 | report | Lever age_window (change 1, short): the reference with the habit vs without, paired seeds (change 1's age-window lever (≥ +5 with change 1 on); smoke (judged when the change is built)) | 0.0 points [-15.9, 15.9] (n 40; Bell 30%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever horn_aware (change 2, short): the reference with the habit vs without, paired seeds (change 2's go/no-go for the horn band (≥ +5); smoke (judged when the change is built)) | 5.0 points [-10.7, 20.7] (n 40; Bell 30%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever siege_aware (change 2, short): the reference with the habit vs without, paired seeds (reported; the Siege advice and the Charge glow ship only at ≥ +5; smoke (judged when the change is built)) | 7.5 points [-8.8, 23.8] (n 40; Bell 33%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever cheapest_answer (change 4, short): the reference with the habit vs without, paired seeds (change 4's lever (≥ +5); smoke (judged when the change is built)) | -11.3 points [-26.5, 5.4] (n 40; Bell 33%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever fall_back (change 7, short): the reference with the habit vs without, paired seeds (change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); smoke (judged when the change is built)) | 8.8 points [-5.4, 23.7] (n 40; Bell 20%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | stub | Lever power_read (change 8) with against without (needs change 8 (caught committed) and drop 1 states) | - | +3 to +12 points | skipped |
| SK3 | stub | Lever muster_punish (change 9) with against without (needs change 9 (the Legendary musters)) | - | +3 to +12 points | skipped |
| SK3 | stub | Lever single_value (change 11) with against without (needs change 11 (Single out)) | - | +3 to +12 points | skipped |
| SK3 | stub | Lever lead (change item 28) with against without (needs item 28's Lead (prototype on lead-proto)) | - | +3 to +12 points | skipped |
| SK3 | stub | Lever cache_aware (change 13) with against without (needs change 13 (the Supply Cache, conditional)) | - | +3 to +12 points | skipped |
| SK4 | gate | Greed is punishable by banking: the two-rule script vs greedy_open | 97.5% [87.1, 100.0] (n 40) | ≥ 70% | info |
| SK4 | stub | The same with the Mint in the greedy plan (needs item 42's Mint (MINT-42, behind its switch)) | - | ≥ 70% | skipped |
| SK4b | trigger | Greed is punishable early: the steady opener (trains from 0:06, does not bank) vs greedy_open (smoke) | 67.5% [51.2, 83.8] (n 40) | ≥ 40% (trigger: decides change 13, never blocks) | info |
| SK5 | gate | The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first | 50.0% [35.2, 64.8] (n 40) | ≥ 70% | fail |
| SK5 | gate | Tier VII mirror (short): gap between first evolves, median and p90 | 0.8 s; p90 6.8 s (n 40) | median 5-15 s, p90 ≤ 30 s | info |
| SK5 | gate | Tier VII mirror (short): the first evolver wins | 51.9% [34.0, 69.3] (n 27) | 55-65% | info |
| SK6 | gate | The arc, tier VII mirror (Short): army-lead changes, median (lead rule: TIMELINE_RULES (×1.25 and +100 gold for 5 s)) | 4.0 | ≥ 2 | info |
| SK6 | gate | The arc, tier VII mirror (Short): the winner trailed by ≥ 20 base points at some time | 17.5% [8.7, 31.9] (n 40) | 10-30% | info |
| SK6b | trigger | The early score, tier VII mirror (short): the loser's base damage landed before Overdrive (median); time left at the first 25-point base lead (median) | 0.0%; 60 s | ≥ 15%; ≥ 90 s (trigger: decides change 13, never blocks) | info |
| SK7 | report | Tier ladder: adjacent tiers head to head (higher tier, L7, Short) | 1v0 55.0%, 2v1 40.0%, 3v2 90.0%, 4v3 60.0%, 5v4 70.0%, 6v5 60.0%, 7v6 60.0%, 8v7 35.0%, 9v8 60.0%, 10v9 40.0% | each pair 55-65% (after phase B: 0-VII where change 3's A/B found a lever; after phase C: all) | info |
| SK7 | report | Tier VII vs V; tier X vs VII | 63.8% [48.9, 78.6] (n 40); 40.0% [23.2, 56.8] (n 40) | ≥ 65%; ≥ 60% (after phase C) | info |
| SK7 | report | V → X in rating points (refitted anchors, tier V kept); the narrowest arena range | 78; tar_pits 0 (anchors 736, 736, 736, 1082, 1153, 1300, 1370, 1378, 1378, 1378, 1378) | ≥ 300; ≥ 150 (after phase C) | info |
| SK10 | report | Level edge: tier V mirror with one side +1 / +2 levels; the edge pooled (maximum likelihood) | L5 +1 short 77.5%; L5 +2 short 87.5%; edge 183 [117, 260] points per level | reported; 66-74% for +1 and ≤ 85% for +2 if change 5 is adopted | info |
| SK11 | report | Decisions over levels: rating points of X vs V ÷ rating points of +1 level | 0.43 | reported until phase C; then ≥ 1.8 | info |
| SK8 | gate | Ceiling (short): the two-rule script vs tier VII | 40.0% [24.8, 55.4] (n 40); Bell 20% | ≤ 45% | info |
| SK8 | gate | Ceiling (short): the two-rule script vs tier X | 42.5% [24.7, 60.3] (n 40); Bell 13% | ≤ 30% | info |
| SK9 | gate | Floor: cheapest spam vs tier 0 (L1) | 67.5% [52.0, 82.2] (n 40) | ≤ 40% | fail |
| SK9 | gate | Floor: cheapest spam vs tier II (L1) | 57.5% [39.7, 75.3] (n 40) | ≤ 25% | fail |
| SK9b | report | The new player: matches 3-20 proxy (starter plan, L1) vs tiers 0-II, pooled, live AI | 63.3% [54.4, 71.4] (n 120) (0: 62.5%, I: 62.5%, II: 65.0%) | 60-70% with change 3's floor on | info |
| SK12 | gate | Meta health: held ball longrange_ball vs tier VII (Short) | 42.5% [26.2, 58.8] (n 40); Bell 0% | ≤ 45% | info |
| SK12 | gate | Meta health: held ball shield_ball vs tier VII (Short) | 30.0% [15.1, 45.4] (n 40); Bell 3% | ≤ 45% | info |
| SK12 | stub | Per-card match rows in their one-age windows (no reports/balance.json: run `sim-cli balance --mode full` (the release gate)) | - | each card ±3 points | skipped |
| SK12 | stub | Plan families (A16.13): no family wins ≥ 60% against every other (needs change 4's family check (drop 1 on)) | - | < 60% | skipped |
| SK13 | gate | Attention: the two-rule script deciding every 3 s vs every 0.5 s (points lost) | -3.8 points (slow twin 53.8% [39.8, 69.3] (n 40)) | ≤ 10 points | info |
| SK14 | report | Legibility (partial): tier VII mirror, the side with the longer army lead wins; the side with more enemy value killed wins | 77.5% [62.5, 87.7] (n 40); 67.5% [52.0, 79.9] (n 40) | ≥ 75% of tier VII mirrors (the match story's definitions are change 6's) | info |
| SK14 | stub | The Result's reason names the measured cause in 200 replayed losses (needs change 2's reasons and change 6's classifier) | - | ≥ 80% (rope ≥ 90%) | skipped |



## SK2 round robin (each policy against the other nine, both seats)



| Policy | Mean score [95% CI] |
| --- | --- |
| steady_ctrbank | 97.2% [85.8, 99.5] (n 36) |
| steady_counter | 83.3% [68.1, 92.1] (n 36) |
| steady_wave | 69.4% [53.1, 82.0] (n 36) |
| steady_late_evolve | 58.3% [42.2, 72.9] (n 36) |
| steady_eco | 50.0% [34.5, 65.5] (n 36) |
| steady_two_turrets | 41.7% [27.1, 57.8] (n 36) |
| steady_no_power | 38.9% [24.8, 55.1] (n 36) |
| steady | 25.0% [13.8, 41.1] (n 36) |
| steady_no_turret | 22.2% [11.7, 38.1] (n 36) |
| steady_no_research | 13.9% [6.1, 28.7] (n 36) |



## Tier VII mirrors (timeline rows)



| Mirror | Matches | Median length | Bell | Evolve gap median / p90 | First evolver wins | Lead changes | Winner trailed ≥ 20 | Loser damage before Overdrive | Time left at first 25-point lead | Army-lead holder wins | Trade leader wins |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mirror7.short | 40 | 455 s | 10.0% | 0.8 / 6.8 s | 51.9% [34.0, 69.3] (n 27) | 4.0 | 17.5% [8.7, 31.9] (n 40) | 0.0% | 60 s | 77.5% [62.5, 87.7] (n 40) | 67.5% [52.0, 79.9] (n 40) |



## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| sk1.steady_ctrbank | 40 | 100.0% [91.2, 100.0] (n 40) | 0% | 413 s |
| sk1.steady_wave | 40 | 80.0% [65.2, 93.1] (n 40) | 3% | 437 s |
| sk1.steady_counter | 40 | 75.0% [59.8, 88.3] (n 40) | 0% | 420 s |
| sk2.steady_ctrbank.steady_counter | 4 | 100.0% [51.0, 100.0] (n 4) | 25% | 480 s |
| sk2.steady_ctrbank.steady_wave | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 468 s |
| sk2.steady_ctrbank.steady | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 418 s |
| sk2.steady_ctrbank.steady_no_research | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 416 s |
| sk2.steady_ctrbank.steady_no_turret | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 399 s |
| sk2.steady_ctrbank.steady_two_turrets | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 422 s |
| sk2.steady_ctrbank.steady_eco | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 439 s |
| sk2.steady_ctrbank.steady_late_evolve | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 431 s |
| sk2.steady_ctrbank.steady_no_power | 4 | 75.0% [26.0, 100.0] (n 4) | 0% | 420 s |
| sk2.steady_counter.steady_wave | 4 | 75.0% [26.0, 100.0] (n 4) | 0% | 425 s |
| sk2.steady_counter.steady | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 414 s |
| sk2.steady_counter.steady_no_research | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 408 s |
| sk2.steady_counter.steady_no_turret | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 401 s |
| sk2.steady_counter.steady_two_turrets | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 424 s |
| sk2.steady_counter.steady_eco | 4 | 75.0% [26.0, 100.0] (n 4) | 0% | 429 s |
| sk2.steady_counter.steady_late_evolve | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 413 s |
| sk2.steady_counter.steady_no_power | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 428 s |
| sk2.steady_wave.steady | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 458 s |
| sk2.steady_wave.steady_no_research | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 457 s |
| sk2.steady_wave.steady_no_turret | 4 | 75.0% [26.0, 100.0] (n 4) | 0% | 426 s |
| sk2.steady_wave.steady_two_turrets | 4 | 75.0% [26.0, 100.0] (n 4) | 0% | 460 s |
| sk2.steady_wave.steady_eco | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 466 s |
| sk2.steady_wave.steady_late_evolve | 4 | 75.0% [26.0, 100.0] (n 4) | 0% | 444 s |
| sk2.steady_wave.steady_no_power | 4 | 75.0% [26.0, 100.0] (n 4) | 0% | 410 s |
| sk2.steady.steady_no_research | 4 | 50.0% [15.0, 85.0] (n 4) | 0% | 440 s |
| sk2.steady.steady_no_turret | 4 | 75.0% [26.0, 100.0] (n 4) | 0% | 409 s |
| sk2.steady.steady_two_turrets | 4 | 0.0% [0.0, 49.0] (n 4) | 0% | 431 s |
| sk2.steady.steady_eco | 4 | 0.0% [0.0, 49.0] (n 4) | 0% | 448 s |
| sk2.steady.steady_late_evolve | 4 | 25.0% [0.0, 74.0] (n 4) | 0% | 441 s |
| sk2.steady.steady_no_power | 4 | 75.0% [26.0, 100.0] (n 4) | 0% | 416 s |
| sk2.steady_no_research.steady_no_turret | 4 | 25.0% [0.0, 74.0] (n 4) | 0% | 429 s |
| sk2.steady_no_research.steady_two_turrets | 4 | 0.0% [0.0, 49.0] (n 4) | 0% | 441 s |
| sk2.steady_no_research.steady_eco | 4 | 25.0% [0.0, 74.0] (n 4) | 0% | 437 s |
| sk2.steady_no_research.steady_late_evolve | 4 | 0.0% [0.0, 49.0] (n 4) | 0% | 451 s |
| sk2.steady_no_research.steady_no_power | 4 | 25.0% [0.0, 74.0] (n 4) | 25% | 454 s |
| sk2.steady_no_turret.steady_two_turrets | 4 | 25.0% [0.0, 74.0] (n 4) | 0% | 435 s |
| sk2.steady_no_turret.steady_eco | 4 | 25.0% [0.0, 74.0] (n 4) | 0% | 425 s |
| sk2.steady_no_turret.steady_late_evolve | 4 | 0.0% [0.0, 49.0] (n 4) | 0% | 412 s |
| sk2.steady_no_turret.steady_no_power | 4 | 25.0% [0.0, 74.0] (n 4) | 0% | 422 s |
| sk2.steady_two_turrets.steady_eco | 4 | 25.0% [0.0, 74.0] (n 4) | 0% | 443 s |
| sk2.steady_two_turrets.steady_late_evolve | 4 | 25.0% [0.0, 74.0] (n 4) | 0% | 428 s |
| sk2.steady_two_turrets.steady_no_power | 4 | 25.0% [0.0, 74.0] (n 4) | 0% | 427 s |
| sk2.steady_eco.steady_late_evolve | 4 | 50.0% [15.0, 85.0] (n 4) | 0% | 426 s |
| sk2.steady_eco.steady_no_power | 4 | 50.0% [15.0, 85.0] (n 4) | 0% | 433 s |
| sk2.steady_late_evolve.steady_no_power | 4 | 100.0% [51.0, 100.0] (n 4) | 0% | 421 s |
| sk3.age_window.short | 40 | 50.0% [34.1, 65.9] (n 40) | 30% | 490 s |
| sk3.horn_aware.short | 40 | 55.0% [39.3, 70.7] (n 40) | 30% | 494 s |
| sk3.siege_aware.short | 40 | 57.5% [41.2, 73.8] (n 40) | 33% | 503 s |
| sk3.cheapest_answer.short | 40 | 38.8% [23.5, 55.4] (n 40) | 33% | 502 s |
| sk3.fall_back.short | 40 | 58.8% [44.6, 73.7] (n 40) | 20% | 479 s |
| sk4 | 40 | 97.5% [87.1, 100.0] (n 40) | 0% | 419 s |
| sk4b | 40 | 67.5% [51.2, 83.8] (n 40) | 0% | 437 s |
| sk7.1v0 | 40 | 55.0% [39.8, 69.3] (n 40) | 0% | 357 s |
| sk7.2v1 | 40 | 40.0% [26.3, 55.4] (n 40) | 0% | 384 s |
| sk7.3v2 | 40 | 90.0% [76.9, 99.0] (n 40) | 0% | 323 s |
| sk7.4v3 | 40 | 60.0% [44.6, 73.7] (n 40) | 0% | 442 s |
| sk7.5v4 | 40 | 70.0% [54.6, 84.9] (n 40) | 0% | 444 s |
| sk7.6v5 | 40 | 60.0% [44.6, 75.2] (n 40) | 5% | 449 s |
| sk7.7v6 | 40 | 60.0% [44.6, 75.2] (n 40) | 5% | 450 s |
| sk7.8v7 | 40 | 35.0% [18.9, 51.1] (n 40) | 3% | 453 s |
| sk7.9v8 | 40 | 60.0% [44.6, 75.2] (n 40) | 0% | 472 s |
| sk7.10v9 | 40 | 40.0% [24.8, 55.4] (n 40) | 5% | 464 s |
| sk7.7v5 | 40 | 63.8% [48.9, 78.6] (n 40) | 3% | 441 s |
| sk7.10v7 | 40 | 40.0% [23.2, 56.8] (n 40) | 0% | 459 s |
| sk8.7.short | 40 | 40.0% [24.8, 55.4] (n 40) | 20% | 473 s |
| sk8.10.short | 40 | 42.5% [24.7, 60.3] (n 40) | 13% | 479 s |
| sk9.0 | 40 | 67.5% [52.0, 82.2] (n 40) | 0% | 391 s |
| sk9.2 | 40 | 57.5% [39.7, 75.3] (n 40) | 0% | 409 s |
| sk9b.0 | 40 | 62.5% [46.8, 78.2] (n 40) | 0% | 392 s |
| sk9b.1 | 40 | 62.5% [47.0, 76.5] (n 40) | 0% | 404 s |
| sk9b.2 | 40 | 65.0% [49.5, 79.4] (n 40) | 0% | 405 s |
| sk10.L5.1.short | 40 | 77.5% [62.5, 92.5] (n 40) | 0% | 418 s |
| sk10.L5.2.short | 40 | 87.5% [73.9, 97.2] (n 40) | 0% | 430 s |
| sk12.longrange_ball | 40 | 42.5% [26.2, 58.8] (n 40) | 0% | 440 s |
| sk12.shield_ball | 40 | 30.0% [15.1, 45.4] (n 40) | 3% | 451 s |
| sk13 | 40 | 53.8% [39.8, 69.3] (n 40) | 18% | 490 s |



Bots: src/ai. 1580 matches.
