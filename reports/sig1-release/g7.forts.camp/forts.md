# Fort gates (A16.14.9), signatures drop 1

Generated 2026-12-25T08:45:02.365Z in 367.5 s by `tools/forts`.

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
| contentHash | d20a3fe7 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 6000 |  |
| FAIL | camp vs the wall (w1.stone) | within ±3 points | 4.7 pts [0.6, 8.8] |  |
| PASS | camp vs the wall Bell Δ (w1.stone) | within ±5 points | -3.5 pts [-7.7, 0.7] |  |
| PASS | camp vs the wall (w1.bronze) | within ±3 points | 2.3 pts [-1.6, 6.2] |  |
| FAIL | camp vs the wall Bell Δ (w1.bronze) | within ±5 points | -6.2 pts [-10.5, -1.9] |  |
| PASS | camp vs the wall (w1.medieval) | within ±3 points | -0.9 pts [-4.8, 3.1] |  |
| PASS | camp vs the wall Bell Δ (w1.medieval) | within ±5 points | -3.8 pts [-8.1, 0.5] |  |
| info | Matches played | reported, not gated | 6000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.stone | 1000 | 50.0 | 36.0 | 5:38 | 5:27 | 2.22 | 0.74 | 1.28 | 0.0 | 46 | 0.0 |
| card.camp@w1.stone | 1000 | 54.7 | 32.5 | 5:27 | 5:22 | 1.92 | 0.74 | 0.99 | 10.4 | 55 | 2.5 |
| card.wall@w1.bronze | 1000 | 50.0 | 61.2 | 6:00 | 5:45 | 2.17 | 0.63 | 1.50 | 0.0 | 39 | 0.0 |
| card.camp@w1.bronze | 1000 | 52.3 | 55.0 | 6:00 | 5:42 | 2.04 | 0.80 | 1.19 | 12.1 | 60 | 1.9 |
| card.wall@w1.medieval | 1000 | 50.0 | 51.4 | 6:00 | 5:45 | 2.21 | 0.62 | 1.54 | 0.0 | 39 | 0.0 |
| card.camp@w1.medieval | 1000 | 49.1 | 47.6 | 5:58 | 5:42 | 2.29 | 1.07 | 1.18 | 12.2 | 80 | 2.8 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.stone | card.wall@w1.stone | 1000 | -3.5 pts [-7.7, 0.7] | 4.7 pts [0.6, 8.8] | 5.2 pts [0.9, 9.5] | -5.2 | -11.5 |
| card.camp@w1.bronze | card.wall@w1.bronze | 1000 | -6.2 pts [-10.5, -1.9] | 2.3 pts [-1.6, 6.2] | 3.9 pts [-0.4, 8.2] | -3.6 | +0.0 |
| card.camp@w1.medieval | card.wall@w1.medieval | 1000 | -3.8 pts [-8.1, 0.5] | -0.9 pts [-4.8, 3.1] | 0.5 pts [-3.7, 4.7] | -2.8 | -2.0 |
