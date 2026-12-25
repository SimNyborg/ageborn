# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T14:47:45.860Z in 186.2 s by `tools/forts`.

**Checks:** 2 pass, 1 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| groups | ["card"] |
| kinds | ["camp"] |
| formats | ["short","standard"] |
| matches | 100 |
| matchesFull | 100 |
| cardMatches | 1000 |
| tier | 7 |
| level | 7 |
| seed | 5001 |
| cardAges | ["industrial"] |
| workers | 3 |
| variant | revert.carbineer |
| onProgress | undefined |
| signatures | 2 |
| contentHash | 05253a87 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | -2.1 pts [-5.8, 1.6] |  |
| FAIL | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -14.1 pts [-17.8, -10.4] |  |
| info | Matches played | reported, not gated | 2000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.industrial | 1000 | 50.0 | 81.0 | 6:00 | 5:52 | 2.17 | 0.55 | 1.61 | 0.0 | 35 | 0.0 |
| card.camp@w1.industrial | 1000 | 47.9 | 66.9 | 6:00 | 5:45 | 2.13 | 0.89 | 1.20 | 11.7 | 67 | 2.0 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.industrial | card.wall@w1.industrial | 1000 | -14.1 pts [-17.8, -10.4] | -2.1 pts [-5.8, 1.6] | 2.5 pts [-1.6, 6.6] | -6.6 | +0.0 |
