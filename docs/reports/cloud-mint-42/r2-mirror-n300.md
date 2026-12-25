# Fort gates (A16.14.9), with the Mint

Generated 2026-12-25T06:35:43.902Z in 197.7 s by `tools/forts`.

**Checks:** 14 pass, 0 fail, 0 skipped, 3 info.

## Parameters

| Parameter | Value |
| --- | --- |
| groups | ["mirror"] |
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
| PASS | Matches that crashed | 0 | 0 of 1200 |  |
| PASS | Fort-AI mirror mint Bell Δ (short) | ≤ +2 points | 0.0 pts [-2.3, 2.3] |  |
| PASS | Fort-AI mirror mint Bell Δ upper bound (short) | 95% upper bound ≤ +5 | +2.3 |  |
| PASS | Fort-AI mirror mint mean length Δ (short) | ≤ +30 s (mean; shorter is fine) | -6.5 s (median -8.6 s) |  |
| PASS | Fort-AI mirror mint Bell Δ (standard) | ≤ +2 points | 0.0 pts [-3.6, 3.6] |  |
| PASS | Fort-AI mirror mint Bell Δ upper bound (standard) | 95% upper bound ≤ +5 | +3.6 |  |
| PASS | Fort-AI mirror mint mean length Δ (standard) | ≤ +30 s (mean; shorter is fine) | -11.7 s (median -10.4 s) |  |
| PASS | Mint mirror: the winner's evolve lead at the 2nd (last) evolve (short) | median ≤ 30 s | 2.5 s (n 300; no-fort mirror 3.8 s) |  |
| PASS | Mint mirror: evolve lead over the no-fort mirror (short) | ≤ +5 s | -1.3 s |  |
| PASS | Mint mirror: Mint gold as a share of gold earned (short) | 2-8% | 3.7% |  |
| info | Mint mirror: comeback share (short) | reported, not gated | 25.5% of 149 (no-fort mirror 21.5% of 177) | reported at P0; gated at P4 (≥ the no-fort mirror − 3, n = 1,000) |
| PASS | Mint mirror: the winner's evolve lead at the 3rd evolve (standard) | median ≤ 30 s | 5.1 s (n 300; no-fort mirror 3.4 s) |  |
| PASS | Mint mirror: evolve lead over the no-fort mirror (standard) | ≤ +5 s | +1.7 s |  |
| PASS | Mint mirror: Mint gold as a share of gold earned (standard) | 2-8% | 4.0% |  |
| PASS | Mint mirror: Mints per side per Standard War (median) | 1-4 | 1.0 |  |
| info | Mint mirror: comeback share (standard) | reported, not gated | 22.7% of 154 (no-fort mirror 25.9% of 158) | reported at P0; gated at P4 (≥ the no-fort mirror − 3, n = 1,000) |
| info | Matches played | reported, not gated | 1200 |  |

## Notes

- Paired seeds: each row is compared with its base row on the same seeds and seat orders (A16.14.9).
- The turret_turtle Bell row is the absolute gate as written (≤ 15%); the paired Δ is shown beside it.

## Rows

| Row | n | Score % | Bell % | Median | Mean | Placed | Destroyed | Decayed | Levies | Bounty given | Fort kill % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mirror.none@short | 300 | 52.0 | 2.0 | 7:31 | 7:26 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| mirror.mint@short | 300 | 49.3 | 2.0 | 7:23 | 7:20 | 1.01 | 0.09 | 0.08 | 0.0 | 7 | 0.0 |
| mirror.none@standard | 300 | 54.3 | 5.3 | 11:02 | 10:31 | 0.00 | 0.00 | 0.00 | 0.0 | 0 | 0.0 |
| mirror.mint@standard | 300 | 49.3 | 5.3 | 10:52 | 10:19 | 1.55 | 0.13 | 0.04 | 0.0 | 9 | 0.0 |

## Paired deltas

| Row | Base | n | Bell Δ | Score Δ | Win Δ | Mean length Δ (s) | Median Δ (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| mirror.mint@short | mirror.none@short | 300 | 0.0 pts [-2.3, 2.3] | -2.7 pts [-10.3, 5.0] | 0.0 pts [0.0, 0.0] | -6.5 | -8.6 |
| mirror.mint@standard | mirror.none@standard | 300 | 0.0 pts [-3.6, 3.6] | -5.0 pts [-12.6, 2.6] | 0.0 pts [0.0, 0.0] | -11.7 | -10.4 |

## The Mint

Per subject side and match (mirrors: per side). A Mint pays back once its payouts reach its cost; a Mint closes empty after its last payout.

| Row | n | Placed | Gold paid out | Paid back | Closed empty | Destroyed | Bounty given |
| --- | --- | --- | --- | --- | --- | --- | --- |
| mirror.mint@short | 300 | 1.01 | 235 | 0.98 | 0.76 | 0.09 | 7 |
| mirror.mint@standard | 300 | 1.55 | 360 | 1.45 | 1.27 | 0.13 | 9 |

Who it helps: Mints per side and match placed while ahead (base 5+ points healthier, or level with the larger army by cost) or level/behind, the share of each that paid back, and the Mint gold of the winner and the loser in decisive matches.

| Row | Ahead | Paid back (ahead) | Level/behind | Paid back (behind) | Mint gold, winner | Mint gold, loser |
| --- | --- | --- | --- | --- | --- | --- |
| mirror.mint@short | 0.46 | 97% | 0.55 | 97% | 301 | 169 |
| mirror.mint@standard | 0.96 | 92% | 0.59 | 97% | 475 | 246 |

## Snowball and income

The winner's lead at the 3rd evolve (Short War: the 2nd, its last; median, decisive matches), Mint gold as a share of the gold earned (passive, bounties and payouts), Fort cards placed per side (median), and the comeback share: of decisive matches with different base HP at the start of Overdrive, the share won by the side that was lower then.

| Row | n | Evolve lead (s) | Mint gold share | Placed per side (median) | Comeback share |
| --- | --- | --- | --- | --- | --- |
| mirror.none@short | 300 | 3.8 (n 300) | 0.0% | 0.0 | 21.5% of 177 |
| mirror.mint@short | 300 | 2.5 (n 300) | 3.7% | 1.0 | 25.5% of 149 |
| mirror.none@standard | 300 | 3.4 (n 300) | 0.0% | 0.0 | 25.9% of 158 |
| mirror.mint@standard | 300 | 5.1 (n 300) | 4.0% | 1.0 | 22.7% of 154 |
