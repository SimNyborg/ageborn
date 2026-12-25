# Ageborn skill board (item 58, change 0): does a better player win more with the same cards?

Generated 2026-12-25T02:31:05.816Z in 3065.4 s by `tools/skill`.

**Checks:** 10 pass, 10 fail, 9 skipped, 20 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| rows | all |
| guardMatches | 200 |
| detectMatches | 800 |
| robinMatches | 40 |
| formats | ["short","standard"] |
| level | 7 |
| floorLevel | 1 |
| botRules | [] |
| seed | 58001 |
| workers | 3 |
| contentHash | 7261ed9b |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 32600 |  |
| PASS | SK1 (gate): Decisions matter: the two-rule script / bank only / counter only vs the plain script (same deck, both seats) | ≥ 85 / 70 / 70% | two-rule script 99.0% [96.4, 100.0] (n 200); bank only 80.5% [74.5, 86.2] (n 200); counter only 86.0% [80.5, 90.8] (n 200) |  |
| FAIL | SK2 (gate): No single line: the best policy's round-robin mean over 9 others; best minus worst | ≤ 85% while best − worst ≥ 50 points | steady_ctrbank 91.1% [87.7, 93.6] (n 360); spread 71.4 points (worst steady_no_research) |  |
| info | SK3 (report): Lever age_window (change 1, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | -3.4 points [-6.8, 0.1] (n 800; Bell 39%) | change 1's age-window lever (≥ +5 with change 1 on); would fail (judged when the change is built) |
| info | SK3 (report): Lever age_window (change 1, standard): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 1.9 points [-1.5, 5.4] (n 800; Bell 40%) | change 1's age-window lever (≥ +5 with change 1 on); would fail (judged when the change is built) |
| info | SK3 (report): Lever horn_aware (change 2, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 1.6 points [-1.8, 5.1] (n 800; Bell 36%) | change 2's go/no-go for the horn band (≥ +5); would fail (judged when the change is built) |
| info | SK3 (report): Lever horn_aware (change 2, standard): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | -2.9 points [-6.4, 0.6] (n 800; Bell 38%) | change 2's go/no-go for the horn band (≥ +5); would fail (judged when the change is built) |
| info | SK3 (report): Lever siege_aware (change 2, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 1.2 points [-2.2, 4.7] (n 800; Bell 31%) | reported; the Siege advice and the Charge glow ship only at ≥ +5; would fail (judged when the change is built) |
| info | SK3 (report): Lever siege_aware (change 2, standard): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | 0.7 points [-2.7, 4.2] (n 800; Bell 38%) | reported; the Siege advice and the Charge glow ship only at ≥ +5; would fail (judged when the change is built) |
| info | SK3 (report): Lever cheapest_answer (change 4, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | -1.8 points [-5.2, 1.7] (n 800; Bell 34%) | change 4's lever (≥ +5); would fail (judged when the change is built) |
| info | SK3 (report): Lever cheapest_answer (change 4, standard): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | -4.1 points [-7.6, -0.7] (n 800; Bell 38%) | change 4's lever (≥ +5); would fail (judged when the change is built) |
| info | SK3 (report): Lever fall_back (change 7, short): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | -2.4 points [-5.9, 1.1] (n 800; Bell 21%) | change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); would fail (judged when the change is built) |
| info | SK3 (report): Lever fall_back (change 7, standard): the reference with the habit vs without, paired seeds | +3 to +12 points, interval excludes 0, none above +15 | -9.8 points [-13.3, -6.2] (n 800; Bell 27%) | change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); would fail (judged when the change is built) |
| SKIP | SK3 (stub): Lever power_read (change 8) with against without | +3 to +12 points | - | needs change 8 (caught committed) and drop 1 states |
| SKIP | SK3 (stub): Lever muster_punish (change 9) with against without | +3 to +12 points | - | needs change 9 (the Legendary musters) |
| SKIP | SK3 (stub): Lever single_value (change 11) with against without | +3 to +12 points | - | needs change 11 (Single out) |
| SKIP | SK3 (stub): Lever lead (change item 28) with against without | +3 to +12 points | - | needs item 28's Lead (prototype on lead-proto) |
| SKIP | SK3 (stub): Lever cache_aware (change 13) with against without | +3 to +12 points | - | needs change 13 (the Supply Cache, conditional) |
| PASS | SK4 (gate): Greed is punishable by banking: the two-rule script vs greedy_open | ≥ 70% | 95.0% [91.0, 98.0] (n 200) |  |
| SKIP | SK4 (stub): The same with the Mint in the greedy plan | ≥ 70% | - | needs item 42's Mint (MINT-42, behind its switch) |
| info | SK4b (trigger): Greed is punishable early: the steady opener (trains from 0:06, does not bank) vs greedy_open | ≥ 40% (trigger: decides change 13, never blocks) | 70.0% [63.3, 76.1] (n 200) | trigger passes |
| FAIL | SK5 (gate): The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first | ≥ 70% | 41.5% [34.9, 48.4] (n 200) |  |
| FAIL | SK5 (gate): Tier VII mirror (short): gap between first evolves, median and p90 | median 5-15 s, p90 ≤ 30 s | 0.8 s; p90 6.8 s (n 200) |  |
| PASS | SK5 (gate): Tier VII mirror (short): the first evolver wins | 55-65% | 57.5% [48.6, 66.0] (n 120) |  |
| FAIL | SK5 (gate): Tier VII mirror (standard): gap between first evolves, median and p90 | median 5-15 s, p90 ≤ 30 s | 0.8 s; p90 6.8 s (n 200) |  |
| FAIL | SK5 (gate): Tier VII mirror (standard): the first evolver wins | 55-65% | 52.5% [43.6, 61.2] (n 120) |  |
| PASS | SK6 (gate): The arc, tier VII mirror (Short): army-lead changes, median | ≥ 2 | 4.0 | lead rule: TIMELINE_RULES (×1.25 and +100 gold for 5 s) |
| PASS | SK6 (gate): The arc, tier VII mirror (Short): the winner trailed by ≥ 20 base points at some time | 10-30% | 15.0% [10.7, 20.6] (n 200) |  |
| info | SK6b (trigger): The early score, tier VII mirror (short): the loser's base damage landed before Overdrive (median); time left at the first 25-point base lead (median) | ≥ 15%; ≥ 90 s (trigger: decides change 13, never blocks) | 0.0%; 51 s | trigger fails |
| info | SK6b (report): The early score, tier VII mirror (standard): the loser's base damage landed before Overdrive (median); time left at the first 25-point base lead (median) | reported | 0.0%; 109 s |  |
| info | SK7 (report): Tier ladder: adjacent tiers head to head (higher tier, L7, Short) | each pair 55-65% (after phase B: 0-VII where change 3's A/B found a lever; after phase C: all) | 1v0 60.4%, 2v1 50.5%, 3v2 87.5%, 4v3 53.9%, 5v4 78.0%, 6v5 50.9%, 7v6 56.8%, 8v7 45.6%, 9v8 50.9%, 10v9 48.9% |  |
| info | SK7 (report): Tier VII vs V; tier X vs VII | ≥ 65%; ≥ 60% (after phase C) | 58.3% [54.6, 61.9] (n 800); 48.8% [45.2, 52.3] (n 800) |  |
| info | SK7 (report): V → X in rating points (refitted anchors, tier V kept); the narrowest arena range | ≥ 300; ≥ 150 (after phase C) | 31 points; narrowest chrono_rift, 0 points (anchors 638, 712, 715, 1053, 1080, 1300, 1306, 1331, 1331, 1331, 1331, pooled where a pair measured below zero) |  |
| info | SK10 (report): Level edge: tier V mirror with one side +1 / +2 levels; the edge pooled (maximum likelihood) | reported; 66-74% for +1 and ≤ 85% for +2 if change 5 is adopted | L5 +1 short 78.6%; L5 +2 short 90.4%; L3 +1 short 80.3%; L8 +1 short 76.6%; L5 +1 standard 80.1%; L5 +2 standard 89.6%; L3 +1 standard 80.3%; L8 +1 standard 76.3%; edge 213 [204, 223] points per level |  |
| info | SK11 (report): Decisions over levels: rating points of X vs V ÷ rating points of +1 level | reported until phase C; then ≥ 1.8 | 0.15 |  |
| FAIL | SK8 (gate): Ceiling (short): the two-rule script vs tier VII | ≤ 45% | 45.1% [41.5, 48.7] (n 800); Bell 14% |  |
| FAIL | SK8 (gate): Ceiling (short): the two-rule script vs tier X | ≤ 30% | 43.8% [40.2, 47.4] (n 800); Bell 17% |  |
| PASS | SK8 (gate): Ceiling (standard): the two-rule script vs tier VII | ≤ 45% | 44.4% [41.0, 48.0] (n 800); Bell 32% |  |
| FAIL | SK8 (gate): Ceiling (standard): the two-rule script vs tier X | ≤ 30% | 36.8% [33.5, 40.1] (n 800); Bell 41% |  |
| FAIL | SK9 (gate): Floor: cheapest spam vs tier 0 (L1) | ≤ 40% | 73.0% [66.4, 79.6] (n 200) |  |
| FAIL | SK9 (gate): Floor: cheapest spam vs tier II (L1) | ≤ 25% | 62.0% [55.1, 68.7] (n 200) |  |
| info | SK9b (report): The new player: matches 3-20 proxy (starter plan, L1) vs tiers 0-II, pooled, live AI | 60-70% with change 3's floor on | 64.3% [60.4, 68.1] (n 600) (0: 71.5%, I: 66.5%, II: 55.0%) |  |
| PASS | SK12 (gate): Meta health: held ball longrange_ball vs tier VII (Short) | ≤ 45% | 36.5% [30.1, 43.4] (n 200); Bell 1% |  |
| PASS | SK12 (gate): Meta health: held ball shield_ball vs tier VII (Short) | ≤ 45% | 35.0% [28.5, 41.8] (n 200); Bell 5% |  |
| SKIP | SK12 (stub): Per-card match rows in their one-age windows | each card ±3 points | - | no reports/balance.json: run `sim-cli balance --mode full` (the release gate) |
| SKIP | SK12 (stub): Plan families (A16.13): no family wins ≥ 60% against every other | < 60% | - | needs change 4's family check (drop 1 on) |
| PASS | SK13 (gate): Attention: the two-rule script deciding every 3 s vs every 0.5 s (points lost) | ≤ 10 points | -5.7 points (slow twin 55.7% [52.3, 59.2] (n 800)) |  |
| info | SK14 (report): Legibility (partial): tier VII mirror, the side with the longer army lead wins; the side with more enemy value killed wins | ≥ 75% of tier VII mirrors (the match story's definitions are change 6's) | 81.4% [75.4, 86.2] (n 199); 59.3% [52.4, 65.9] (n 199) |  |
| SKIP | SK14 (stub): The Result's reason names the measured cause in 200 replayed losses | ≥ 80% (rope ≥ 90%) | - | needs change 2's reasons and change 6's classifier |

## The board



| Row | Kind | What it measures | Value | Target | Verdict |
| --- | --- | --- | --- | --- | --- |
| SK1 | gate | Decisions matter: the two-rule script / bank only / counter only vs the plain script (same deck, both seats) | two-rule script 99.0% [96.4, 100.0] (n 200); bank only 80.5% [74.5, 86.2] (n 200); counter only 86.0% [80.5, 90.8] (n 200) | ≥ 85 / 70 / 70% | pass |
| SK2 | gate | No single line: the best policy's round-robin mean over 9 others; best minus worst | steady_ctrbank 91.1% [87.7, 93.6] (n 360); spread 71.4 points (worst steady_no_research) | ≤ 85% while best − worst ≥ 50 points | fail |
| SK3 | report | Lever age_window (change 1, short): the reference with the habit vs without, paired seeds (change 1's age-window lever (≥ +5 with change 1 on); would fail (judged when the change is built)) | -3.4 points [-6.8, 0.1] (n 800; Bell 39%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever age_window (change 1, standard): the reference with the habit vs without, paired seeds (change 1's age-window lever (≥ +5 with change 1 on); would fail (judged when the change is built)) | 1.9 points [-1.5, 5.4] (n 800; Bell 40%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever horn_aware (change 2, short): the reference with the habit vs without, paired seeds (change 2's go/no-go for the horn band (≥ +5); would fail (judged when the change is built)) | 1.6 points [-1.8, 5.1] (n 800; Bell 36%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever horn_aware (change 2, standard): the reference with the habit vs without, paired seeds (change 2's go/no-go for the horn band (≥ +5); would fail (judged when the change is built)) | -2.9 points [-6.4, 0.6] (n 800; Bell 38%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever siege_aware (change 2, short): the reference with the habit vs without, paired seeds (reported; the Siege advice and the Charge glow ship only at ≥ +5; would fail (judged when the change is built)) | 1.2 points [-2.2, 4.7] (n 800; Bell 31%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever siege_aware (change 2, standard): the reference with the habit vs without, paired seeds (reported; the Siege advice and the Charge glow ship only at ≥ +5; would fail (judged when the change is built)) | 0.7 points [-2.7, 4.2] (n 800; Bell 38%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever cheapest_answer (change 4, short): the reference with the habit vs without, paired seeds (change 4's lever (≥ +5); would fail (judged when the change is built)) | -1.8 points [-5.2, 1.7] (n 800; Bell 34%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever cheapest_answer (change 4, standard): the reference with the habit vs without, paired seeds (change 4's lever (≥ +5); would fail (judged when the change is built)) | -4.1 points [-7.6, -0.7] (n 800; Bell 38%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever fall_back (change 7, short): the reference with the habit vs without, paired seeds (change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); would fail (judged when the change is built)) | -2.4 points [-5.9, 1.1] (n 800; Bell 21%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | report | Lever fall_back (change 7, standard): the reference with the habit vs without, paired seeds (change 7's gate on item 12 (≥ 50% against the reference with item 12's tree on); would fail (judged when the change is built)) | -9.8 points [-13.3, -6.2] (n 800; Bell 27%) | +3 to +12 points, interval excludes 0, none above +15 | info |
| SK3 | stub | Lever power_read (change 8) with against without (needs change 8 (caught committed) and drop 1 states) | - | +3 to +12 points | skipped |
| SK3 | stub | Lever muster_punish (change 9) with against without (needs change 9 (the Legendary musters)) | - | +3 to +12 points | skipped |
| SK3 | stub | Lever single_value (change 11) with against without (needs change 11 (Single out)) | - | +3 to +12 points | skipped |
| SK3 | stub | Lever lead (change item 28) with against without (needs item 28's Lead (prototype on lead-proto)) | - | +3 to +12 points | skipped |
| SK3 | stub | Lever cache_aware (change 13) with against without (needs change 13 (the Supply Cache, conditional)) | - | +3 to +12 points | skipped |
| SK4 | gate | Greed is punishable by banking: the two-rule script vs greedy_open | 95.0% [91.0, 98.0] (n 200) | ≥ 70% | pass |
| SK4 | stub | The same with the Mint in the greedy plan (needs item 42's Mint (MINT-42, behind its switch)) | - | ≥ 70% | skipped |
| SK4b | trigger | Greed is punishable early: the steady opener (trains from 0:06, does not bank) vs greedy_open (trigger passes) | 70.0% [63.3, 76.1] (n 200) | ≥ 40% (trigger: decides change 13, never blocks) | info |
| SK5 | gate | The race follows the fights: in the decisive pair (two-rule script vs plain), the winner pressed Evolve first | 41.5% [34.9, 48.4] (n 200) | ≥ 70% | fail |
| SK5 | gate | Tier VII mirror (short): gap between first evolves, median and p90 | 0.8 s; p90 6.8 s (n 200) | median 5-15 s, p90 ≤ 30 s | fail |
| SK5 | gate | Tier VII mirror (short): the first evolver wins | 57.5% [48.6, 66.0] (n 120) | 55-65% | pass |
| SK5 | gate | Tier VII mirror (standard): gap between first evolves, median and p90 | 0.8 s; p90 6.8 s (n 200) | median 5-15 s, p90 ≤ 30 s | fail |
| SK5 | gate | Tier VII mirror (standard): the first evolver wins | 52.5% [43.6, 61.2] (n 120) | 55-65% | fail |
| SK6 | gate | The arc, tier VII mirror (Short): army-lead changes, median (lead rule: TIMELINE_RULES (×1.25 and +100 gold for 5 s)) | 4.0 | ≥ 2 | pass |
| SK6 | gate | The arc, tier VII mirror (Short): the winner trailed by ≥ 20 base points at some time | 15.0% [10.7, 20.6] (n 200) | 10-30% | pass |
| SK6b | trigger | The early score, tier VII mirror (short): the loser's base damage landed before Overdrive (median); time left at the first 25-point base lead (median) (trigger fails) | 0.0%; 51 s | ≥ 15%; ≥ 90 s (trigger: decides change 13, never blocks) | info |
| SK6b | report | The early score, tier VII mirror (standard): the loser's base damage landed before Overdrive (median); time left at the first 25-point base lead (median) | 0.0%; 109 s | reported | info |
| SK7 | report | Tier ladder: adjacent tiers head to head (higher tier, L7, Short) | 1v0 60.4%, 2v1 50.5%, 3v2 87.5%, 4v3 53.9%, 5v4 78.0%, 6v5 50.9%, 7v6 56.8%, 8v7 45.6%, 9v8 50.9%, 10v9 48.9% | each pair 55-65% (after phase B: 0-VII where change 3's A/B found a lever; after phase C: all) | info |
| SK7 | report | Tier VII vs V; tier X vs VII | 58.3% [54.6, 61.9] (n 800); 48.8% [45.2, 52.3] (n 800) | ≥ 65%; ≥ 60% (after phase C) | info |
| SK7 | report | V → X in rating points (refitted anchors, tier V kept); the narrowest arena range | 31 points; narrowest chrono_rift, 0 points (anchors 638, 712, 715, 1053, 1080, 1300, 1306, 1331, 1331, 1331, 1331, pooled where a pair measured below zero) | ≥ 300; ≥ 150 (after phase C) | info |
| SK10 | report | Level edge: tier V mirror with one side +1 / +2 levels; the edge pooled (maximum likelihood) | L5 +1 short 78.6%; L5 +2 short 90.4%; L3 +1 short 80.3%; L8 +1 short 76.6%; L5 +1 standard 80.1%; L5 +2 standard 89.6%; L3 +1 standard 80.3%; L8 +1 standard 76.3%; edge 213 [204, 223] points per level | reported; 66-74% for +1 and ≤ 85% for +2 if change 5 is adopted | info |
| SK11 | report | Decisions over levels: rating points of X vs V ÷ rating points of +1 level | 0.15 | reported until phase C; then ≥ 1.8 | info |
| SK8 | gate | Ceiling (short): the two-rule script vs tier VII | 45.1% [41.5, 48.7] (n 800); Bell 14% | ≤ 45% | fail |
| SK8 | gate | Ceiling (short): the two-rule script vs tier X | 43.8% [40.2, 47.4] (n 800); Bell 17% | ≤ 30% | fail |
| SK8 | gate | Ceiling (standard): the two-rule script vs tier VII | 44.4% [41.0, 48.0] (n 800); Bell 32% | ≤ 45% | pass |
| SK8 | gate | Ceiling (standard): the two-rule script vs tier X | 36.8% [33.5, 40.1] (n 800); Bell 41% | ≤ 30% | fail |
| SK9 | gate | Floor: cheapest spam vs tier 0 (L1) | 73.0% [66.4, 79.6] (n 200) | ≤ 40% | fail |
| SK9 | gate | Floor: cheapest spam vs tier II (L1) | 62.0% [55.1, 68.7] (n 200) | ≤ 25% | fail |
| SK9b | report | The new player: matches 3-20 proxy (starter plan, L1) vs tiers 0-II, pooled, live AI | 64.3% [60.4, 68.1] (n 600) (0: 71.5%, I: 66.5%, II: 55.0%) | 60-70% with change 3's floor on | info |
| SK12 | gate | Meta health: held ball longrange_ball vs tier VII (Short) | 36.5% [30.1, 43.4] (n 200); Bell 1% | ≤ 45% | pass |
| SK12 | gate | Meta health: held ball shield_ball vs tier VII (Short) | 35.0% [28.5, 41.8] (n 200); Bell 5% | ≤ 45% | pass |
| SK12 | stub | Per-card match rows in their one-age windows (no reports/balance.json: run `sim-cli balance --mode full` (the release gate)) | - | each card ±3 points | skipped |
| SK12 | stub | Plan families (A16.13): no family wins ≥ 60% against every other (needs change 4's family check (drop 1 on)) | - | < 60% | skipped |
| SK13 | gate | Attention: the two-rule script deciding every 3 s vs every 0.5 s (points lost) | -5.7 points (slow twin 55.7% [52.3, 59.2] (n 800)) | ≤ 10 points | pass |
| SK14 | report | Legibility (partial): tier VII mirror, the side with the longer army lead wins; the side with more enemy value killed wins | 81.4% [75.4, 86.2] (n 199); 59.3% [52.4, 65.9] (n 199) | ≥ 75% of tier VII mirrors (the match story's definitions are change 6's) | info |
| SK14 | stub | The Result's reason names the measured cause in 200 replayed losses (needs change 2's reasons and change 6's classifier) | - | ≥ 80% (rope ≥ 90%) | skipped |



## SK2 round robin (each policy against the other nine, both seats)



| Policy | Mean score [95% CI] |
| --- | --- |
| steady_ctrbank | 91.1% [87.7, 93.6] (n 360) |
| steady_counter | 76.7% [72.0, 80.7] (n 360) |
| steady_wave | 70.8% [65.9, 75.3] (n 360) |
| steady_eco | 61.9% [56.8, 66.8] (n 360) |
| steady_late_evolve | 47.2% [42.1, 52.4] (n 360) |
| steady_two_turrets | 38.6% [33.7, 43.7] (n 360) |
| steady | 35.6% [30.8, 40.6] (n 360) |
| steady_no_power | 30.6% [26.0, 35.5] (n 360) |
| steady_no_turret | 27.8% [23.4, 32.6] (n 360) |
| steady_no_research | 19.7% [15.9, 24.1] (n 360) |



## Tier VII mirrors (timeline rows)



| Mirror | Matches | Median length | Bell | Evolve gap median / p90 | First evolver wins | Lead changes | Winner trailed ≥ 20 | Loser damage before Overdrive | Time left at first 25-point lead | Army-lead holder wins | Trade leader wins |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mirror7.short | 200 | 457 s | 4.5% | 0.8 / 6.8 s | 57.5% [48.6, 66.0] (n 120) | 4.0 | 15.0% [10.7, 20.6] (n 200) | 0.0% | 51 s | 81.4% [75.4, 86.2] (n 199) | 59.3% [52.4, 65.9] (n 199) |
| mirror7.standard | 200 | 666 s | 9.5% | 0.8 / 6.8 s | 52.5% [43.6, 61.2] (n 120) | 5.5 | 18.5% [13.7, 24.5] (n 200) | 0.0% | 109 s | 80.9% [74.9, 85.8] (n 199) | 61.0% [54.1, 67.5] (n 200) |



## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| sk1.steady_ctrbank | 200 | 99.0% [96.4, 100.0] (n 200) | 0% | 413 s |
| sk1.steady_wave | 200 | 80.5% [74.5, 86.2] (n 200) | 1% | 441 s |
| sk1.steady_counter | 200 | 86.0% [80.5, 90.8] (n 200) | 0% | 419 s |
| sk2.steady_ctrbank.steady_counter | 40 | 70.0% [54.6, 84.9] (n 40) | 30% | 490 s |
| sk2.steady_ctrbank.steady_wave | 40 | 80.0% [65.2, 91.0] (n 40) | 13% | 474 s |
| sk2.steady_ctrbank.steady | 40 | 100.0% [91.2, 100.0] (n 40) | 0% | 413 s |
| sk2.steady_ctrbank.steady_no_research | 40 | 100.0% [91.2, 100.0] (n 40) | 0% | 434 s |
| sk2.steady_ctrbank.steady_no_turret | 40 | 100.0% [91.2, 100.0] (n 40) | 0% | 400 s |
| sk2.steady_ctrbank.steady_two_turrets | 40 | 92.5% [80.1, 100.0] (n 40) | 0% | 421 s |
| sk2.steady_ctrbank.steady_eco | 40 | 92.5% [80.1, 100.0] (n 40) | 0% | 413 s |
| sk2.steady_ctrbank.steady_late_evolve | 40 | 92.5% [80.1, 100.0] (n 40) | 0% | 430 s |
| sk2.steady_ctrbank.steady_no_power | 40 | 92.5% [80.1, 100.0] (n 40) | 3% | 413 s |
| sk2.steady_counter.steady_wave | 40 | 62.5% [46.8, 78.2] (n 40) | 3% | 452 s |
| sk2.steady_counter.steady | 40 | 75.0% [59.8, 88.3] (n 40) | 0% | 420 s |
| sk2.steady_counter.steady_no_research | 40 | 95.0% [83.5, 100.0] (n 40) | 0% | 408 s |
| sk2.steady_counter.steady_no_turret | 40 | 92.5% [80.1, 100.0] (n 40) | 0% | 406 s |
| sk2.steady_counter.steady_two_turrets | 40 | 90.0% [76.9, 99.0] (n 40) | 0% | 422 s |
| sk2.steady_counter.steady_eco | 40 | 67.5% [51.2, 83.8] (n 40) | 3% | 435 s |
| sk2.steady_counter.steady_late_evolve | 40 | 90.0% [76.9, 99.0] (n 40) | 0% | 418 s |
| sk2.steady_counter.steady_no_power | 40 | 87.5% [73.9, 97.2] (n 40) | 0% | 412 s |
| sk2.steady_wave.steady | 40 | 80.0% [65.2, 93.1] (n 40) | 3% | 437 s |
| sk2.steady_wave.steady_no_research | 40 | 95.0% [83.5, 100.0] (n 40) | 3% | 445 s |
| sk2.steady_wave.steady_no_turret | 40 | 87.5% [73.9, 97.2] (n 40) | 3% | 419 s |
| sk2.steady_wave.steady_two_turrets | 40 | 80.0% [65.2, 91.0] (n 40) | 0% | 440 s |
| sk2.steady_wave.steady_eco | 40 | 62.5% [46.8, 78.2] (n 40) | 0% | 454 s |
| sk2.steady_wave.steady_late_evolve | 40 | 85.0% [70.9, 95.3] (n 40) | 0% | 433 s |
| sk2.steady_wave.steady_no_power | 40 | 90.0% [76.9, 99.0] (n 40) | 0% | 428 s |
| sk2.steady.steady_no_research | 40 | 65.0% [49.5, 77.9] (n 40) | 0% | 444 s |
| sk2.steady.steady_no_turret | 40 | 50.0% [34.1, 65.9] (n 40) | 0% | 430 s |
| sk2.steady.steady_two_turrets | 40 | 45.0% [27.7, 62.3] (n 40) | 0% | 431 s |
| sk2.steady.steady_eco | 40 | 27.5% [12.5, 42.8] (n 40) | 3% | 435 s |
| sk2.steady.steady_late_evolve | 40 | 32.5% [16.2, 48.8] (n 40) | 0% | 426 s |
| sk2.steady.steady_no_power | 40 | 55.0% [39.3, 70.7] (n 40) | 0% | 429 s |
| sk2.steady_no_research.steady_no_turret | 40 | 55.0% [39.8, 69.3] (n 40) | 0% | 414 s |
| sk2.steady_no_research.steady_two_turrets | 40 | 17.5% [6.8, 31.9] (n 40) | 0% | 442 s |
| sk2.steady_no_research.steady_eco | 40 | 15.0% [4.7, 29.1] (n 40) | 3% | 447 s |
| sk2.steady_no_research.steady_late_evolve | 40 | 20.0% [9.0, 34.8] (n 40) | 3% | 436 s |
| sk2.steady_no_research.steady_no_power | 40 | 25.0% [9.9, 40.2] (n 40) | 3% | 416 s |
| sk2.steady_no_turret.steady_two_turrets | 40 | 32.5% [17.8, 48.0] (n 40) | 0% | 436 s |
| sk2.steady_no_turret.steady_eco | 40 | 25.0% [11.7, 40.2] (n 40) | 3% | 429 s |
| sk2.steady_no_turret.steady_late_evolve | 40 | 37.5% [23.5, 53.0] (n 40) | 0% | 433 s |
| sk2.steady_no_turret.steady_no_power | 40 | 40.0% [26.3, 55.4] (n 40) | 0% | 424 s |
| sk2.steady_two_turrets.steady_eco | 40 | 7.5% [0.0, 19.9] (n 40) | 0% | 434 s |
| sk2.steady_two_turrets.steady_late_evolve | 40 | 40.0% [24.8, 55.4] (n 40) | 0% | 434 s |
| sk2.steady_two_turrets.steady_no_power | 40 | 57.5% [39.7, 75.3] (n 40) | 0% | 423 s |
| sk2.steady_eco.steady_late_evolve | 40 | 62.5% [47.0, 76.5] (n 40) | 3% | 431 s |
| sk2.steady_eco.steady_no_power | 40 | 92.5% [80.1, 100.0] (n 40) | 0% | 413 s |
| sk2.steady_late_evolve.steady_no_power | 40 | 85.0% [70.9, 97.5] (n 40) | 0% | 428 s |
| sk3.age_window.short | 800 | 46.6% [43.2, 50.1] (n 800) | 39% | 501 s |
| sk3.age_window.standard | 800 | 51.9% [48.5, 55.4] (n 800) | 40% | 739 s |
| sk3.horn_aware.short | 800 | 51.6% [48.2, 55.1] (n 800) | 36% | 500 s |
| sk3.horn_aware.standard | 800 | 47.1% [43.6, 50.6] (n 800) | 38% | 736 s |
| sk3.siege_aware.short | 800 | 51.2% [47.8, 54.7] (n 800) | 31% | 495 s |
| sk3.siege_aware.standard | 800 | 50.7% [47.3, 54.2] (n 800) | 38% | 736 s |
| sk3.cheapest_answer.short | 800 | 48.3% [44.8, 51.7] (n 800) | 34% | 497 s |
| sk3.cheapest_answer.standard | 800 | 45.9% [42.4, 49.3] (n 800) | 38% | 738 s |
| sk3.fall_back.short | 800 | 47.6% [44.1, 51.1] (n 800) | 21% | 486 s |
| sk3.fall_back.standard | 800 | 40.3% [36.7, 43.8] (n 800) | 27% | 720 s |
| sk4 | 200 | 95.0% [91.0, 98.0] (n 200) | 1% | 420 s |
| sk4b | 200 | 70.0% [63.3, 76.1] (n 200) | 1% | 441 s |
| sk7.1v0 | 800 | 60.4% [56.9, 63.7] (n 800) | 0% | 377 s |
| sk7.2v1 | 800 | 50.5% [47.0, 54.0] (n 800) | 0% | 393 s |
| sk7.3v2 | 800 | 87.5% [85.0, 89.8] (n 800) | 0% | 351 s |
| sk7.4v3 | 800 | 53.9% [50.4, 57.4] (n 800) | 2% | 442 s |
| sk7.5v4 | 800 | 78.0% [75.0, 80.8] (n 800) | 2% | 436 s |
| sk7.6v5 | 800 | 50.9% [47.3, 54.5] (n 800) | 2% | 441 s |
| sk7.7v6 | 800 | 56.8% [53.3, 60.1] (n 800) | 2% | 448 s |
| sk7.8v7 | 800 | 45.6% [42.2, 49.1] (n 800) | 4% | 456 s |
| sk7.9v8 | 800 | 50.9% [47.4, 54.3] (n 800) | 4% | 462 s |
| sk7.10v9 | 800 | 48.9% [45.4, 52.4] (n 800) | 4% | 468 s |
| sk7.7v5 | 800 | 58.3% [54.6, 61.9] (n 800) | 3% | 440 s |
| sk7.10v7 | 800 | 48.8% [45.2, 52.3] (n 800) | 4% | 458 s |
| sk8.7.short | 800 | 45.1% [41.5, 48.7] (n 800) | 14% | 475 s |
| sk8.10.short | 800 | 43.8% [40.2, 47.4] (n 800) | 17% | 481 s |
| sk8.7.standard | 800 | 44.4% [41.0, 48.0] (n 800) | 32% | 724 s |
| sk8.10.standard | 800 | 36.8% [33.5, 40.1] (n 800) | 41% | 739 s |
| sk9.0 | 200 | 73.0% [66.4, 79.6] (n 200) | 0% | 392 s |
| sk9.2 | 200 | 62.0% [55.1, 68.7] (n 200) | 0% | 415 s |
| sk9b.0 | 200 | 71.5% [64.9, 77.8] (n 200) | 0% | 386 s |
| sk9b.1 | 200 | 66.5% [59.7, 72.7] (n 200) | 0% | 402 s |
| sk9b.2 | 200 | 55.0% [48.1, 61.8] (n 200) | 0% | 406 s |
| sk10.L5.1.short | 800 | 78.6% [75.7, 81.6] (n 800) | 1% | 427 s |
| sk10.L5.2.short | 800 | 90.4% [88.1, 92.5] (n 800) | 1% | 416 s |
| sk10.L3.1.short | 800 | 80.3% [77.3, 82.9] (n 800) | 3% | 431 s |
| sk10.L8.1.short | 800 | 76.6% [73.6, 79.4] (n 800) | 2% | 430 s |
| sk10.L5.1.standard | 800 | 80.1% [77.2, 82.9] (n 800) | 5% | 610 s |
| sk10.L5.2.standard | 800 | 89.6% [87.3, 91.8] (n 800) | 3% | 509 s |
| sk10.L3.1.standard | 800 | 80.3% [77.5, 83.0] (n 800) | 5% | 613 s |
| sk10.L8.1.standard | 800 | 76.3% [73.2, 79.2] (n 800) | 6% | 607 s |
| sk12.longrange_ball | 200 | 36.5% [30.1, 43.4] (n 200) | 1% | 438 s |
| sk12.shield_ball | 200 | 35.0% [28.5, 41.8] (n 200) | 5% | 449 s |
| sk13 | 800 | 55.7% [52.3, 59.2] (n 800) | 29% | 492 s |



Bots: src/ai. 32600 matches.
