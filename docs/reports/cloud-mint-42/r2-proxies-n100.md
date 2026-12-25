# Fort gates (A16.14.9), with the Mint

Generated 2026-12-25T06:39:03.293Z in 358.0 s by `tools/forts`.

**Checks:** 22 pass, 1 fail, 0 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| groups | ["greed","turtle"] |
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
| PASS | turret_turtle + mint at the Bell (short) | ≤ 15% of matches | 0.0% (paired Δ 0.0 pts [0.0, 0.0]) |  |
| PASS | turret_turtle + mint wins vs turret_turtle (short) | ≤ +5 points (paired) | 0.0 pts [0.0, 0.0] |  |
| PASS | home_turtle + mint score (short) | ≤ 45% (turtle band ceiling) | 0.0% |  |
| PASS | home_turtle + mint at the Bell (short) | ≤ 50% | 0.0% |  |
| PASS | home_turtle + mint score vs home_turtle (short) | ≤ +5 points (paired) | 0.0 pts [0.0, 0.0] |  |
| PASS | mint_turtle Bell Δ (short) | ≤ +2 points (paired, vs mint_turtle without forts) | 0.0 pts [0.0, 0.0] |  |
| PASS | mint_turtle Bell Δ upper bound (short) | 95% upper bound ≤ +5 | +0.0 |  |
| PASS | mint_turtle wins vs tier VII (short) | ≤ 45% | 0.0% (paired Δ 0.0 pts [0.0, 0.0]) |  |
| PASS | flag_ball + towers score vs flag_ball (short) | ≤ +5 points (paired) | -16.0 pts [-25.9, -6.1] |  |
| PASS | mint_rush wins vs tier VII (short) | ≤ 45% | 5.0% (vs the same script without a Mint: 2.0 pts [-3.6, 7.6]) |  |
| PASS | turret_turtle + mint at the Bell (standard) | ≤ 15% of matches | 0.0% (paired Δ 0.0 pts [0.0, 0.0]) |  |
| PASS | turret_turtle + mint wins vs turret_turtle (standard) | ≤ +5 points (paired) | 0.0 pts [0.0, 0.0] |  |
| PASS | home_turtle + mint score (standard) | ≤ 45% (turtle band ceiling) | 0.0% |  |
| PASS | home_turtle + mint at the Bell (standard) | ≤ 50% | 0.0% |  |
| PASS | home_turtle + mint score vs home_turtle (standard) | ≤ +5 points (paired) | 0.0 pts [0.0, 0.0] |  |
| PASS | mint_turtle Bell Δ (standard) | ≤ +2 points (paired, vs mint_turtle without forts) | 0.0 pts [0.0, 0.0] |  |
| PASS | mint_turtle Bell Δ upper bound (standard) | 95% upper bound ≤ +5 | +0.0 |  |
| PASS | mint_turtle wins vs tier VII (standard) | ≤ 45% | 0.0% (paired Δ 0.0 pts [0.0, 0.0]) |  |
| PASS | flag_ball + towers score vs flag_ball (standard) | ≤ +5 points (paired) | -12.5 pts [-21.0, -4.0] |  |
| PASS | mint_rush wins vs tier VII (standard) | ≤ 45% | 13.0% (vs the same script without a Mint: 10.0 pts [2.4, 17.6]) |  |
| PASS | rush vs mint_rush (short) | rush scores ≥ 50% (greed is punishable) | 54.0% (without the Mint 16.0%) |  |
| info | mint_rush vs turret_turtle (short) | reported, not gated | 100.0% for mint_rush (without the Mint 100.0%) | reported (design 5.5 rules sanity) |
| FAIL | rush vs mint_rush (standard) | rush scores ≥ 50% (greed is punishable) | 45.0% (without the Mint 25.0%) |  |
| info | mint_rush vs turret_turtle (standard) | reported, not gated | 100.0% for mint_rush (without the Mint 100.0%) | reported (design 5.5 rules sanity) |
| info | Matches played | reported, not gated | 2800 |  |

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
| turtle.flag_ball.none@short | 100 | 23.0 | 1.0 | 7:45 | 7:36 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.flag_ball.tower@short | 100 | 7.0 | 2.0 | 7:04 | 7:08 | 2.82 | 2.19 | 0.66 | 0.0 | 164 | 4.3 |
| greed.mint_rush.none@short | 100 | 3.0 | 0.0 | 6:52 | 6:34 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.mint_rush.mint@short | 100 | 5.0 | 2.0 | 6:51 | 6:41 | 3.04 | 1.55 | 0.18 | 0.0 | 116 | 0.0 |
| greed.sanity.rush.none@short | 100 | 16.0 | 0.0 | 6:59 | 6:57 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle.none@short | 100 | 100.0 | 0.0 | 7:54 | 7:47 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.rush@short | 100 | 54.0 | 0.0 | 6:43 | 6:32 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle@short | 100 | 100.0 | 0.0 | 7:45 | 7:41 | 4.00 | 0.00 | 0.89 | 0.0 | 0 | 0.0 |
| turtle.turret_turtle.none@standard | 100 | 0.0 | 0.0 | 10:37 | 10:41 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.turret_turtle.mint@standard | 100 | 0.0 | 0.0 | 10:44 | 10:44 | 5.88 | 3.70 | 0.14 | 0.0 | 278 | 0.0 |
| turtle.home_turtle.none@standard | 100 | 0.0 | 0.0 | 10:51 | 10:51 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.home_turtle.mint@standard | 100 | 0.0 | 0.0 | 10:47 | 10:41 | 5.92 | 3.45 | 0.13 | 0.0 | 259 | 0.0 |
| turtle.mint_turtle.none@standard | 100 | 0.0 | 0.0 | 11:00 | 11:00 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.mint_turtle.mint@standard | 100 | 0.0 | 0.0 | 11:13 | 11:06 | 5.70 | 2.43 | 0.42 | 0.0 | 182 | 0.0 |
| turtle.flag_ball.none@standard | 100 | 19.5 | 3.0 | 10:40 | 10:47 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| turtle.flag_ball.tower@standard | 100 | 7.0 | 2.0 | 10:21 | 9:54 | 3.01 | 2.26 | 0.73 | 0.0 | 170 | 3.2 |
| greed.mint_rush.none@standard | 100 | 3.0 | 1.0 | 10:06 | 8:54 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.mint_rush.mint@standard | 100 | 13.0 | 0.0 | 10:26 | 9:19 | 4.05 | 2.03 | 0.18 | 0.0 | 152 | 0.0 |
| greed.sanity.rush.none@standard | 100 | 25.0 | 0.0 | 9:18 | 8:28 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle.none@standard | 100 | 100.0 | 0.0 | 12:04 | 11:55 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.rush@standard | 100 | 45.0 | 0.0 | 7:54 | 7:53 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle@standard | 100 | 100.0 | 0.0 | 11:53 | 11:49 | 5.82 | 0.00 | 0.87 | 0.0 | 0 | 0.0 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| turtle.turret_turtle.mint@short | turtle.turret_turtle.none@short | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -3.3 | -2.9 |
| turtle.home_turtle.mint@short | turtle.home_turtle.none@short | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -5.1 | -1.0 |
| turtle.mint_turtle.mint@short | turtle.mint_turtle.none@short | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -0.6 | +0.5 |
| turtle.flag_ball.tower@short | turtle.flag_ball.none@short | 100 | 1.0 pts [-2.4, 4.4] | -16.0 pts [-25.9, -6.1] | -16.0 pts [-25.9, -6.1] | -27.8 | -41.5 |
| greed.mint_rush.mint@short | greed.mint_rush.none@short | 100 | 2.0 pts [-0.8, 4.8] | 2.0 pts [-3.6, 7.6] | 2.0 pts [-3.6, 7.6] | +6.9 | -1.2 |
| greed.sanity.rush@short | greed.sanity.rush.none@short | 100 | 0.0 pts [0.0, 0.0] | 38.0 pts [25.0, 51.0] | 38.0 pts [25.0, 51.0] | -25.5 | -16.0 |
| greed.sanity.turret_turtle@short | greed.sanity.turret_turtle.none@short | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -5.4 | -9.0 |
| turtle.turret_turtle.mint@standard | turtle.turret_turtle.none@standard | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | +3.1 | +6.8 |
| turtle.home_turtle.mint@standard | turtle.home_turtle.none@standard | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -10.2 | -3.7 |
| turtle.mint_turtle.mint@standard | turtle.mint_turtle.none@standard | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | +6.3 | +12.6 |
| turtle.flag_ball.tower@standard | turtle.flag_ball.none@standard | 100 | -1.0 pts [-5.4, 3.4] | -12.5 pts [-21.0, -4.0] | -12.0 pts [-20.5, -3.5] | -53.4 | -19.0 |
| greed.mint_rush.mint@standard | greed.mint_rush.none@standard | 100 | -1.0 pts [-3.0, 1.0] | 10.0 pts [2.4, 17.6] | 10.0 pts [2.4, 17.6] | +25.0 | +19.4 |
| greed.sanity.rush@standard | greed.sanity.rush.none@standard | 100 | 0.0 pts [0.0, 0.0] | 20.0 pts [7.5, 32.5] | 20.0 pts [7.5, 32.5] | -35.4 | -83.5 |
| greed.sanity.turret_turtle@standard | greed.sanity.turret_turtle.none@standard | 100 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -6.7 | -11.3 |

## The Mint

Per subject side and match (mirrors: per side). A Mint pays back once its payouts reach its cost; a Mint closes empty after its last payout.

| Row | n | Placed | Gold paid out | Paid back | Closed empty | Destroyed | Bounty given |
| --- | --- | --- | --- | --- | --- | --- | --- |
| turtle.turret_turtle.mint@short | 100 | 3.90 | 568 | 2.04 | 1.44 | 2.44 | 183 |
| turtle.home_turtle.mint@short | 100 | 4.02 | 632 | 2.33 | 1.73 | 2.23 | 167 |
| turtle.mint_turtle.none@short | 100 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| turtle.mint_turtle.mint@short | 100 | 3.91 | 655 | 2.48 | 1.91 | 1.88 | 141 |
| greed.mint_rush.none@short | 100 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| greed.mint_rush.mint@short | 100 | 3.04 | 475 | 1.71 | 1.26 | 1.55 | 116 |
| greed.sanity.turret_turtle@short | 100 | 4.00 | 815 | 3.00 | 3.00 | 0.00 | 0 |
| turtle.turret_turtle.mint@standard | 100 | 5.88 | 837 | 2.99 | 2.03 | 3.70 | 278 |
| turtle.home_turtle.mint@standard | 100 | 5.92 | 903 | 3.29 | 2.35 | 3.45 | 259 |
| turtle.mint_turtle.none@standard | 100 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| turtle.mint_turtle.mint@standard | 100 | 5.70 | 996 | 3.70 | 2.85 | 2.43 | 182 |
| greed.mint_rush.none@standard | 100 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| greed.mint_rush.mint@standard | 100 | 4.05 | 664 | 2.42 | 1.76 | 2.03 | 152 |
| greed.sanity.turret_turtle@standard | 100 | 5.82 | 1256 | 5.00 | 4.95 | 0.00 | 0 |

Who it helps: Mints per side and match placed while ahead (base 5+ points healthier, or level with the larger army by cost) or level/behind, the share of each that paid back, and the Mint gold of the winner and the loser in decisive matches.

| Row | Ahead | Paid back (ahead) | Level/behind | Paid back (behind) | Mint gold, winner | Mint gold, loser |
| --- | --- | --- | --- | --- | --- | --- |
| turtle.turret_turtle.mint@short | 0.13 | 62% | 3.77 | 52% | 0 | 568 |
| turtle.home_turtle.mint@short | 0.31 | 81% | 3.71 | 56% | 0 | 632 |
| turtle.mint_turtle.none@short | 0.00 | - | 0.00 | - | 0 | 0 |
| turtle.mint_turtle.mint@short | 0.21 | 76% | 3.70 | 63% | 0 | 655 |
| greed.mint_rush.none@short | 0.00 | - | 0.00 | - | 0 | 0 |
| greed.mint_rush.mint@short | 1.39 | 71% | 1.65 | 44% | 34 | 441 |
| greed.sanity.turret_turtle@short | 1.37 | 50% | 2.63 | 88% | 815 | 0 |
| turtle.turret_turtle.mint@standard | 0.26 | 77% | 5.62 | 50% | 0 | 837 |
| turtle.home_turtle.mint@standard | 0.48 | 88% | 5.44 | 53% | 0 | 903 |
| turtle.mint_turtle.none@standard | 0.00 | - | 0.00 | - | 0 | 0 |
| turtle.mint_turtle.mint@standard | 0.35 | 89% | 5.35 | 63% | 0 | 996 |
| greed.mint_rush.none@standard | 0.00 | - | 0.00 | - | 0 | 0 |
| greed.mint_rush.mint@standard | 1.52 | 76% | 2.53 | 50% | 120 | 545 |
| greed.sanity.turret_turtle@standard | 1.72 | 85% | 4.10 | 86% | 1256 | 0 |
