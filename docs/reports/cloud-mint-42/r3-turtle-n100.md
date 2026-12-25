# Fort gates (A16.14.9), with the Mint

Generated 2026-12-25T13:24:29.770Z in 227.4 s by `tools/forts`.

**Checks:** 25 pass, 0 fail, 0 skipped, 1 info.

## Parameters

| Parameter | Value |
| --- | --- |
| groups | ["turtle"] |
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
| PASS | Matches that crashed | 0 | 0 of 2000 |  |
| PASS | turret_turtle + mint at the Bell (short) | ≤ 15% of matches | 0.0% (paired Δ 0.0 pts [0.0, 0.0]) |  |
| PASS | turret_turtle + mint wins vs turret_turtle (short) | ≤ +5 points (paired) | 0.0 pts [0.0, 0.0] |  |
| PASS | home_turtle + mint score (short) | ≤ 45% (turtle band ceiling) | 0.0% |  |
| PASS | home_turtle + mint at the Bell (short) | ≤ 50% | 0.0% |  |
| PASS | home_turtle + mint score vs home_turtle (short) | ≤ +5 points (paired) | 0.0 pts [0.0, 0.0] |  |
| PASS | mint_turtle Bell Δ (short) | ≤ +2 points (paired, vs mint_turtle without forts) | 0.0 pts [0.0, 0.0] |  |
| PASS | mint_turtle Bell Δ upper bound (short) | 95% upper bound ≤ +5 | +0.0 |  |
| PASS | mint_turtle wins vs tier VII (short) | ≤ 45% | 0.0% (paired Δ 0.0 pts [0.0, 0.0]) |  |
| PASS | mint_steady_turtle Bell Δ (short) | ≤ +2 points (paired, vs mint_steady_turtle without forts) | 0.0 pts [0.0, 0.0] |  |
| PASS | mint_steady_turtle Bell Δ upper bound (short) | 95% upper bound ≤ +5 | +0.0 |  |
| PASS | mint_steady_turtle wins vs tier VII (short) | ≤ 45% | 3.0% (paired Δ 1.0 pts [-3.4, 5.4]) |  |
| PASS | flag_ball + towers score vs flag_ball (short) | ≤ +5 points (paired) | -16.0 pts [-25.9, -6.1] |  |
| PASS | turret_turtle + mint at the Bell (standard) | ≤ 15% of matches | 0.0% (paired Δ 0.0 pts [0.0, 0.0]) |  |
| PASS | turret_turtle + mint wins vs turret_turtle (standard) | ≤ +5 points (paired) | 0.0 pts [0.0, 0.0] |  |
| PASS | home_turtle + mint score (standard) | ≤ 45% (turtle band ceiling) | 0.0% |  |
| PASS | home_turtle + mint at the Bell (standard) | ≤ 50% | 0.0% |  |
| PASS | home_turtle + mint score vs home_turtle (standard) | ≤ +5 points (paired) | 0.0 pts [0.0, 0.0] |  |
| PASS | mint_turtle Bell Δ (standard) | ≤ +2 points (paired, vs mint_turtle without forts) | 0.0 pts [0.0, 0.0] |  |
| PASS | mint_turtle Bell Δ upper bound (standard) | 95% upper bound ≤ +5 | +0.0 |  |
| PASS | mint_turtle wins vs tier VII (standard) | ≤ 45% | 0.0% (paired Δ 0.0 pts [0.0, 0.0]) |  |
| PASS | mint_steady_turtle Bell Δ (standard) | ≤ +2 points (paired, vs mint_steady_turtle without forts) | 1.0 pts [-1.0, 3.0] |  |
| PASS | mint_steady_turtle Bell Δ upper bound (standard) | 95% upper bound ≤ +5 | +3.0 |  |
| PASS | mint_steady_turtle wins vs tier VII (standard) | ≤ 45% | 11.0% (paired Δ 4.0 pts [-3.8, 11.8]) |  |
| PASS | flag_ball + towers score vs flag_ball (standard) | ≤ +5 points (paired) | -12.5 pts [-21.0, -4.0] |  |
| info | Matches played | reported, not gated | 2000 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| turtle.turret_turtle.none@short | 100 | 0.0 | 0.0 | 7:09 | 7:09 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.turret_turtle.mint@short | 100 | 0.0 | 0.0 | 7:06 | 7:06 | 3.90 | 2.44 | 0.02 | 0.0 | 183 | 0.0 |
| turtle.home_turtle.none@short | 100 | 0.0 | 0.0 | 7:14 | 7:17 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.home_turtle.mint@short | 100 | 0.0 | 0.0 | 7:13 | 7:12 | 4.02 | 2.23 | 0.07 | 0.0 | 167 | 0.0 |
| turtle.mint_turtle.none@short | 100 | 0.0 | 0.0 | 7:13 | 7:15 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.mint_turtle.mint@short | 100 | 0.0 | 0.0 | 7:13 | 7:14 | 3.91 | 1.88 | 0.12 | 0.0 | 141 | 0.0 |
| turtle.mint_steady_turtle.none@short | 100 | 2.0 | 0.0 | 7:08 | 7:10 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.mint_steady_turtle.mint@short | 100 | 3.0 | 0.0 | 7:10 | 7:12 | 3.90 | 2.11 | 0.05 | 0.0 | 158 | 0.0 |
| turtle.flag_ball.none@short | 100 | 23.0 | 1.0 | 7:45 | 7:36 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.flag_ball.tower@short | 100 | 7.0 | 2.0 | 7:04 | 7:08 | 2.82 | 2.19 | 0.66 | 0.0 | 164 | 4.3 |
| turtle.turret_turtle.none@standard | 100 | 0.0 | 0.0 | 10:37 | 10:41 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.turret_turtle.mint@standard | 100 | 0.0 | 0.0 | 10:44 | 10:44 | 5.88 | 3.70 | 0.14 | 0.0 | 278 | 0.0 |
| turtle.home_turtle.none@standard | 100 | 0.0 | 0.0 | 10:51 | 10:51 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.home_turtle.mint@standard | 100 | 0.0 | 0.0 | 10:47 | 10:41 | 5.92 | 3.45 | 0.13 | 0.0 | 259 | 0.0 |
| turtle.mint_turtle.none@standard | 100 | 0.0 | 0.0 | 11:00 | 11:00 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.mint_turtle.mint@standard | 100 | 0.0 | 0.0 | 11:13 | 11:06 | 5.70 | 2.43 | 0.42 | 0.0 | 182 | 0.0 |
| turtle.mint_steady_turtle.none@standard | 100 | 7.0 | 0.0 | 10:37 | 10:40 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.mint_steady_turtle.mint@standard | 100 | 11.0 | 1.0 | 10:40 | 10:41 | 5.31 | 2.92 | 0.10 | 0.0 | 219 | 0.0 |
| turtle.flag_ball.none@standard | 100 | 19.5 | 3.0 | 10:40 | 10:47 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.flag_ball.tower@standard | 100 | 7.0 | 2.0 | 10:21 | 9:54 | 3.01 | 2.26 | 0.73 | 0.0 | 170 | 3.2 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| turtle.turret_turtle.mint@short | turtle.turret_turtle.none@short | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -3.3 | -2.9 |
| turtle.home_turtle.mint@short | turtle.home_turtle.none@short | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -5.1 | -1.0 |
| turtle.mint_turtle.mint@short | turtle.mint_turtle.none@short | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -0.6 | +0.5 |
| turtle.mint_steady_turtle.mint@short | turtle.mint_steady_turtle.none@short | 100 | 0.0 pts [0.0, 0.0] | 1.0 pts [-3.4, 5.4] | 1.0 pts [-3.4, 5.4] | +1.4 | +1.9 |
| turtle.flag_ball.tower@short | turtle.flag_ball.none@short | 100 | 1.0 pts [-2.4, 4.4] | -16.0 pts [-25.9, -6.1] | -16.0 pts [-25.9, -6.1] | -27.8 | -41.5 |
| turtle.turret_turtle.mint@standard | turtle.turret_turtle.none@standard | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | +3.1 | +6.8 |
| turtle.home_turtle.mint@standard | turtle.home_turtle.none@standard | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -10.2 | -3.7 |
| turtle.mint_turtle.mint@standard | turtle.mint_turtle.none@standard | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | +6.3 | +12.6 |
| turtle.mint_steady_turtle.mint@standard | turtle.mint_steady_turtle.none@standard | 100 | 1.0 pts [-1.0, 3.0] | 4.0 pts [-3.8, 11.8] | 4.0 pts [-3.8, 11.8] | +1.0 | +3.0 |
| turtle.flag_ball.tower@standard | turtle.flag_ball.none@standard | 100 | -1.0 pts [-5.4, 3.4] | -12.5 pts [-21.0, -4.0] | -12.0 pts [-20.5, -3.5] | -53.4 | -19.0 |

## The Mint

Per subject side and match (mirrors: per side). A Mint pays back once its payouts reach its cost; a Mint closes empty after its last payout.

| Row | n | Placed | Gold paid out | Paid back | Closed empty | Destroyed | Bounty given |
| --- | --- | --- | --- | --- | --- | --- | --- |
| turtle.turret_turtle.mint@short | 100 | 3.90 | 568 | 2.04 | 1.44 | 2.44 | 183 |
| turtle.home_turtle.mint@short | 100 | 4.02 | 632 | 2.33 | 1.73 | 2.23 | 167 |
| turtle.mint_turtle.none@short | 100 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| turtle.mint_turtle.mint@short | 100 | 3.91 | 655 | 2.48 | 1.91 | 1.88 | 141 |
| turtle.mint_steady_turtle.none@short | 100 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| turtle.mint_steady_turtle.mint@short | 100 | 3.90 | 637 | 2.38 | 1.74 | 2.11 | 158 |
| turtle.turret_turtle.mint@standard | 100 | 5.88 | 837 | 2.99 | 2.03 | 3.70 | 278 |
| turtle.home_turtle.mint@standard | 100 | 5.92 | 903 | 3.29 | 2.35 | 3.45 | 259 |
| turtle.mint_turtle.none@standard | 100 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| turtle.mint_turtle.mint@standard | 100 | 5.70 | 996 | 3.70 | 2.85 | 2.43 | 182 |
| turtle.mint_steady_turtle.none@standard | 100 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| turtle.mint_steady_turtle.mint@standard | 100 | 5.31 | 846 | 3.15 | 2.23 | 2.92 | 219 |

Who it helps: Mints per side and match placed while ahead (base 5+ points healthier, or level with the larger army by cost) or level/behind, the share of each that paid back, and the Mint gold of the winner and the loser in decisive matches.

| Row | Ahead | Paid back (ahead) | Level/behind | Paid back (behind) | Mint gold, winner | Mint gold, loser |
| --- | --- | --- | --- | --- | --- | --- |
| turtle.turret_turtle.mint@short | 0.13 | 62% | 3.77 | 52% | 0 | 568 |
| turtle.home_turtle.mint@short | 0.31 | 81% | 3.71 | 56% | 0 | 632 |
| turtle.mint_turtle.none@short | 0.00 | - | 0.00 | - | 0 | 0 |
| turtle.mint_turtle.mint@short | 0.21 | 76% | 3.70 | 63% | 0 | 655 |
| turtle.mint_steady_turtle.none@short | 0.00 | - | 0.00 | - | 0 | 0 |
| turtle.mint_steady_turtle.mint@short | 0.21 | 86% | 3.69 | 60% | 20 | 618 |
| turtle.turret_turtle.mint@standard | 0.26 | 77% | 5.62 | 50% | 0 | 837 |
| turtle.home_turtle.mint@standard | 0.48 | 88% | 5.44 | 53% | 0 | 903 |
| turtle.mint_turtle.none@standard | 0.00 | - | 0.00 | - | 0 | 0 |
| turtle.mint_turtle.mint@standard | 0.35 | 89% | 5.35 | 63% | 0 | 996 |
| turtle.mint_steady_turtle.none@standard | 0.00 | - | 0.00 | - | 0 | 0 |
| turtle.mint_steady_turtle.mint@standard | 0.33 | 97% | 4.98 | 57% | 107 | 740 |
