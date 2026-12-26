# Track R2F-GATES report: drop 1's War Path reads for fix round R2F

Worktree `S/wt-sig-gates`, branch `f2-gates`. Brief: `docs/signatures/PLAN.md` 10.9 (f2-lead 682abcab) and the
coordinator's job of 2026-12-25. Lock tag `GATES`.

## Status (newest first)

- 2026-12-26 ~00:25 UTC: the local reads. Tools in 52efaf9:
  - sigrows plays War Path levels 1-5, both decks (GATES' stand-in, `newPlayerPlan`; the starter deck,
    `starterLoadout`).
  - The player plays at the live game's bot level, the bot at the content's.
  - The `wpbot.<level><±n>` variant moves a level's bot level.
  - The flags `--wp-ids` and `--variant`.

  Reads: 200 seeds × 2 sides a row, drop 1 (d20a3fe7) against live, both decks. The reports are in
  `reports/r2f/{base,destrier,botminus}`.

## The table (win rate of the new player, drop 1 against live, points; 95% CI of the paired difference)

| Level | Deck | Live | Drop 1 as is | Drop − live | Bot level −1 | Drop − live | `revert.destrier_knight` |
|---|---|---|---|---|---|---|---|
| Bronze L3 (Moss, bot 2) | stand-in | 48.4 | 40.6 | −7.8 [−14.0, −1.5] | 52.6 | +4.2 [−2.1, +10.6] | |
| | starter | 51.4 | 37.2 | **−14.1** [−20.2, −8.0] | 54.2 | +2.9 [−3.7, +9.4] | |
| Bronze L5 (Ledger, bot 2) | stand-in | 86.5 | 70.9 | **−15.6** [−20.9, −10.3] | 83.0 | −3.5 [−8.3, +1.3] | |
| | starter | 82.4 | 70.5 | **−11.9** [−17.9, −5.9] | 81.6 | −0.8 [−6.0, +4.5] | |
| Medieval L1 (Kettle, bot 3) | stand-in | 45.4 | 43.0 | −2.4 [−7.9, +3.2] | 64.9 | **+19.5** [+13.9, +25.1] | +0.4 [−5.1, +5.9] |
| | starter | 52.8 | 45.5 | −7.2 [−13.2, −1.3] | 70.8 | **+18.0** [+11.9, +24.1] | −0.6 [−6.9, +5.6] |
| Medieval L2 (Ledger, bot 3) | stand-in | 88.9 | 76.4 | **−12.5** [−17.7, −7.3] | 93.2 | +4.4 [+0.5, +8.3] | |
| | starter | 84.8 | 78.6 | −6.1 [−11.6, −0.6] | 87.1 | +2.4 [−2.4, +7.2] | |

The stand-in's "as is" rows match REVIEW D1R2-PLAY's to the decimal (same seeds). The starter deck's differ from its
100-seed reads (−17.2, −10.5, −10.5, −7.2) within their CIs.

**By PLAN 10.9's rule** (a level ships at bot level −1 when both decks land within ±10 of live):
- **Bronze L3:** bot level 2 → 1. +4.2 and +2.9.
- **Bronze L5:** bot level 2 → 1. −3.5 and −0.8.
- **Medieval L2:** bot level 3 → 2. +4.4 and +2.4.
- **Medieval L1 keeps bot level 3.** At −1 it ends 18-20 points easier on both decks. As is, both decks are within
  ±10 (−2.4 and −7.2), so the smaller worst gap is today's setting. `revert.destrier_knight` closes it on both decks
  (+0.4, −0.6), so the Destrier Knight is the card behind it. A card change is out of R2F's scope (it moves G1).
