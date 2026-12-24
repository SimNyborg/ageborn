# Fort gates (A16.14.9)

Generated 2026-12-24T09:38:25.768Z in 334.1 s by `tools/forts`.

**Checks:** 2 pass, 5 fail, 0 skipped, 1 info.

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

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 6000 |  |
| FAIL | camp vs the wall (w1.stone) | within ±3 points | -5.1 pts [-9.1, -1.2] |  |
| FAIL | camp vs the wall Bell Δ (w1.stone) | within ±5 points | -10.5 pts [-14.8, -6.2] |  |
| PASS | camp vs the wall (w1.bronze) | within ±3 points | -2.1 pts [-5.7, 1.6] |  |
| FAIL | camp vs the wall Bell Δ (w1.bronze) | within ±5 points | -7.6 pts [-11.6, -3.6] |  |
| FAIL | camp vs the wall (w1.medieval) | within ±3 points | -4.7 pts [-8.4, -0.9] |  |
| FAIL | camp vs the wall Bell Δ (w1.medieval) | within ±5 points | -6.0 pts [-10.3, -1.7] |  |
| info | Matches played | reported, not gated | 6000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.stone | 1000 | 50.0 | 57.6 | 6:00 | 5:41 | 2.21 | 0.63 | 1.48 | 0.0 | 39 | 0.0 |
| card.camp@w1.stone | 1000 | 44.9 | 47.1 | 5:56 | 5:36 | 2.04 | 0.92 | 1.01 | 9.9 | 69 | 2.4 |
| card.wall@w1.bronze | 1000 | 50.0 | 73.0 | 6:00 | 5:52 | 2.16 | 0.50 | 1.65 | 0.0 | 31 | 0.0 |
| card.camp@w1.bronze | 1000 | 48.0 | 65.4 | 6:00 | 5:44 | 2.09 | 0.88 | 1.15 | 11.3 | 66 | 2.1 |
| card.wall@w1.medieval | 1000 | 50.0 | 63.2 | 6:00 | 5:50 | 2.15 | 0.47 | 1.68 | 0.0 | 29 | 0.0 |
| card.camp@w1.medieval | 1000 | 45.4 | 57.2 | 6:00 | 5:48 | 2.28 | 1.02 | 1.24 | 12.3 | 77 | 2.6 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.stone | card.wall@w1.stone | 1000 | -10.5 pts [-14.8, -6.2] | -5.1 pts [-9.1, -1.2] | -2.3 pts [-6.5, 1.9] | -4.3 | -3.6 |
| card.camp@w1.bronze | card.wall@w1.bronze | 1000 | -7.6 pts [-11.6, -3.6] | -2.1 pts [-5.7, 1.6] | 0.8 pts [-3.3, 4.9] | -7.9 | +0.0 |
| card.camp@w1.medieval | card.wall@w1.medieval | 1000 | -6.0 pts [-10.3, -1.7] | -4.7 pts [-8.4, -0.9] | -1.0 pts [-5.1, 3.1] | -2.6 | +0.0 |
