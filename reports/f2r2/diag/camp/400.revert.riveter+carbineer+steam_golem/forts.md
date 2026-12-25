# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T14:36:05.456Z in 59.5 s by `tools/forts`.

**Checks:** 3 pass, 0 fail, 0 skipped, 1 info.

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
| variant | revert.riveter+carbineer+steam_golem |
| onProgress | undefined |
| signatures | 2 |
| contentHash | 05253a87 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 800 |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | 3.0 pts [-2.2, 8.2] |  |
| PASS | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -4.0 pts [-9.3, 1.3] |  |
| info | Matches played | reported, not gated | 800 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.industrial | 400 | 50.0 | 83.0 | 6:00 | 5:55 | 2.17 | 0.50 | 1.68 | 0.0 | 31 | 0.0 |
| card.camp@w1.industrial | 400 | 53.0 | 79.0 | 6:00 | 5:51 | 2.16 | 0.78 | 1.36 | 12.1 | 58 | 2.1 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.industrial | card.wall@w1.industrial | 400 | -4.0 pts [-9.3, 1.3] | 3.0 pts [-2.2, 8.2] | 7.0 pts [0.7, 13.3] | -4.0 | +0.0 |
