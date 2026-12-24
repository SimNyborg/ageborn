# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-24T23:10:17.188Z in 255.7 s by `tools/forts`.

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
| contentHash | 36bf1238 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 4000 |  |
| PASS | camp vs the wall (w1.gunpowder) | within ±3 points | -1.2 pts [-5.4, 3.0] |  |
| FAIL | camp vs the wall Bell Δ (w1.gunpowder) | within ±5 points | -6.0 pts [-10.1, -1.9] |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | -2.8 pts [-6.7, 1.1] |  |
| PASS | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -4.9 pts [-9.1, -0.7] |  |
| info | Matches played | reported, not gated | 4000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.gunpowder | 1000 | 50.0 | 32.0 | 5:38 | 5:25 | 2.26 | 0.84 | 1.29 | 0.0 | 52 | 0.0 |
| card.camp@w1.gunpowder | 1000 | 48.8 | 26.0 | 5:29 | 5:18 | 2.15 | 0.95 | 1.03 | 10.7 | 72 | 3.3 |
| card.wall@w1.industrial | 1000 | 50.0 | 66.2 | 6:00 | 5:49 | 2.16 | 0.58 | 1.56 | 0.0 | 37 | 0.0 |
| card.camp@w1.industrial | 1000 | 47.2 | 61.3 | 6:00 | 5:42 | 2.11 | 0.89 | 1.17 | 11.6 | 67 | 2.3 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.gunpowder | card.wall@w1.gunpowder | 1000 | -6.0 pts [-10.1, -1.9] | -1.2 pts [-5.4, 3.0] | -0.4 pts [-4.7, 3.9] | -7.0 | -8.3 |
| card.camp@w1.industrial | card.wall@w1.industrial | 1000 | -4.9 pts [-9.1, -0.7] | -2.8 pts [-6.7, 1.1] | 0.9 pts [-3.3, 5.1] | -6.4 | +0.0 |
