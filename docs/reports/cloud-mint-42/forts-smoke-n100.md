# Fort gates (A16.14.9), with the Mint

Generated 2026-12-24T23:34:03.197Z in 256.2 s by `tools/forts`.

**Checks:** 17 pass, 18 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| groups | ["placebo","mirror","forced","value","spam","card"] |
| kinds | ["mint"] |
| formats | ["short","standard"] |
| matches | 100 |
| matchesFull | 100 |
| cardMatches | 100 |
| tier | 7 |
| level | 7 |
| seed | 5001 |
| workers | 3 |
| onProgress | undefined |
| mint | true |
| contentHash | 6cc40e6b |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 2800 |  |
| PASS | Placebo Bell Δ (short) | within ±2 points | 0.0 pts [0.0, 0.0] |  |
| PASS | Fort-AI mirror mint Bell Δ (short) | ≤ +2 points | 1.0 pts [-3.4, 5.4] |  |
| FAIL | Fort-AI mirror mint Bell Δ upper bound (short) | 95% upper bound ≤ +5 | +5.4 |  |
| PASS | Fort-AI mirror mint mean length Δ (short) | ≤ +30 s (mean; shorter is fine) | -11.1 s (median -16.9 s) |  |
| PASS | Forced mirror mint Bell Δ (short) | ≤ +2 points | 0.0 pts [-2.8, 2.8] |  |
| PASS | Forced mirror mint Bell Δ upper bound (short) | 95% upper bound ≤ +5 | +2.8 |  |
| PASS | Forced mirror mint mean length Δ (short) | ≤ +30 s (mean; shorter is fine) | -6.0 s (median -3.7 s) |  |
| PASS | Placebo Bell Δ (standard) | within ±2 points | 0.0 pts [0.0, 0.0] |  |
| PASS | Fort-AI mirror mint Bell Δ (standard) | ≤ +2 points | 2.0 pts [-2.8, 6.8] |  |
| FAIL | Fort-AI mirror mint Bell Δ upper bound (standard) | 95% upper bound ≤ +5 | +6.8 |  |
| PASS | Fort-AI mirror mint mean length Δ (standard) | ≤ +30 s (mean; shorter is fine) | -11.4 s (median -15.5 s) |  |
| PASS | Forced mirror mint Bell Δ (standard) | ≤ +2 points | 2.0 pts [-2.8, 6.8] |  |
| FAIL | Forced mirror mint Bell Δ upper bound (standard) | 95% upper bound ≤ +5 | +6.8 |  |
| PASS | Forced mirror mint mean length Δ (standard) | ≤ +30 s (mean; shorter is fine) | -26.4 s (median -38.6 s) |  |
| FAIL | mint vs the wall (w1.stone) | within ±3 points | 28.0 pts [17.5, 38.5] |  |
| FAIL | mint vs the wall Bell Δ (w1.stone) | within ±5 points | -7.0 pts [-20.1, 6.1] |  |
| FAIL | mint vs the wall (w1.bronze) | within ±3 points | 19.5 pts [8.2, 30.8] |  |
| FAIL | mint vs the wall Bell Δ (w1.bronze) | within ±5 points | -25.0 pts [-35.9, -14.1] |  |
| FAIL | mint vs the wall (w1.medieval) | within ±3 points | 18.5 pts [6.6, 30.4] |  |
| PASS | mint vs the wall Bell Δ (w1.medieval) | within ±5 points | 2.0 pts [-11.6, 15.6] |  |
| FAIL | mint vs the wall (w1.gunpowder) | within ±3 points | 22.0 pts [9.7, 34.3] |  |
| FAIL | mint vs the wall Bell Δ (w1.gunpowder) | within ±5 points | -21.0 pts [-34.7, -7.3] |  |
| FAIL | mint vs the wall (w1.industrial) | within ±3 points | 14.5 pts [3.5, 25.5] |  |
| FAIL | mint vs the wall Bell Δ (w1.industrial) | within ±5 points | -12.0 pts [-21.8, -2.2] |  |
| FAIL | mint vs the wall (w1.modern) | within ±3 points | 11.5 pts [-1.6, 24.6] |  |
| FAIL | mint vs the wall Bell Δ (w1.modern) | within ±5 points | -12.0 pts [-25.1, 1.1] |  |
| FAIL | mint vs the wall (w1.future) | within ±3 points | 22.5 pts [9.8, 35.2] |  |
| FAIL | mint vs the wall Bell Δ (w1.future) | within ±5 points | -22.0 pts [-35.2, -8.8] |  |
| FAIL | mint vs the wall (w1.cosmic) | within ±3 points | 30.0 pts [17.5, 42.5] |  |
| FAIL | mint vs the wall Bell Δ (w1.cosmic) | within ±5 points | -17.0 pts [-28.2, -5.8] |  |
| PASS | Fort AI value, mint (short) | 50-62% (tier VII with vs without) | 60.0% (1.22 placed per match) |  |
| PASS | fort_spam mint (short) | ≤ 55% | 49.0% |  |
| PASS | Fort AI value, mint (standard) | 50-62% (tier VII with vs without) | 59.0% (1.81 placed per match) |  |
| PASS | fort_spam mint (standard) | ≤ 55% | 50.0% |  |
| info | Matches played | reported, not gated | 2800 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mirror.none@short | 100 | 57.0 | 2.0 | 7:34 | 7:28 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| placebo@short | 100 | 57.0 | 2.0 | 7:34 | 7:28 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| mirror.mint@short | 100 | 56.0 | 3.0 | 7:17 | 7:17 | 1.06 | 0.10 | 0.09 | 0.0 | 8 | 0.0 |
| forced.mint@short | 100 | 58.0 | 2.0 | 7:30 | 7:22 | 3.64 | 0.83 | 0.49 | 0.0 | 63 | 0.0 |
| value.mint@short | 100 | 60.0 | 2.0 | 7:25 | 7:18 | 1.22 | 0.09 | 0.14 | 0.0 | 7 | 0.0 |
| spam.mint@short | 100 | 49.0 | 3.0 | 7:19 | 7:16 | 3.70 | 1.34 | 0.39 | 0.0 | 101 | 0.0 |
| mirror.none@standard | 100 | 56.0 | 2.0 | 11:05 | 10:30 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| placebo@standard | 100 | 56.0 | 2.0 | 11:05 | 10:30 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| mirror.mint@standard | 100 | 49.0 | 4.0 | 10:49 | 10:19 | 1.63 | 0.14 | 0.03 | 0.0 | 10 | 0.0 |
| forced.mint@standard | 100 | 51.0 | 4.0 | 10:26 | 10:04 | 4.97 | 1.29 | 0.33 | 0.0 | 97 | 0.0 |
| value.mint@standard | 100 | 59.0 | 7.0 | 10:46 | 10:22 | 1.81 | 0.10 | 0.07 | 0.0 | 8 | 0.0 |
| spam.mint@standard | 100 | 50.0 | 11.0 | 10:30 | 9:48 | 4.94 | 1.79 | 0.38 | 0.0 | 135 | 0.0 |
| card.wall@w1.stone | 100 | 50.0 | 48.0 | 5:59 | 5:41 | 2.21 | 0.61 | 1.52 | 0.0 | 38 | 0.0 |
| card.mint@w1.stone | 100 | 78.0 | 41.0 | 5:37 | 5:24 | 2.32 | 0.18 | 0.38 | 0.0 | 14 | 0.0 |
| card.wall@w1.bronze | 100 | 50.0 | 84.0 | 6:00 | 5:55 | 2.14 | 0.46 | 1.65 | 0.0 | 29 | 0.0 |
| card.mint@w1.bronze | 100 | 69.5 | 59.0 | 6:00 | 5:41 | 2.41 | 0.21 | 0.49 | 0.0 | 16 | 0.0 |
| card.wall@w1.medieval | 100 | 50.0 | 52.0 | 6:00 | 5:49 | 2.10 | 0.38 | 1.70 | 0.0 | 24 | 0.0 |
| card.mint@w1.medieval | 100 | 68.5 | 54.0 | 6:00 | 5:42 | 2.52 | 0.24 | 0.55 | 0.0 | 18 | 0.0 |
| card.wall@w1.gunpowder | 100 | 50.0 | 50.0 | 5:59 | 5:37 | 2.26 | 0.72 | 1.48 | 0.0 | 45 | 0.0 |
| card.mint@w1.gunpowder | 100 | 72.0 | 29.0 | 5:33 | 5:22 | 2.49 | 0.22 | 0.41 | 0.0 | 17 | 0.0 |
| card.wall@w1.industrial | 100 | 50.0 | 90.0 | 6:00 | 5:55 | 2.08 | 0.39 | 1.68 | 0.0 | 24 | 0.0 |
| card.mint@w1.industrial | 100 | 64.5 | 78.0 | 6:00 | 5:51 | 2.57 | 0.34 | 0.61 | 0.0 | 26 | 0.0 |
| card.wall@w1.modern | 100 | 50.0 | 66.0 | 6:00 | 5:49 | 1.04 | 0.44 | 0.61 | 0.0 | 39 | 0.0 |
| card.mint@w1.modern | 100 | 61.5 | 54.0 | 6:00 | 5:41 | 2.25 | 0.39 | 0.47 | 0.0 | 29 | 0.0 |
| card.wall@w1.future | 100 | 50.0 | 56.0 | 6:00 | 5:40 | 2.23 | 0.69 | 1.47 | 0.0 | 43 | 0.0 |
| card.mint@w1.future | 100 | 72.5 | 34.0 | 5:23 | 5:17 | 2.43 | 0.23 | 0.37 | 0.0 | 17 | 0.0 |
| card.wall@w1.cosmic | 100 | 50.0 | 36.0 | 5:39 | 5:34 | 2.26 | 0.79 | 1.35 | 0.0 | 49 | 0.0 |
| card.mint@w1.cosmic | 100 | 80.0 | 19.0 | 5:10 | 5:18 | 2.51 | 0.19 | 0.35 | 0.0 | 14 | 0.0 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| placebo@short | mirror.none@short | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | +0.0 | +0.0 |
| mirror.mint@short | mirror.none@short | 100 | 1.0 pts [-3.4, 5.4] | -1.0 pts [-14.2, 12.2] | 0.0 pts [0.0, 0.0] | -11.1 | -16.9 |
| forced.mint@short | mirror.none@short | 100 | 0.0 pts [-2.8, 2.8] | 1.0 pts [-13.1, 15.1] | 0.0 pts [0.0, 0.0] | -6.0 | -3.7 |
| placebo@standard | mirror.none@standard | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | +0.0 | +0.0 |
| mirror.mint@standard | mirror.none@standard | 100 | 2.0 pts [-2.8, 6.8] | -7.0 pts [-20.1, 6.1] | 0.0 pts [0.0, 0.0] | -11.4 | -15.5 |
| forced.mint@standard | mirror.none@standard | 100 | 2.0 pts [-2.8, 6.8] | -5.0 pts [-18.8, 8.8] | 0.0 pts [0.0, 0.0] | -26.4 | -38.6 |
| card.mint@w1.stone | card.wall@w1.stone | 100 | -7.0 pts [-20.1, 6.1] | 28.0 pts [17.5, 38.5] | 34.0 pts [22.4, 45.6] | -16.3 | -21.7 |
| card.mint@w1.bronze | card.wall@w1.bronze | 100 | -25.0 pts [-35.9, -14.1] | 19.5 pts [8.2, 30.8] | 16.0 pts [2.1, 29.9] | -13.9 | +0.0 |
| card.mint@w1.medieval | card.wall@w1.medieval | 100 | 2.0 pts [-11.6, 15.6] | 18.5 pts [6.6, 30.4] | 27.0 pts [13.7, 40.3] | -6.8 | +0.0 |
| card.mint@w1.gunpowder | card.wall@w1.gunpowder | 100 | -21.0 pts [-34.7, -7.3] | 22.0 pts [9.7, 34.3] | 24.0 pts [10.9, 37.1] | -15.2 | -25.6 |
| card.mint@w1.industrial | card.wall@w1.industrial | 100 | -12.0 pts [-21.8, -2.2] | 14.5 pts [3.5, 25.5] | 22.0 pts [8.8, 35.2] | -4.2 | +0.0 |
| card.mint@w1.modern | card.wall@w1.modern | 100 | -12.0 pts [-25.1, 1.1] | 11.5 pts [-1.6, 24.6] | 14.0 pts [0.1, 27.9] | -8.0 | +0.0 |
| card.mint@w1.future | card.wall@w1.future | 100 | -22.0 pts [-35.2, -8.8] | 22.5 pts [9.8, 35.2] | 24.0 pts [10.3, 37.7] | -22.8 | -36.7 |
| card.mint@w1.cosmic | card.wall@w1.cosmic | 100 | -17.0 pts [-28.2, -5.8] | 30.0 pts [17.5, 42.5] | 30.0 pts [17.4, 42.6] | -16.0 | -29.2 |

## The Mint

Per subject side and match (mirrors: per side). A Mint pays back once its payouts reach its cost; a Mint closes empty after its last payout.

| Row | n | Placed | Gold paid out | Paid back | Closed empty | Destroyed | Bounty given |
| --- | --- | --- | --- | --- | --- | --- | --- |
| mirror.mint@short | 100 | 1.06 | 247 | 1.03 | 0.80 | 0.10 | 8 |
| forced.mint@short | 100 | 3.64 | 652 | 2.50 | 2.13 | 0.83 | 63 |
| value.mint@short | 100 | 1.22 | 279 | 1.15 | 0.89 | 0.09 | 7 |
| spam.mint@short | 100 | 3.70 | 565 | 2.03 | 1.67 | 1.34 | 101 |
| mirror.mint@standard | 100 | 1.63 | 376 | 1.50 | 1.35 | 0.14 | 10 |
| forced.mint@standard | 100 | 4.97 | 933 | 3.62 | 3.04 | 1.29 | 97 |
| value.mint@standard | 100 | 1.81 | 415 | 1.65 | 1.49 | 0.10 | 8 |
| spam.mint@standard | 100 | 4.94 | 818 | 3.00 | 2.50 | 1.79 | 135 |
| card.mint@w1.stone | 100 | 2.32 | 437 | 1.71 | 1.48 | 0.18 | 14 |
| card.mint@w1.bronze | 100 | 2.41 | 465 | 1.80 | 1.54 | 0.21 | 16 |
| card.mint@w1.medieval | 100 | 2.52 | 471 | 1.82 | 1.61 | 0.24 | 18 |
| card.mint@w1.gunpowder | 100 | 2.49 | 456 | 1.74 | 1.55 | 0.22 | 17 |
| card.mint@w1.industrial | 100 | 2.57 | 460 | 1.74 | 1.56 | 0.34 | 26 |
| card.mint@w1.modern | 100 | 2.25 | 408 | 1.55 | 1.32 | 0.39 | 29 |
| card.mint@w1.future | 100 | 2.43 | 454 | 1.75 | 1.47 | 0.23 | 17 |
| card.mint@w1.cosmic | 100 | 2.51 | 473 | 1.85 | 1.59 | 0.19 | 14 |

Who it helps: Mints per side and match placed while ahead (base 5+ points healthier, or level with the larger army by cost) or level/behind, the share of each that paid back, and the Mint gold of the winner and the loser in decisive matches.

| Row | Ahead | Paid back (ahead) | Level/behind | Paid back (behind) | Mint gold, winner | Mint gold, loser |
| --- | --- | --- | --- | --- | --- | --- |
| mirror.mint@short | 0.45 | 98% | 0.61 | 97% | 313 | 181 |
| forced.mint@short | 1.66 | 77% | 1.98 | 62% | 718 | 586 |
| value.mint@short | 0.64 | 98% | 0.58 | 90% | 212 | 67 |
| spam.mint@short | 1.38 | 63% | 2.32 | 50% | 325 | 241 |
| mirror.mint@standard | 0.95 | 91% | 0.68 | 96% | 519 | 233 |
| forced.mint@standard | 2.44 | 85% | 2.54 | 61% | 1063 | 804 |
| value.mint@standard | 1.20 | 91% | 0.61 | 92% | 297 | 118 |
| spam.mint@standard | 2.10 | 69% | 2.84 | 55% | 470 | 348 |
| card.mint@w1.stone | 1.48 | 73% | 0.84 | 75% | 367 | 73 |
| card.mint@w1.bronze | 1.41 | 76% | 1.00 | 73% | 361 | 107 |
| card.mint@w1.medieval | 1.59 | 71% | 0.93 | 74% | 347 | 122 |
| card.mint@w1.gunpowder | 1.43 | 64% | 1.06 | 78% | 359 | 96 |
| card.mint@w1.industrial | 1.19 | 68% | 1.38 | 67% | 348 | 117 |
| card.mint@w1.modern | 1.14 | 68% | 1.11 | 70% | 274 | 133 |
| card.mint@w1.future | 1.47 | 71% | 0.96 | 73% | 352 | 100 |
| card.mint@w1.cosmic | 1.55 | 68% | 0.96 | 82% | 399 | 71 |
