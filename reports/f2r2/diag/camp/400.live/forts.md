# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T14:37:06.396Z in 59.5 s by `tools/forts`.

**Checks:** 2 pass, 1 fail, 0 skipped, 1 info.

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
| variant | live |
| onProgress | undefined |
| signatures | 2 |
| contentHash | 05253a87 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 800 |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | 0.9 pts [-4.8, 6.6] |  |
| FAIL | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -13.3 pts [-18.6, -7.9] |  |
| info | Matches played | reported, not gated | 800 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.industrial | 400 | 50.0 | 86.5 | 6:00 | 5:56 | 2.13 | 0.38 | 1.76 | 0.0 | 24 | 0.0 |
| card.camp@w1.industrial | 400 | 50.9 | 73.3 | 6:00 | 5:50 | 2.15 | 0.82 | 1.31 | 12.1 | 62 | 2.2 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.industrial | card.wall@w1.industrial | 400 | -13.3 pts [-18.6, -7.9] | 0.9 pts [-4.8, 6.6] | 7.2 pts [0.8, 13.7] | -6.4 | +0.0 |
