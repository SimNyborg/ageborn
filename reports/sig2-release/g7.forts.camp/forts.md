# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T09:07:44.768Z in 242.4 s by `tools/forts`.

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
| signatures | 2 |
| contentHash | f3b63269 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | camp vs the wall (w1.gunpowder) | within ±3 points | -2.9 pts [-7.1, 1.3] |  |
| PASS | camp vs the wall Bell Δ (w1.gunpowder) | within ±5 points | -2.5 pts [-6.5, 1.5] |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | -1.8 pts [-5.5, 1.9] |  |
| FAIL | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -14.0 pts [-18.0, -10.0] |  |
| info | Matches played | reported, not gated | 4000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.gunpowder | 1000 | 50.0 | 31.2 | 5:41 | 5:28 | 2.21 | 0.77 | 1.32 | 0.0 | 48 | 0.0 |
| card.camp@w1.gunpowder | 1000 | 47.1 | 28.7 | 5:40 | 5:28 | 2.19 | 1.10 | 1.00 | 10.9 | 82 | 2.9 |
| card.wall@w1.industrial | 1000 | 50.0 | 74.6 | 6:00 | 5:48 | 2.18 | 0.59 | 1.55 | 0.0 | 37 | 0.0 |
| card.camp@w1.industrial | 1000 | 48.2 | 60.6 | 6:00 | 5:41 | 2.14 | 0.94 | 1.14 | 11.6 | 70 | 2.2 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.gunpowder | card.wall@w1.gunpowder | 1000 | -2.5 pts [-6.5, 1.5] | -2.9 pts [-7.1, 1.3] | -2.2 pts [-6.6, 2.2] | -0.2 | -1.1 |
| card.camp@w1.industrial | card.wall@w1.industrial | 1000 | -14.0 pts [-18.0, -10.0] | -1.8 pts [-5.5, 1.9] | 5.0 pts [1.0, 9.0] | -7.2 | +0.0 |
