# Fort gates (A16.14.9), with the Mint

Generated 2026-12-25T06:45:53.058Z in 359.0 s by `tools/forts`.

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
| contentHash | 6cc40e6b |

## Checks

|  | Check | Target | Value | Note |
| --- | --- | --- | --- | --- |
| PASS | Matches that crashed | 0 | 0 of 3600 |  |
| PASS | mint_rush wins vs tier VII (short) | ≤ 45% | 7.7% (vs the same script without a Mint: 2.0 pts [-2.0, 6.0]) |  |
| PASS | mint_rush wins vs tier VII (standard) | ≤ 45% | 11.7% (vs the same script without a Mint: 4.7 pts [0.1, 9.3]) |  |
| PASS | rush vs mint_rush (short) | rush scores ≥ 50% (greed is punishable) | 55.7% (without the Mint 21.8%) |  |
| info | mint_rush vs turret_turtle (short) | reported, not gated | 100.0% for mint_rush (without the Mint 100.0%) | reported (design 5.5 rules sanity) |
| FAIL | rush vs mint_rush (standard) | rush scores ≥ 50% (greed is punishable) | 45.0% (without the Mint 21.3%) |  |
| info | mint_rush vs turret_turtle (standard) | reported, not gated | 100.0% for mint_rush (without the Mint 100.0%) | reported (design 5.5 rules sanity) |
| info | Matches played | reported, not gated | 3600 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| greed.mint_rush.none@short | 300 | 5.7 | 1.0 | 6:51 | 6:37 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.mint_rush.mint@short | 300 | 7.7 | 1.7 | 6:55 | 6:43 | 3.08 | 1.53 | 0.20 | 0.0 | 115 | 0.0 |
| greed.sanity.rush.none@short | 300 | 21.8 | 1.3 | 6:58 | 6:59 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle.none@short | 300 | 100.0 | 0.0 | 7:54 | 7:48 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.rush@short | 300 | 55.7 | 0.0 | 6:39 | 6:28 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle@short | 300 | 100.0 | 0.0 | 7:44 | 7:42 | 4.00 | 0.00 | 0.88 | 0.0 | 0 | 0.0 |
| greed.mint_rush.none@standard | 300 | 7.0 | 1.0 | 10:12 | 9:07 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.mint_rush.mint@standard | 300 | 11.7 | 0.3 | 10:28 | 9:22 | 4.13 | 2.01 | 0.19 | 0.0 | 151 | 0.0 |
| greed.sanity.rush.none@standard | 300 | 21.3 | 0.0 | 9:33 | 8:37 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle.none@standard | 300 | 100.0 | 0.0 | 12:02 | 11:56 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.rush@standard | 300 | 45.0 | 0.0 | 7:47 | 7:52 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| greed.sanity.turret_turtle@standard | 300 | 100.0 | 0.0 | 11:54 | 11:50 | 5.83 | 0.00 | 0.85 | 0.0 | 0 | 0.0 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| greed.mint_rush.mint@short | greed.mint_rush.none@short | 300 | 0.7 pts [-1.2, 2.5] | 2.0 pts [-2.0, 6.0] | 2.0 pts [-2.0, 6.0] | +5.8 | +4.2 |
| greed.sanity.rush@short | greed.sanity.rush.none@short | 300 | -1.3 pts [-2.6, -0.0] | 33.8 pts [26.5, 41.2] | 34.0 pts [26.7, 41.3] | -30.4 | -19.3 |
| greed.sanity.turret_turtle@short | greed.sanity.turret_turtle.none@short | 300 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -5.9 | -10.5 |
| greed.mint_rush.mint@standard | greed.mint_rush.none@standard | 300 | -0.7 pts [-2.0, 0.6] | 4.7 pts [0.1, 9.3] | 4.7 pts [0.1, 9.3] | +14.6 | +15.9 |
| greed.sanity.rush@standard | greed.sanity.rush.none@standard | 300 | 0.0 pts [0.0, 0.0] | 23.7 pts [16.7, 30.7] | 23.7 pts [16.7, 30.7] | -45.7 | -105.7 |
| greed.sanity.turret_turtle@standard | greed.sanity.turret_turtle.none@standard | 300 | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | 0.0 pts [0.0, 0.0] | -5.7 | -8.0 |

## The Mint

Per subject side and match (mirrors: per side). A Mint pays back once its payouts reach its cost; a Mint closes empty after its last payout.

| Row | n | Placed | Gold paid out | Paid back | Closed empty | Destroyed | Bounty given |
| --- | --- | --- | --- | --- | --- | --- | --- |
| greed.mint_rush.none@short | 300 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| greed.mint_rush.mint@short | 300 | 3.08 | 494 | 1.81 | 1.30 | 1.53 | 115 |
| greed.sanity.turret_turtle@short | 300 | 4.00 | 817 | 3.00 | 3.00 | 0.00 | 0 |
| greed.mint_rush.none@standard | 300 | 0.00 | 0 | 0.00 | 0.00 | 0.00 | 0 |
| greed.mint_rush.mint@standard | 300 | 4.13 | 693 | 2.52 | 1.86 | 2.01 | 151 |
| greed.sanity.turret_turtle@standard | 300 | 5.83 | 1258 | 5.00 | 4.97 | 0.00 | 0 |

Who it helps: Mints per side and match placed while ahead (base 5+ points healthier, or level with the larger army by cost) or level/behind, the share of each that paid back, and the Mint gold of the winner and the loser in decisive matches.

| Row | Ahead | Paid back (ahead) | Level/behind | Paid back (behind) | Mint gold, winner | Mint gold, loser |
| --- | --- | --- | --- | --- | --- | --- |
| greed.mint_rush.none@short | 0.00 | - | 0.00 | - | 0 | 0 |
| greed.mint_rush.mint@short | 1.38 | 73% | 1.70 | 47% | 52 | 442 |
| greed.sanity.turret_turtle@short | 1.37 | 51% | 2.63 | 87% | 817 | 0 |
| greed.mint_rush.none@standard | 0.00 | - | 0.00 | - | 0 | 0 |
| greed.mint_rush.mint@standard | 1.47 | 78% | 2.66 | 52% | 112 | 582 |
| greed.sanity.turret_turtle@standard | 1.82 | 81% | 4.00 | 88% | 1258 | 0 |
