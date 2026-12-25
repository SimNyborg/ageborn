# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T15:10:57.640Z in 357.1 s by `tools/forts`.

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
| onProgress | undefined |
| signatures | 2 |
| contentHash | 05253a87+nodephase |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | 0.9 pts [-2.8, 4.7] |  |
| FAIL | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -14.5 pts [-18.4, -10.6] |  |
| info | Matches played | reported, not gated | 2000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.industrial | 1000 | 50.0 | 78.8 | 6:00 | 5:51 | 2.15 | 0.54 | 1.59 | 0.0 | 34 | 0.0 |
| card.camp@w1.industrial | 1000 | 51.0 | 64.3 | 6:00 | 5:43 | 2.11 | 0.82 | 1.23 | 11.8 | 62 | 2.1 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.industrial | card.wall@w1.industrial | 1000 | -14.5 pts [-18.4, -10.6] | 0.9 pts [-2.8, 4.7] | 6.2 pts [2.0, 10.4] | -8.1 | +0.0 |
