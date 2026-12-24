# Fort gates (A16.14.9), signatures drop 1

Generated 2026-12-24T15:39:18.210Z in 310.8 s by `tools/forts`.

**Checks:** 5 pass, 2 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| groups | ["card"] |
| kinds | ["camp"] |
| formats | ["short","standard"] |
| matches | 1000 |
| matchesFull | 400 |
| cardMatches | 1000 |
| tier | 7 |
| level | 7 |
| seed | 5001 |
| cardAges | ["stone","bronze","medieval"] |
| workers | 4 |
| onProgress | undefined |
| signatures | 1 |
| contentHash | 8222bb3c |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 6000 |  |
| PASS | camp vs the wall (w1.stone) | within ±3 points | 2.9 pts [-1.2, 6.9] |  |
| PASS | camp vs the wall Bell Δ (w1.stone) | within ±5 points | 1.1 pts [-3.0, 5.2] |  |
| PASS | camp vs the wall (w1.bronze) | within ±3 points | -0.2 pts [-4.2, 3.8] |  |
| FAIL | camp vs the wall Bell Δ (w1.bronze) | within ±5 points | -7.3 pts [-11.6, -3.0] |  |
| PASS | camp vs the wall (w1.medieval) | within ±3 points | -2.6 pts [-6.7, 1.4] |  |
| FAIL | camp vs the wall Bell Δ (w1.medieval) | within ±5 points | -6.4 pts [-10.8, -2.0] |  |
| info | Matches played | reported, not gated | 6000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.stone | 1000 | 50.0 | 32.8 | 5:31 | 5:25 | 2.25 | 0.81 | 1.23 | 0.0 | 51 | 0.0 |
| card.camp@w1.stone | 1000 | 52.9 | 33.9 | 5:30 | 5:24 | 1.95 | 0.78 | 0.97 | 10.6 | 59 | 2.7 |
| card.wall@w1.bronze | 1000 | 50.0 | 61.6 | 6:00 | 5:47 | 2.19 | 0.64 | 1.51 | 0.0 | 40 | 0.0 |
| card.camp@w1.bronze | 1000 | 49.8 | 54.3 | 6:00 | 5:41 | 2.03 | 0.82 | 1.14 | 11.9 | 61 | 2.0 |
| card.wall@w1.medieval | 1000 | 50.0 | 49.0 | 5:59 | 5:44 | 2.22 | 0.65 | 1.54 | 0.0 | 41 | 0.0 |
| card.camp@w1.medieval | 1000 | 47.4 | 42.6 | 5:52 | 5:41 | 2.27 | 1.05 | 1.17 | 12.3 | 79 | 2.8 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.stone | card.wall@w1.stone | 1000 | 1.1 pts [-3.0, 5.2] | 2.9 pts [-1.2, 6.9] | 2.2 pts [-2.0, 6.4] | -0.5 | -1.0 |
| card.camp@w1.bronze | card.wall@w1.bronze | 1000 | -7.3 pts [-11.6, -3.0] | -0.2 pts [-4.2, 3.8] | 1.9 pts [-2.4, 6.2] | -6.0 | +0.0 |
| card.camp@w1.medieval | card.wall@w1.medieval | 1000 | -6.4 pts [-10.8, -2.0] | -2.6 pts [-6.7, 1.4] | -1.7 pts [-6.0, 2.6] | -3.7 | -7.2 |
