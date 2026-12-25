# Ageborn item 58 change 3: opponents that punish (trace, floor, Last Stand, tier A/B)

Generated 2026-12-25T03:22:33.301Z in 1150.0 s by `tools/punish`.

**Checks:** 1 pass, 0 fail, 0 skipped, 27 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| parts | ["trace","floor","stand","ab"] |
| traceMatches | 100 |
| guardMatches | 200 |
| abMatches | 800 |
| rules | ["floor"] |
| floorLevel | 1 |
| level | 7 |
| format | short |
| seed | 58301 |
| workers | 3 |
| contentHash | 7261ed9b |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 15400 |  |
| info | Home power at a threatened gate (live.new_player.0): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | traced (step 1) | 64.8% of 304; 34.0%; 4.1% (8068 decisions, 100 matches) |  |
| info | Home power at a threatened gate (rules.new_player.0): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | ≥ 80% of eligible moments (tiers 0-VI, floor on) | 88.7% of 382; 47.6%; 0.0% (7399 decisions, 100 matches) |  |
| info | Home power at a threatened gate (live.cheap_spam.0): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | traced (step 1) | 58.1% of 358; 30.8%; 5.1% (9074 decisions, 100 matches) |  |
| info | Home power at a threatened gate (rules.cheap_spam.0): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | ≥ 80% of eligible moments (tiers 0-VI, floor on) | 87.9% of 388; 49.9%; 0.0% (7604 decisions, 100 matches) |  |
| info | Home power at a threatened gate (live.new_player.1): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | traced (step 1) | 60.9% of 235; 38.3%; 10.5% (10122 decisions, 100 matches) |  |
| info | Home power at a threatened gate (rules.new_player.1): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | ≥ 80% of eligible moments (tiers 0-VI, floor on) | 94.3% of 366; 61.2%; 0.0% (8994 decisions, 100 matches) |  |
| info | Home power at a threatened gate (live.cheap_spam.1): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | traced (step 1) | 55.7% of 264; 32.2%; 14.4% (11984 decisions, 100 matches) |  |
| info | Home power at a threatened gate (rules.cheap_spam.1): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | ≥ 80% of eligible moments (tiers 0-VI, floor on) | 93.0% of 417; 58.9%; 0.0% (10324 decisions, 100 matches) |  |
| info | Home power at a threatened gate (live.new_player.2): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | traced (step 1) | 59.1% of 230; 39.2%; 10.4% (10692 decisions, 100 matches) |  |
| info | Home power at a threatened gate (rules.new_player.2): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | ≥ 80% of eligible moments (tiers 0-VI, floor on) | 97.6% of 368; 69.4%; 0.0% (9147 decisions, 100 matches) |  |
| info | Home power at a threatened gate (live.cheap_spam.2): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | traced (step 1) | 52.3% of 258; 33.7%; 16.3% (12205 decisions, 100 matches) |  |
| info | Home power at a threatened gate (rules.cheap_spam.2): eligible moments that ended in a cast; cast share of eligible decisions; matches that never cast | ≥ 80% of eligible moments (tiers 0-VI, floor on) | 97.0% of 398; 65.4%; 0.0% (10101 decisions, 100 matches) |  |
| info | Guard (live): bait_wave minus plain_wave vs tier VII, points | no better than today (+0.8 / +2.4) | +0.0 [0.0, 0.0] (n 100 seeds) |  |
| info | Guard (live): bait_switch minus cheap_spam vs tiers 0-II (L1), points | ≤ +5 | +3.3 [0.1, 6.6] (n 100 seeds) |  |
| info | Guard (rules): bait_wave minus plain_wave vs tier VII, points | no better than today (+0.8 / +2.4) | +0.0 [0.0, 0.0] (n 100 seeds) |  |
| info | Guard (rules): bait_switch minus cheap_spam vs tiers 0-II (L1), points | ≤ +5 | +24.7 [20.1, 29.3] (n 100 seeds) |  |
| info | Last Stand play, tier 3: the rule vs the same tier without it; troops lost to the enemy horn | troops lost −40%; win rate reported | 50.0% [43.1, 56.9] (n 200); lost 286 vs 296 (-3%) |  |
| info | Last Stand play, tier 5: the rule vs the same tier without it; troops lost to the enemy horn | troops lost −40%; win rate reported | 50.0% [43.1, 56.9] (n 200); lost 398 vs 399 (-0%) |  |
| info | Last Stand play, tier 7: the rule vs the same tier without it; troops lost to the enemy horn | troops lost −40%; win rate reported | 49.0% [42.2, 55.9] (n 200); lost 624 vs 711 (-12%) |  |
| info | A/B: tier 2 with the interpolated counter depth vs itself live | reported (a lever if > 50% with the interval above 50) | 56.5% [52.9, 60.1] (n 800) |  |
| info | A/B: tier 4 with the interpolated counter depth vs itself live | reported (a lever if > 50% with the interval above 50) | 49.4% [45.9, 52.8] (n 800) |  |
| info | A/B: tier 6 with the interpolated counter depth vs itself live | reported (a lever if > 50% with the interval above 50) | 50.9% [47.4, 54.3] (n 800) |  |
| info | A/B: adjacent pairs with the interpolation on both seats (higher tier) | 55-65% each after retune 4a | 2v1 58.0%, 3v2 84.4%, 4v3 57.4%, 5v4 73.7%, 6v5 51.1%, 7v6 56.1% |  |
| info | A/B: tier 2 live vs the same tier without II: forts (walls and traps) | reported (a lever if > 50% with the interval above 50) | 50.0% [46.5, 53.5] (n 800) |  |
| info | A/B: tier 4 live vs the same tier without IV: punishThin | reported (a lever if > 50% with the interval above 50) | 48.8% [45.3, 52.2] (n 800) |  |
| info | A/B: tier 6 live vs the same tier without VI: econPlan, waveCommit, readsHeldLine, 1 base turret | reported (a lever if > 50% with the interval above 50) | 48.4% [45.0, 52.0] (n 800) |  |
| info | A/B: tier 8 live vs the same tier without VIII: the second base turret | reported (a lever if > 50% with the interval above 50) | 43.4% [40.0, 46.8] (n 800) |  |

## Step 1: the threatened-gate trace (first reason the Home power did not go out)



| Cell | Decisions | actionCap | noPower | reload | gold | noTarget | roiBar | discipline | outscored | mistake | opening | cast | Moments cast | Cast of eligible | Never cast | Gold held / cost (gold) | ROI / bar (roiBar) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| live.new_player.0 | 8068 | 21.1% | 0.0% | 38.4% | 33.1% | 0.2% | 0.7% | 0.0% | 1.1% | 3.0% | 0.0% | 2.4% | 64.8% of 304 | 34.0% | 4.1% | 60 / 125 | 4617 / 7204 |
| rules.new_player.0 | 7399 | 20.8% | 0.0% | 63.7% | 5.8% | 0.1% | 0.4% | 0.0% | 0.6% | 4.0% | 0.0% | 4.6% | 88.7% of 382 | 47.6% | 0.0% | 93 / 125 | 5792 / 6625 |
| live.cheap_spam.0 | 9074 | 20.6% | 0.0% | 37.2% | 34.6% | 0.2% | 1.0% | 0.0% | 1.4% | 2.8% | 0.0% | 2.3% | 58.1% of 358 | 30.8% | 5.1% | 61 / 125 | 5223 / 7149 |
| rules.cheap_spam.0 | 7604 | 21.1% | 0.0% | 64.0% | 5.8% | 0.1% | 0.6% | 0.0% | 0.7% | 3.2% | 0.0% | 4.5% | 87.9% of 388 | 49.9% | 0.0% | 93 / 125 | 6051 / 7304 |
| live.new_player.1 | 10122 | 8.1% | 0.7% | 32.7% | 54.3% | 0.4% | 0.8% | 0.0% | 0.5% | 1.0% | 0.0% | 1.4% | 60.9% of 235 | 38.3% | 10.5% | 47 / 125 | 4807 / 8663 |
| rules.new_player.1 | 8994 | 8.2% | 0.7% | 76.5% | 8.2% | 0.0% | 0.2% | 0.0% | 0.4% | 1.8% | 0.0% | 3.8% | 94.3% of 366 | 61.2% | 0.0% | 94 / 125 | 5841 / 9364 |
| live.cheap_spam.1 | 11984 | 8.1% | 0.6% | 29.0% | 58.2% | 0.4% | 1.0% | 0.0% | 0.5% | 1.1% | 0.0% | 1.2% | 55.7% of 264 | 32.2% | 14.4% | 48 / 125 | 5083 / 8785 |
| rules.cheap_spam.1 | 10324 | 8.0% | 0.6% | 76.1% | 8.9% | 0.1% | 0.4% | 0.0% | 0.3% | 1.9% | 0.0% | 3.8% | 93.0% of 417 | 58.9% | 0.0% | 93 / 125 | 5238 / 8714 |
| live.new_player.2 | 10692 | 1.5% | 0.8% | 34.5% | 59.5% | 0.4% | 1.3% | 0.0% | 0.2% | 0.4% | 0.0% | 1.3% | 59.1% of 230 | 39.2% | 10.4% | 46 / 125 | 5128 / 9714 |
| rules.new_player.2 | 9147 | 1.6% | 0.7% | 81.2% | 10.7% | 0.1% | 0.2% | 0.0% | 0.1% | 1.4% | 0.0% | 3.9% | 97.6% of 368 | 69.4% | 0.0% | 90 / 125 | 6054 / 9952 |
| live.cheap_spam.2 | 12205 | 2.1% | 0.6% | 26.7% | 66.6% | 0.7% | 1.2% | 0.0% | 0.4% | 0.6% | 0.0% | 1.1% | 52.3% of 258 | 33.7% | 16.3% | 47 / 125 | 5290 / 9922 |
| rules.cheap_spam.2 | 10101 | 1.5% | 0.6% | 80.5% | 11.3% | 0.1% | 0.4% | 0.0% | 0.1% | 1.5% | 0.0% | 3.8% | 97.0% of 398 | 65.4% | 0.0% | 89 / 125 | 4830 / 9385 |



## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| floor.live.bait_wave.7 | 200 | 0.0% [0.0, 1.9] (n 200) | 0% | 427 s |
| floor.live.plain_wave.7 | 200 | 0.0% [0.0, 1.9] (n 200) | 0% | 427 s |
| floor.live.bait_switch.0 | 200 | 70.5% [63.8, 76.6] (n 200) | 0% | 392 s |
| floor.live.cheap_spam.0 | 200 | 67.0% [60.2, 73.4] (n 200) | 0% | 396 s |
| floor.live.bait_switch.1 | 200 | 64.5% [57.5, 71.5] (n 200) | 0% | 402 s |
| floor.live.cheap_spam.1 | 200 | 62.5% [55.6, 69.4] (n 200) | 0% | 407 s |
| floor.live.bait_switch.2 | 200 | 61.5% [54.6, 68.3] (n 200) | 0% | 416 s |
| floor.live.cheap_spam.2 | 200 | 57.0% [50.1, 63.7] (n 200) | 0% | 416 s |
| floor.rules.bait_wave.7 | 200 | 0.0% [0.0, 1.9] (n 200) | 0% | 427 s |
| floor.rules.plain_wave.7 | 200 | 0.0% [0.0, 1.9] (n 200) | 0% | 427 s |
| floor.rules.bait_switch.0 | 200 | 75.5% [69.1, 81.5] (n 200) | 0% | 398 s |
| floor.rules.cheap_spam.0 | 200 | 41.5% [34.8, 48.4] (n 200) | 0% | 412 s |
| floor.rules.bait_switch.1 | 200 | 58.5% [51.3, 65.7] (n 200) | 0% | 407 s |
| floor.rules.cheap_spam.1 | 200 | 40.5% [33.9, 47.4] (n 200) | 0% | 411 s |
| floor.rules.bait_switch.2 | 200 | 56.5% [49.2, 63.8] (n 200) | 0% | 410 s |
| floor.rules.cheap_spam.2 | 200 | 34.5% [28.0, 41.3] (n 200) | 0% | 416 s |
| stand.3 | 200 | 50.0% [43.1, 56.9] (n 200) | 0% | 446 s |
| stand.5 | 200 | 50.0% [43.1, 56.9] (n 200) | 2% | 439 s |
| stand.7 | 200 | 49.0% [42.2, 55.9] (n 200) | 4% | 456 s |
| ab.interp.2 | 800 | 56.5% [52.9, 60.1] (n 800) | 0% | 397 s |
| ab.interp.4 | 800 | 49.4% [45.9, 52.8] (n 800) | 2% | 439 s |
| ab.interp.6 | 800 | 50.9% [47.4, 54.3] (n 800) | 3% | 447 s |
| ab.pair.2v1 | 800 | 58.0% [54.5, 61.4] (n 800) | 0% | 390 s |
| ab.pair.3v2 | 800 | 84.4% [81.7, 86.9] (n 800) | 0% | 398 s |
| ab.pair.4v3 | 800 | 57.4% [54.0, 60.9] (n 800) | 2% | 442 s |
| ab.pair.5v4 | 800 | 73.7% [70.6, 76.7] (n 800) | 1% | 437 s |
| ab.pair.6v5 | 800 | 51.1% [47.5, 54.6] (n 800) | 4% | 443 s |
| ab.pair.7v6 | 800 | 56.1% [52.7, 59.5] (n 800) | 3% | 448 s |
| ab.switch.2 | 800 | 50.0% [46.5, 53.5] (n 800) | 0% | 389 s |
| ab.switch.4 | 800 | 48.8% [45.3, 52.2] (n 800) | 1% | 440 s |
| ab.switch.6 | 800 | 48.4% [45.0, 52.0] (n 800) | 3% | 444 s |
| ab.switch.8 | 800 | 43.4% [40.0, 46.8] (n 800) | 3% | 453 s |



15400 matches.
