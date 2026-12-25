# Fort gates (A16.14.9), signatures drop 1

Generated 2026-12-25T09:11:49.000Z in 246.1 s by `tools/forts`.

**Checks:** 4 pass, 1 fail, 0 skipped, 1 info.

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
| contentHash | d20a3fe7 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| FAIL | camp vs the wall (w1.gunpowder) | within ±3 points | -4.7 pts [-8.7, -0.6] |  |
| PASS | camp vs the wall Bell Δ (w1.gunpowder) | within ±5 points | -3.3 pts [-7.7, 1.1] |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | -1.6 pts [-5.1, 2.0] |  |
| PASS | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -4.7 pts [-8.3, -1.1] |  |
| info | Matches played | reported, not gated | 4000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.gunpowder | 1000 | 50.0 | 45.0 | 5:54 | 5:38 | 2.16 | 0.57 | 1.52 | 0.0 | 35 | 0.0 |
| card.camp@w1.gunpowder | 1000 | 45.4 | 41.7 | 5:51 | 5:32 | 2.14 | 0.97 | 1.08 | 11.0 | 73 | 2.8 |
| card.wall@w1.industrial | 1000 | 50.0 | 80.8 | 6:00 | 5:54 | 2.13 | 0.42 | 1.71 | 0.0 | 26 | 0.0 |
| card.camp@w1.industrial | 1000 | 48.5 | 76.1 | 6:00 | 5:50 | 2.16 | 0.83 | 1.31 | 12.0 | 62 | 2.0 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.gunpowder | card.wall@w1.gunpowder | 1000 | -3.3 pts [-7.7, 1.1] | -4.7 pts [-8.7, -0.6] | -2.4 pts [-6.7, 1.9] | -5.9 | -3.7 |
| card.camp@w1.industrial | card.wall@w1.industrial | 1000 | -4.7 pts [-8.3, -1.1] | -1.6 pts [-5.1, 2.0] | 3.3 pts [-0.8, 7.4] | -3.0 | +0.0 |
