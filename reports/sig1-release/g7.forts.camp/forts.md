# Fort gates (A16.14.9), signatures drop 1

Generated 2026-12-24T09:38:39.619Z in 435.0 s by `tools/forts`.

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
| contentHash | 01fd449e |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 6000 |  |
| PASS | camp vs the wall (w1.stone) | within ±3 points | 0.3 pts [-3.9, 4.4] |  |
| PASS | camp vs the wall Bell Δ (w1.stone) | within ±5 points | -3.0 pts [-7.2, 1.2] |  |
| PASS | camp vs the wall (w1.bronze) | within ±3 points | -2.8 pts [-6.8, 1.2] |  |
| FAIL | camp vs the wall Bell Δ (w1.bronze) | within ±5 points | -8.5 pts [-12.8, -4.2] |  |
| PASS | camp vs the wall (w1.medieval) | within ±3 points | -1.8 pts [-5.8, 2.2] |  |
| FAIL | camp vs the wall Bell Δ (w1.medieval) | within ±5 points | -8.7 pts [-13.0, -4.4] |  |
| info | Matches played | reported, not gated | 6000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.stone | 1000 | 50.0 | 38.0 | 5:38 | 5:27 | 2.23 | 0.77 | 1.27 | 0.0 | 48 | 0.0 |
| card.camp@w1.stone | 1000 | 50.3 | 35.0 | 5:34 | 5:26 | 1.93 | 0.78 | 0.98 | 10.6 | 58 | 2.8 |
| card.wall@w1.bronze | 1000 | 50.0 | 64.6 | 6:00 | 5:47 | 2.17 | 0.58 | 1.54 | 0.0 | 36 | 0.0 |
| card.camp@w1.bronze | 1000 | 47.2 | 56.1 | 6:00 | 5:41 | 2.05 | 0.81 | 1.18 | 12.0 | 61 | 2.1 |
| card.wall@w1.medieval | 1000 | 50.0 | 48.4 | 5:57 | 5:46 | 2.19 | 0.57 | 1.60 | 0.0 | 35 | 0.0 |
| card.camp@w1.medieval | 1000 | 48.2 | 39.7 | 5:49 | 5:39 | 2.27 | 1.06 | 1.15 | 11.9 | 80 | 2.7 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.stone | card.wall@w1.stone | 1000 | -3.0 pts [-7.2, 1.2] | 0.3 pts [-3.9, 4.4] | 0.3 pts [-4.0, 4.6] | -1.2 | -4.3 |
| card.camp@w1.bronze | card.wall@w1.bronze | 1000 | -8.5 pts [-12.8, -4.2] | -2.8 pts [-6.8, 1.2] | 0.2 pts [-4.1, 4.5] | -5.6 | +0.0 |
| card.camp@w1.medieval | card.wall@w1.medieval | 1000 | -8.7 pts [-13.0, -4.4] | -1.8 pts [-5.8, 2.2] | -0.8 pts [-5.1, 3.5] | -6.8 | -8.5 |
