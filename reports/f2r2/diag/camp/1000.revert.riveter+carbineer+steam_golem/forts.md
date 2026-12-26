# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T14:55:45.712Z in 241.7 s by `tools/forts`.

**Checks:** 3 pass, 0 fail, 0 skipped, 1 info.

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
| variant | revert.riveter+carbineer+steam_golem |
| onProgress | undefined |
| signatures | 2 |
| contentHash | 05253a87 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | 1.1 pts [-2.4, 4.5] |  |
| PASS | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -3.8 pts [-7.3, -0.3] |  |
| info | Matches played | reported, not gated | 2000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.industrial | 1000 | 50.0 | 81.6 | 6:00 | 5:54 | 2.18 | 0.49 | 1.69 | 0.0 | 31 | 0.0 |
| card.camp@w1.industrial | 1000 | 51.0 | 77.8 | 6:00 | 5:51 | 2.15 | 0.81 | 1.32 | 11.9 | 61 | 2.0 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.industrial | card.wall@w1.industrial | 1000 | -3.8 pts [-7.3, -0.3] | 1.1 pts [-2.4, 4.5] | 6.1 pts [2.1, 10.1] | -2.9 | +0.0 |
