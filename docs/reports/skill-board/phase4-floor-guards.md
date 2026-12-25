# Ageborn item 58 change 3: opponents that punish (trace, floor, Last Stand, tier A/B)

Generated 2026-12-25T08:51:35.956Z in 641.6 s by `tools/punish`.

**Checks:** 5 pass, 0 fail, 0 skipped, 9 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| parts | ["floor"] |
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
| PASS | Matches that crashed | 0 | 0 of 9200 |  |
| info | Guard (live): bait_wave minus plain_wave vs tier VII, points | no better than today (+0.8 / +2.4); the floor does not reach tier VII | +0.0 [0.0, 0.0] (n 100 seeds) (bait 0.0% [0.0, 1.9] (n 200), plain 0.0% [0.0, 1.9] (n 200)) |  |
| info | Guard (live): bait_wave minus plain_wave vs tiers 0-II (L1), points | the rules arm no better than the live arm | -0.4 [-6.0, 5.1] (n 100 seeds) |  |
| info | Reported (live): bait_switch minus cheap_spam vs tiers 0-II (L1), points | reported (the first guard; plain spam is SK9's row) | +3.3 [0.1, 6.6] (n 100 seeds) |  |
| info | Guard (rules): bait_wave minus plain_wave vs tier VII, points | no better than today (+0.8 / +2.4); the floor does not reach tier VII | +0.0 [0.0, 0.0] (n 100 seeds) (bait 0.0% [0.0, 1.9] (n 200), plain 0.0% [0.0, 1.9] (n 200)) |  |
| info | Guard (rules): bait_wave minus plain_wave vs tiers 0-II (L1), points | the rules arm no better than the live arm | -4.3 [-10.1, 1.4] (n 100 seeds) |  |
| PASS | Guard (rules): bait_switch against the floor bots minus against live bots, tiers 0-II (L1), points | ≤ +5 | -2.0 [-7.6, 3.6] (n 100 seeds) |  |
| info | Reported (rules): bait_switch minus cheap_spam vs tiers 0-II (L1), points | reported (the first guard; plain spam is SK9's row) | +24.7 [20.1, 29.3] (n 100 seeds) |  |
| PASS | Guard (home): bait_switch against the floor bots minus against live bots, tiers 0-II (L1), points | ≤ +5 | +2.7 [-3.1, 8.5] (n 100 seeds) |  |
| info | Reported (home): bait_switch minus cheap_spam vs tiers 0-II (L1), points | reported (the first guard; plain spam is SK9's row) | +8.2 [4.3, 12.0] (n 100 seeds) |  |
| PASS | Guard (counter): bait_switch against the floor bots minus against live bots, tiers 0-II (L1), points | ≤ +5 | -3.3 [-8.8, 2.1] (n 100 seeds) |  |
| info | Reported (counter): bait_switch minus cheap_spam vs tiers 0-II (L1), points | reported (the first guard; plain spam is SK9's row) | +21.2 [16.5, 25.8] (n 100 seeds) |  |
| PASS | Guard (turrets): bait_switch against the floor bots minus against live bots, tiers 0-II (L1), points | ≤ +5 | +0.0 [0.0, 0.0] (n 100 seeds) |  |
| info | Reported (turrets): bait_switch minus cheap_spam vs tiers 0-II (L1), points | reported (the first guard; plain spam is SK9's row) | +3.3 [0.1, 6.6] (n 100 seeds) |  |

## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| floor.live.bait_wave.7 | 200 | 0.0% [0.0, 1.9] (n 200) | 0% | 427 s |
| floor.live.plain_wave.7 | 200 | 0.0% [0.0, 1.9] (n 200) | 0% | 427 s |
| floor.live.bait_wave.0 | 200 | 57.5% [50.6, 64.1] (n 200) | 5% | 479 s |
| floor.live.plain_wave.0 | 200 | 57.5% [50.6, 64.4] (n 200) | 11% | 484 s |
| floor.live.bait_wave.1 | 200 | 54.8% [47.4, 62.1] (n 200) | 5% | 480 s |
| floor.live.plain_wave.1 | 200 | 51.5% [44.3, 58.7] (n 200) | 8% | 481 s |
| floor.live.bait_wave.2 | 200 | 43.0% [35.9, 50.1] (n 200) | 6% | 479 s |
| floor.live.plain_wave.2 | 200 | 47.5% [40.5, 54.5] (n 200) | 8% | 479 s |
| floor.live.bait_switch.0 | 200 | 70.5% [63.8, 76.6] (n 200) | 0% | 392 s |
| floor.live.cheap_spam.0 | 200 | 67.0% [60.2, 73.4] (n 200) | 0% | 396 s |
| floor.live.bait_switch.1 | 200 | 64.5% [57.5, 71.5] (n 200) | 0% | 402 s |
| floor.live.cheap_spam.1 | 200 | 62.5% [55.6, 69.4] (n 200) | 0% | 407 s |
| floor.live.bait_switch.2 | 200 | 61.5% [54.6, 68.3] (n 200) | 0% | 416 s |
| floor.live.cheap_spam.2 | 200 | 57.0% [50.1, 63.7] (n 200) | 0% | 416 s |
| floor.rules.bait_wave.7 | 200 | 0.0% [0.0, 1.9] (n 200) | 0% | 427 s |
| floor.rules.plain_wave.7 | 200 | 0.0% [0.0, 1.9] (n 200) | 0% | 427 s |
| floor.rules.bait_wave.0 | 200 | 52.0% [45.1, 58.8] (n 200) | 8% | 482 s |
| floor.rules.plain_wave.0 | 200 | 57.5% [50.6, 64.2] (n 200) | 6% | 480 s |
| floor.rules.bait_wave.1 | 200 | 48.5% [41.7, 55.4] (n 200) | 6% | 478 s |
| floor.rules.plain_wave.1 | 200 | 49.0% [42.2, 55.9] (n 200) | 7% | 477 s |
| floor.rules.bait_wave.2 | 200 | 37.0% [30.2, 43.9] (n 200) | 8% | 477 s |
| floor.rules.plain_wave.2 | 200 | 44.0% [37.1, 50.9] (n 200) | 5% | 473 s |
| floor.rules.bait_switch.0 | 200 | 75.5% [69.1, 81.5] (n 200) | 0% | 398 s |
| floor.rules.cheap_spam.0 | 200 | 41.5% [34.8, 48.4] (n 200) | 0% | 412 s |
| floor.rules.bait_switch.1 | 200 | 58.5% [51.3, 65.7] (n 200) | 0% | 407 s |
| floor.rules.cheap_spam.1 | 200 | 40.5% [33.9, 47.4] (n 200) | 0% | 411 s |
| floor.rules.bait_switch.2 | 200 | 56.5% [49.2, 63.8] (n 200) | 0% | 410 s |
| floor.rules.cheap_spam.2 | 200 | 34.5% [28.0, 41.3] (n 200) | 0% | 416 s |
| floor.home.bait_switch.0 | 200 | 74.0% [67.5, 80.0] (n 200) | 0% | 394 s |
| floor.home.cheap_spam.0 | 200 | 66.5% [59.7, 73.2] (n 200) | 0% | 395 s |
| floor.home.bait_switch.1 | 200 | 66.5% [59.7, 73.0] (n 200) | 0% | 408 s |
| floor.home.cheap_spam.1 | 200 | 59.5% [52.6, 66.3] (n 200) | 0% | 409 s |
| floor.home.bait_switch.2 | 200 | 64.0% [57.1, 70.4] (n 200) | 0% | 412 s |
| floor.home.cheap_spam.2 | 200 | 54.0% [47.1, 60.8] (n 200) | 0% | 416 s |
| floor.counter.bait_switch.0 | 200 | 74.5% [68.0, 80.7] (n 200) | 0% | 399 s |
| floor.counter.cheap_spam.0 | 200 | 44.0% [37.0, 51.0] (n 200) | 0% | 407 s |
| floor.counter.bait_switch.1 | 200 | 60.0% [53.0, 67.0] (n 200) | 0% | 408 s |
| floor.counter.cheap_spam.1 | 200 | 37.5% [30.8, 44.4] (n 200) | 0% | 412 s |
| floor.counter.bait_switch.2 | 200 | 52.0% [45.1, 58.8] (n 200) | 0% | 418 s |
| floor.counter.cheap_spam.2 | 200 | 41.5% [34.3, 48.7] (n 200) | 0% | 417 s |
| floor.turrets.bait_switch.0 | 200 | 70.5% [63.8, 76.6] (n 200) | 0% | 392 s |
| floor.turrets.cheap_spam.0 | 200 | 67.0% [60.2, 73.4] (n 200) | 0% | 396 s |
| floor.turrets.bait_switch.1 | 200 | 64.5% [57.5, 71.5] (n 200) | 0% | 402 s |
| floor.turrets.cheap_spam.1 | 200 | 62.5% [55.6, 69.4] (n 200) | 0% | 407 s |
| floor.turrets.bait_switch.2 | 200 | 61.5% [54.6, 68.3] (n 200) | 0% | 416 s |
| floor.turrets.cheap_spam.2 | 200 | 57.0% [50.1, 63.7] (n 200) | 0% | 416 s |



9200 matches.
