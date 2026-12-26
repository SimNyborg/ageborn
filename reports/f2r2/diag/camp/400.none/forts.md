# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T14:26:38.402Z in 124.9 s by `tools/forts`.

**Checks:** 2 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| groups | ["card"] |
| kinds | ["camp"] |
| formats | ["short","standard"] |
| matches | 100 |
| matchesFull | 100 |
| cardMatches | 400 |
| tier | 7 |
| level | 7 |
| seed | 5001 |
| cardAges | ["industrial"] |
| workers | 3 |
| onProgress | undefined |
| signatures | 2 |
| contentHash | 05253a87 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 800 |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | -0.1 pts [-5.7, 5.4] |  |
| FAIL | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -11.3 pts [-17.3, -5.2] |  |
| info | Matches played | reported, not gated | 800 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.industrial | 400 | 50.0 | 77.5 | 6:00 | 5:50 | 2.17 | 0.57 | 1.57 | 0.0 | 36 | 0.0 |
| card.camp@w1.industrial | 400 | 49.9 | 66.3 | 6:00 | 5:44 | 2.11 | 0.81 | 1.24 | 11.9 | 61 | 2.3 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.industrial | card.wall@w1.industrial | 400 | -11.3 pts [-17.3, -5.2] | -0.1 pts [-5.7, 5.4] | 8.8 pts [2.5, 15.0] | -5.6 | +0.0 |
