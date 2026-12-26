# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-26T08:59:48.319Z in 240.2 s by `tools/forts`.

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
| contentHash | 8fd22de2 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | camp vs the wall (w1.gunpowder) | within ±3 points | -1.3 pts [-5.4, 2.8] |  |
| PASS | camp vs the wall Bell Δ (w1.gunpowder) | within ±5 points | 0.8 pts [-3.4, 5.0] |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | -2.5 pts [-5.9, 0.8] |  |
| FAIL | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -7.4 pts [-11.0, -3.8] |  |
| info | Matches played | reported, not gated | 4000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.gunpowder | 1000 | 50.0 | 33.8 | 5:44 | 5:33 | 2.18 | 0.68 | 1.40 | 0.0 | 42 | 0.0 |
| card.camp@w1.gunpowder | 1000 | 48.7 | 34.6 | 5:44 | 5:29 | 2.17 | 0.97 | 1.08 | 11.5 | 73 | 3.0 |
| card.wall@w1.industrial | 1000 | 50.0 | 82.2 | 6:00 | 5:53 | 2.16 | 0.45 | 1.69 | 0.0 | 28 | 0.0 |
| card.camp@w1.industrial | 1000 | 47.5 | 74.8 | 6:00 | 5:48 | 2.13 | 0.79 | 1.31 | 11.7 | 59 | 2.1 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.gunpowder | card.wall@w1.gunpowder | 1000 | 0.8 pts [-3.4, 5.0] | -1.3 pts [-5.4, 2.8] | -1.6 pts [-6.0, 2.8] | -3.3 | -0.4 |
| card.camp@w1.industrial | card.wall@w1.industrial | 1000 | -7.4 pts [-11.0, -3.8] | -2.5 pts [-5.9, 0.8] | 4.7 pts [0.8, 8.6] | -4.9 | +0.0 |
