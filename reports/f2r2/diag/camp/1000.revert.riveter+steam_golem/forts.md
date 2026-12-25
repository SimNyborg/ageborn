# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T15:16:57.841Z in 205.7 s by `tools/forts`.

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
| variant | revert.riveter+steam_golem |
| onProgress | undefined |
| signatures | 2 |
| contentHash | 05253a87 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | -0.9 pts [-4.3, 2.6] |  |
| PASS | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -3.4 pts [-7.1, 0.3] |  |
| info | Matches played | reported, not gated | 2000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.industrial | 1000 | 50.0 | 78.6 | 6:00 | 5:53 | 2.18 | 0.48 | 1.68 | 0.0 | 30 | 0.0 |
| card.camp@w1.industrial | 1000 | 49.1 | 75.2 | 6:00 | 5:50 | 2.12 | 0.77 | 1.32 | 11.9 | 58 | 2.1 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.industrial | card.wall@w1.industrial | 1000 | -3.4 pts [-7.1, 0.3] | -0.9 pts [-4.3, 2.6] | 5.8 pts [1.8, 9.8] | -3.7 | +0.0 |
