# Track R2F-GATES report: drop 1's War Path reads for fix round R2F

Worktree `S/wt-sig-gates`, branch `f2-gates`. Brief: `docs/signatures/PLAN.md` 10.9 (f2-lead 682abcab) and the
coordinator's job of 2026-12-25. Lock tag `GATES`.

## Status (newest first)

- 2026-12-26 ~01:00 UTC: **the final War Path table** (below).
  - The tree: f2-lead 429c3acf merged with f2-gates (bfc01ac). It holds r2f-content's `warPathLevels` field and the lead's
    bot levels: Bronze L3 and L5 at 1, Medieval L2 at 2, Medieval L1 kept at 3.
  - The content's own bot levels, no variant; the player at the level's live bot level.
  - Stone, Bronze and Medieval L1-L5, both decks, drop 1 (d20a3fe7) against live, 200 seeds × 2 sides a row: 24,000
    matches, none crashed.
  - 14 of 15 levels pass (within ±10 of live on both decks). Stone L4 (Kettle) does not: it is 11.4 and 12.9 points
    easier (PLAY S3-4, the wolves' F1e change; reported).
- 2026-12-26 ~00:25 UTC: the local reads. Tools in 52efaf9:
  - sigrows plays War Path levels 1-5, both decks (GATES' stand-in, `newPlayerPlan`; the starter deck,
    `starterLoadout`).
  - The player plays at the live game's bot level, the bot at the content's.
  - The `wpbot.<level><±n>` variant moves a level's bot level.
  - The flags `--wp-ids` and `--variant`.

  Reads: 200 seeds × 2 sides a row, drop 1 (d20a3fe7) against live, both decks. The reports are in
  `reports/r2f/{base,destrier,botminus}`.

## The final War Path table (2026-12-26, f2-lead 429c3acf merged with f2-gates bfc01ac; R2's exit row, R4's War Path check)

The new player's win rate, drop 1 (d20a3fe7) against live, 200 seeds × 2 sides a row (400 matches a deck and content),
95% CI of the paired difference. The bot plays at the content's bot level and the player at the level's live one. Level
modifiers and boss bases are not applied (as in every War Path row). Stone L2 and L3 read alike: the same General,
tier, window and plans, so the rows play the same matches. Report: `reports/r2f/final/sigrows.md`.

| Level | General (tier) | Bot level (player) | Stand-in: live → drop | Drop − live | Starter: live → drop | Drop − live | Within ±10 on both |
|---|---|---|---|---|---|---|---|
| stone L1 | Grogg (0) | 1 (1) | 100.0 → 100.0 | +0.0 [+0.0, +0.0] | 100.0 → 100.0 | +0.0 [+0.0, +0.0] | yes |
| stone L2 | Pip (0) | 1 (1) | 96.9 → 96.2 | -0.6 [-3.2, +1.9] | 98.1 → 97.9 | -0.2 [-2.1, +1.6] | yes |
| stone L3 | Pip (0) | 1 (1) | 96.9 → 96.2 | -0.6 [-3.2, +1.9] | 98.1 → 97.9 | -0.2 [-2.1, +1.6] | yes |
| stone L4 | Kettle (0) | 1 (1) | 46.6 → 58.0 | +11.4 [+5.6, +17.2] | 53.0 → 65.9 | +12.9 [+6.8, +19.0] | **no: easier** |
| stone L5 | Kettle (1) | 1 (1) | 18.4 → 23.6 | +5.2 [-0.0, +10.5] | 22.5 → 28.2 | +5.8 [-0.1, +11.6] | yes |
| bronze L1 | Pip (0) | 2 (2) | 98.2 → 96.9 | -1.4 [-3.5, +0.8] | 97.5 → 96.9 | -0.6 [-3.0, +1.8] | yes |
| bronze L2 | Kettle (1) | 2 (2) | 64.0 → 66.5 | +2.5 [-3.4, +8.4] | 73.5 → 75.5 | +2.0 [-3.8, +7.8] | yes |
| bronze L3 | Moss (1) | 1 (2) ← R2F | 48.4 → 52.6 | +4.2 [-2.1, +10.6] | 51.4 → 54.2 | +2.9 [-3.7, +9.4] | yes |
| bronze L4 | Pip (1) | 2 (2) | 92.8 → 95.9 | +3.1 [-0.1, +6.3] | 95.5 → 94.5 | -1.0 [-4.2, +2.2] | yes |
| bronze L5 | Ledger (2) | 1 (2) ← R2F | 86.5 → 83.0 | -3.5 [-8.3, +1.3] | 82.4 → 81.6 | -0.8 [-6.0, +4.5] | yes |
| medieval L1 | Kettle (1) | 3 (3) | 45.4 → 43.0 | -2.4 [-7.9, +3.2] | 52.8 → 45.5 | -7.2 [-13.2, -1.3] | yes |
| medieval L2 | Ledger (2) | 2 (3) ← R2F | 88.9 → 93.2 | +4.4 [+0.5, +8.3] | 84.8 → 87.1 | +2.4 [-2.4, +7.2] | yes |
| medieval L3 | Moss (2) | 3 (3) | 46.0 → 43.9 | -2.1 [-9.2, +4.9] | 45.8 → 43.8 | -2.0 [-8.9, +4.9] | yes |
| medieval L4 | Kettle (2) | 3 (3) | 94.2 → 94.0 | -0.2 [-3.6, +3.1] | 96.5 → 95.1 | -1.4 [-4.3, +1.5] | yes |
| medieval L5 | Boomsworth (3) | 3 (3) | 31.5 → 37.8 | +6.2 [-0.4, +12.9] | 31.8 → 35.5 | +3.8 [-2.4, +9.9] | yes |

**14 of 15 levels pass.** Stone L4 (Kettle) is easier by more than 10 on both decks: reported (PLAY S3-4, the Hunting
Wolves' F1e change). The R2F bot levels land as the reads said: Bronze L3 +4.2 / +2.9, Bronze L5 −3.5 / −0.8, Medieval
L2 +4.4 / +2.4. Medieval L1, kept at 3, reads −2.4 / −7.2. Its cause, the Destrier Knight (`revert.destrier_knight`
closes it), goes on the post-switch list (PLAN 10.9).

## The reads behind the bot levels (win rate of the new player, drop 1 against live, points; 95% CI of the paired difference)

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
