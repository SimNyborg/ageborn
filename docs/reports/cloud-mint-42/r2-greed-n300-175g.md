# Fort gates (A16.14.9), with the Mint

Generated 2026-12-25T06:51:53.512Z in 341.4 s by `tools/forts`.

**Checks:** 4 pass, 1 fail, 0 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| groups | ["greed"] |
| kinds | ["mint"] |
| formats | ["short","standard"] |
| matches | 300 |
| matchesFull | 100 |
| cardMatches | 100 |
| tier | 7 |
| level | 7 |
| seed | 5001 |
| workers | 3 |
| onProgress | undefined |
| mint | true |
| contentHash | 6cc40e6b+c175 |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 3600 |  |
| PASS | mint_rush wins vs tier VII (short) | ≤ 45% | 9.0% (vs the same script without a Mint: 3.3 pts [-0.9, 7.6]) |  |
| PASS | mint_rush wins vs tier VII (standard) | ≤ 45% | 10.3% (vs the same script without a Mint: 3.3 pts [-1.3, 7.9]) |  |
| FAIL | rush vs mint_rush (short) | rush scores ≥ 50% (greed is punishable) | 45.7% (without the Mint 21.8%) |  |
| info | mint_rush vs turret_turtle (short) | reported, not gated | 100.0% for mint_rush (without the Mint 100.0%) | reported (design 5.5 rules sanity) |
| PASS | rush vs mint_rush (standard) | rush scores ≥ 50% (greed is punishable) | 70.0% (without the Mint 21.3%) |  |
| info | mint_rush vs turret_turtle (standard) | reported, not gated | 100.0% for mint_rush (without the Mint 100.0%) | reported (design 5.5 rules sanity) |
| info | Matches played | reported, not gated | 3600 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| greed.mint_rush.none@short | 300 | 5.7 | 1.0 | 6:51 | 6:37 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.mint_rush.mint@short | 300 | 9.0 | 0.7 | 6:58 | 6:44 | 2.97 | 1.51 | 0.15 | 0.0 | 132 | 0.0 |
| greed.sanity.rush.none@short | 300 | 21.8 | 1.3 | 6:58 | 6:59 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle.none@short | 300 | 100.0 | 0.0 | 7:54 | 7:48 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.rush@short | 300 | 45.7 | 0.0 | 6:51 | 6:25 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle@short | 300 | 100.0 | 0.0 | 7:49 | 7:44 | 4.00 | 0.00 | 0.89 | 0.0 | 0 | 0.0 |
| greed.mint_rush.none@standard | 300 | 7.0 | 1.0 | 10:12 | 9:07 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.mint_rush.mint@standard | 300 | 10.3 | 1.3 | 10:28 | 9:19 | 4.01 | 2.05 | 0.18 | 0.0 | 179 | 0.0 |
| greed.sanity.rush.none@standard | 300 | 21.3 | 0.0 | 9:33 | 8:37 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle.none@standard | 300 | 100.0 | 0.0 | 12:02 | 11:56 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.rush@standard | 300 | 70.0 | 0.0 | 4:52 | 6:22 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle@standard | 300 | 100.0 | 0.0 | 11:54 | 11:49 | 5.48 | 0.00 | 0.55 | 0.0 | 0 | 0.0 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| greed.mint_rush.mint@short | greed.mint_rush.none@short | 300 | -0.3 pts [-1.8, 1.1] | 3.3 pts [-0.9, 7.6] | 3.3 pts [-0.9, 7.6] | +6.3 | +7.2 |
| greed.sanity.rush@short | greed.sanity.rush.none@short | 300 | -1.3 pts [-2.6, -0.0] | 23.8 pts [16.6, 31.1] | 24.0 pts [16.8, 31.2] | -34.0 | -7.5 |
| greed.sanity.turret_turtle@short | greed.sanity.turret_turtle.none@short | 300 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -3.6 | -5.0 |
| greed.mint_rush.mint@standard | greed.mint_rush.none@standard | 300 | 0.3 pts [-1.4, 2.1] | 3.3 pts [-1.3, 7.9] | 3.3 pts [-1.3, 7.9] | +11.9 | +16.2 |
| greed.sanity.rush@standard | greed.sanity.rush.none@standard | 300 | 0.0 pts [0.0, 0.0] | 48.7 pts [41.6, 55.7] | 48.7 pts [41.6, 55.7] | -135.0 | -280.5 |
| greed.sanity.turret_turtle@standard | greed.sanity.turret_turtle.none@standard | 300 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -6.9 | -8.3 |

## The Mint

Per subject side and match (mirrors: per side). A Mint pays back once its payouts reach its cost; a Mint closes empty after its last payout.

| Row | n | Placed | Gold paid out | Paid back | Closed empty | Destroyed | Bounty given |
| --- | --- | --- | --- | --- | --- | --- | --- |
| greed.mint_rush.none@short | 300 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| greed.mint_rush.mint@short | 300 | 2.97 | 481 | 1.65 | 1.26 | 1.51 | 132 |
| greed.sanity.turret_turtle@short | 300 | 4.00 | 804 | 3.00 | 3.00 | 0.00 | 0 |
| greed.mint_rush.none@standard | 300 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| greed.mint_rush.mint@standard | 300 | 4.01 | 657 | 2.22 | 1.72 | 2.05 | 179 |
| greed.sanity.turret_turtle@standard | 300 | 5.48 | 1249 | 5.00 | 4.92 | 0.00 | 0 |

Who it helps: Mints per side and match placed while ahead (base 5+ points healthier, or level with the larger army by cost) or level/behind, the share of each that paid back, and the Mint gold of the winner and the loser in decisive matches.

| Row | Ahead | Paid back (ahead) | Level/behind | Paid back (behind) | Mint gold, winner | Mint gold, loser |
| --- | --- | --- | --- | --- | --- | --- |
| greed.mint_rush.none@short | 0.00 | - | 0.00 | - | 0 | 0 |
| greed.mint_rush.mint@short | 1.26 | 72% | 1.71 | 43% | 59 | 422 |
| greed.sanity.turret_turtle@short | 1.13 | 51% | 2.87 | 84% | 804 | 0 |
| greed.mint_rush.none@standard | 0.00 | - | 0.00 | - | 0 | 0 |
| greed.mint_rush.mint@standard | 1.35 | 75% | 2.66 | 45% | 96 | 561 |
| greed.sanity.turret_turtle@standard | 1.51 | 84% | 3.97 | 94% | 1249 | 0 |
