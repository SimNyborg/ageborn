# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T14:50:53.653Z in 290.1 s by `tools/forts`.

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
| variant | revert.steam_golem |
| onProgress | undefined |
| signatures | 2 |
| contentHash | 05253a87 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | -0.8 pts [-4.2, 2.7] |  |
| FAIL | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -7.6 pts [-11.2, -4.0] |  |
| info | Matches played | reported, not gated | 2000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.industrial | 1000 | 50.0 | 79.2 | 6:00 | 5:52 | 2.15 | 0.47 | 1.67 | 0.0 | 30 | 0.0 |
| card.camp@w1.industrial | 1000 | 49.3 | 71.6 | 6:00 | 5:48 | 2.10 | 0.78 | 1.29 | 11.8 | 59 | 2.1 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.industrial | card.wall@w1.industrial | 1000 | -7.6 pts [-11.2, -4.0] | -0.8 pts [-4.2, 2.7] | 7.8 pts [3.8, 11.8] | -4.8 | +0.0 |
