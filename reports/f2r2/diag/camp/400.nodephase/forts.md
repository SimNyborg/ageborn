# Fort gates (A16.14.9), signatures drop 2

Generated 2026-12-25T14:33:39.958Z in 62.6 s by `tools/forts`.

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
| onProgress | undefined |
| signatures | 2 |
| contentHash | 05253a87+nodephase |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 800 |  |
| PASS | camp vs the wall (w1.industrial) | within ±3 points | 1.3 pts [-4.9, 7.4] |  |
| FAIL | camp vs the wall Bell Δ (w1.industrial) | within ±5 points | -11.8 pts [-18.2, -5.3] |  |
| info | Matches played | reported, not gated | 800 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| card.wall@w1.industrial | 400 | 50.0 | 76.5 | 6:00 | 5:52 | 2.17 | 0.55 | 1.60 | 0.0 | 34 | 0.0 |
| card.camp@w1.industrial | 400 | 51.3 | 64.8 | 6:00 | 5:42 | 2.10 | 0.84 | 1.20 | 11.8 | 63 | 2.0 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| card.camp@w1.industrial | card.wall@w1.industrial | 400 | -11.8 pts [-18.2, -5.3] | 1.3 pts [-4.9, 7.4] | 3.0 pts [-3.6, 9.6] | -9.6 | +0.0 |
