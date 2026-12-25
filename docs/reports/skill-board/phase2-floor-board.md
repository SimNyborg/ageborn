# Ageborn skill board (item 58, change 0): does a better player win more with the same cards?

Generated 2026-12-25T03:41:44.907Z in 846.9 s by `tools/skill`.

**Checks:** 2 pass, 2 fail, 0 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| mode | full |
| rows | ["SK7","SK9","SK9b"] |
| guardMatches | 200 |
| detectMatches | 800 |
| robinMatches | 40 |
| formats | ["short"] |
| level | 7 |
| floorLevel | 1 |
| botRules | ["floor"] |
| seed | 58001 |
| workers | 3 |
| contentHash | 7261ed9b |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 10600 |  |
| info | SK7 (report): Tier ladder: adjacent tiers head to head (higher tier, L7, Short) | each pair 55-65% (after phase B: 0-VII where change 3's A/B found a lever; after phase C: all) | 1v0 56.8%, 2v1 54.1%, 3v2 79.1%, 4v3 54.3%, 5v4 80.9%, 6v5 50.6%, 7v6 60.3%, 8v7 45.6%, 9v8 50.9%, 10v9 48.9% |  |
| info | SK7 (report): Tier VII vs V; tier X vs VII | ≥ 65%; ≥ 60% (after phase C) | 57.4% [53.8, 60.9] (n 800); 48.9% [45.4, 52.4] (n 800) |  |
| info | SK7 (report): V → X in rating points (refitted anchors, tier V kept); the narrowest arena range | ≥ 300; ≥ 150 (after phase C) | 55 points; narrowest chrono_rift, 0 points (anchors 712, 759, 788, 1019, 1050, 1300, 1304, 1355, 1355, 1355, 1355, pooled where a pair measured below zero) |  |
| PASS | SK9 (gate): Floor: cheapest spam vs tier 0 (L1) | ≤ 40% | 33.0% [26.0, 40.0] (n 200) |  |
| FAIL | SK9 (gate): Floor: cheapest spam vs tier II (L1) | ≤ 25% | 34.0% [27.5, 40.8] (n 200) |  |
| FAIL | SK9b (gate): The new player: matches 3-20 proxy (starter plan, L1) vs tiers 0-II, pooled, floor on | 60-70% with change 3's floor on | 47.3% [43.4, 51.3] (n 600) (0: 54.0%, I: 48.0%, II: 40.0%) |  |

## The board



| Row | Kind | What it measures | Value | Target | Verdict |
| --- | --- | --- | --- | --- | --- |
| SK7 | report | Tier ladder: adjacent tiers head to head (higher tier, L7, Short) | 1v0 56.8%, 2v1 54.1%, 3v2 79.1%, 4v3 54.3%, 5v4 80.9%, 6v5 50.6%, 7v6 60.3%, 8v7 45.6%, 9v8 50.9%, 10v9 48.9% | each pair 55-65% (after phase B: 0-VII where change 3's A/B found a lever; after phase C: all) | info |
| SK7 | report | Tier VII vs V; tier X vs VII | 57.4% [53.8, 60.9] (n 800); 48.9% [45.4, 52.4] (n 800) | ≥ 65%; ≥ 60% (after phase C) | info |
| SK7 | report | V → X in rating points (refitted anchors, tier V kept); the narrowest arena range | 55 points; narrowest chrono_rift, 0 points (anchors 712, 759, 788, 1019, 1050, 1300, 1304, 1355, 1355, 1355, 1355, pooled where a pair measured below zero) | ≥ 300; ≥ 150 (after phase C) | info |
| SK9 | gate | Floor: cheapest spam vs tier 0 (L1) | 33.0% [26.0, 40.0] (n 200) | ≤ 40% | pass |
| SK9 | gate | Floor: cheapest spam vs tier II (L1) | 34.0% [27.5, 40.8] (n 200) | ≤ 25% | fail |
| SK9b | gate | The new player: matches 3-20 proxy (starter plan, L1) vs tiers 0-II, pooled, floor on | 47.3% [43.4, 51.3] (n 600) (0: 54.0%, I: 48.0%, II: 40.0%) | 60-70% with change 3's floor on | fail |



## Every head-to-head cell (A's win rate from paired seeds)



| Cell | Matches | A wins [95% CI] | Bell | Median length |
| --- | --- | --- | --- | --- |
| sk7.1v0 | 800 | 56.8% [53.3, 60.1] (n 800) | 0% | 392 s |
| sk7.2v1 | 800 | 54.1% [50.7, 57.6] (n 800) | 0% | 400 s |
| sk7.3v2 | 800 | 79.1% [76.2, 81.9] (n 800) | 0% | 409 s |
| sk7.4v3 | 800 | 54.3% [50.8, 57.9] (n 800) | 3% | 449 s |
| sk7.5v4 | 800 | 80.9% [78.0, 83.7] (n 800) | 2% | 438 s |
| sk7.6v5 | 800 | 50.6% [47.0, 54.2] (n 800) | 3% | 445 s |
| sk7.7v6 | 800 | 60.3% [56.8, 63.7] (n 800) | 2% | 450 s |
| sk7.8v7 | 800 | 45.6% [42.2, 49.1] (n 800) | 4% | 456 s |
| sk7.9v8 | 800 | 50.9% [47.4, 54.3] (n 800) | 4% | 462 s |
| sk7.10v9 | 800 | 48.9% [45.4, 52.4] (n 800) | 4% | 468 s |
| sk7.7v5 | 800 | 57.4% [53.8, 60.9] (n 800) | 4% | 440 s |
| sk7.10v7 | 800 | 48.9% [45.4, 52.4] (n 800) | 4% | 458 s |
| sk9.0 | 200 | 33.0% [26.0, 40.0] (n 200) | 0% | 414 s |
| sk9.2 | 200 | 34.0% [27.5, 40.8] (n 200) | 0% | 417 s |
| sk9b.0 | 200 | 54.0% [47.1, 60.9] (n 200) | 0% | 404 s |
| sk9b.1 | 200 | 48.0% [41.2, 54.9] (n 200) | 0% | 405 s |
| sk9b.2 | 200 | 40.0% [33.0, 47.0] (n 200) | 0% | 407 s |



Bots: src/ai. 10600 matches.
