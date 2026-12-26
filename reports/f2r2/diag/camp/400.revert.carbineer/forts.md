# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T14:30:27.396Z in 68.9 s by `tools/forts`.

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
| variant | revert.carbineer |
| onProgress | undefined |
| signatures | 2 |
| contentHash | 05253a87 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 800 |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | 0.0 pts [-5.6, 5.6] |  |
| FAIL | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -7.2 pts [-13.0, -1.5] |  |
| info | Matches played | reported, not gated | 800 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.industrial | 400 | 50.0 | 79.0 | 6:00 | 5:51 | 2.21 | 0.58 | 1.60 | 0.0 | 36 | 0.0 |
| card.camp@w1.industrial | 400 | 50.0 | 71.8 | 6:00 | 5:47 | 2.12 | 0.83 | 1.24 | 11.9 | 63 | 2.0 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.industrial | card.wall@w1.industrial | 400 | -7.2 pts [-13.0, -1.5] | 0.0 pts [-5.6, 5.6] | 5.5 pts [-1.1, 12.1] | -4.0 | +0.0 |
