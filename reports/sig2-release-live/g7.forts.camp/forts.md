# Fort gates (A16.14.9), signatures drop 1

Generated 2026-12-24T23:14:35.311Z in 258.7 s by `tools/forts`.

**Checks:** 2 pass, 3 fail, 0 skipped, 1 info.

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
| cardAges | ["gunpowder","industrial"] |
| workers | 4 |
| onProgress | undefined |
| signatures | 1 |
| contentHash | 8222bb3c |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | camp vs the wall (w1.gunpowder) | within ±3 points | -6.1 pts [-10.1, -2.1] |  |
| PASS | camp vs the wall Bell Δ (w1.gunpowder) | within ±5 points | -3.1 pts [-7.5, 1.3] |  |
| FAIL | camp vs the wall (w1.industrial) | within ±3 points | -4.8 pts [-8.4, -1.1] |  |
| FAIL | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -7.3 pts [-10.8, -3.8] |  |
| info | Matches played | reported, not gated | 4000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.gunpowder | 1000 | 50.0 | 47.2 | 5:57 | 5:41 | 2.19 | 0.60 | 1.52 | 0.0 | 38 | 0.0 |
| card.camp@w1.gunpowder | 1000 | 43.9 | 44.1 | 5:55 | 5:36 | 2.14 | 0.98 | 1.10 | 11.2 | 73 | 2.7 |
| card.wall@w1.industrial | 1000 | 50.0 | 82.8 | 6:00 | 5:55 | 2.12 | 0.41 | 1.71 | 0.0 | 26 | 0.0 |
| card.camp@w1.industrial | 1000 | 45.3 | 75.5 | 6:00 | 5:51 | 2.15 | 0.88 | 1.25 | 11.8 | 66 | 2.1 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.gunpowder | card.wall@w1.gunpowder | 1000 | -3.1 pts [-7.5, 1.3] | -6.1 pts [-10.1, -2.1] | -4.8 pts [-9.1, -0.5] | -4.6 | -2.6 |
| card.camp@w1.industrial | card.wall@w1.industrial | 1000 | -7.3 pts [-10.8, -3.8] | -4.8 pts [-8.4, -1.1] | 1.6 pts [-2.5, 5.7] | -4.6 | +0.0 |
