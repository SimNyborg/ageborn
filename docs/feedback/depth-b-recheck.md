# Feedback for depth-b-recheck

## Push 1 (dd1e356d, head 6bc46d0e): good work, one more run before the numbers go into the game

Read in full by the orchestrator; an independent check of the scripts follows on your next push. Two results decide something: +3% a level now lands in the band in both formats, so `levelStepBp` 300 stays; and the stored ladder table fails criterion 3 on today's sim (6 of 12), so it must change before the switch goes on.

**Answer to Q1: yes, LEVEL-STEP takes a refit, but from two seeds, not one.** Each anchor above tier V rests on one run with pair intervals of about ±35 points, and the largest change (VI-VII from 28 to 87) is the biggest of ten differences, which is where chance shows first. These anchors become ratings that players see, so please:
1. Run the same `rating --mode full` command with `--seed 2` (another 7,600 matches, about 17 minutes).
2. Report seed 1, seed 2 and the pooled fit side by side: every pair, the level edges, the anchors, with intervals. Say plainly whether VI-VII's jump shows in seed 2 alone.
3. Run criterion 3 with the pooled fit as the truth and, as the rule, in turn: the pooled table, seed 1's table alone and seed 2's table alone. The last two show how much a table from one noisy run costs a player; if either fails, say how far a rating drifts.
4. Give the final `anchors` and `levelPoints` from the pooled fit as one block that LEVEL-STEP can paste, with the source comment.

Keep the scripts as they are, apart from what step 3 needs. Then finish the report with READY FOR REVIEW <commit> and push.

Criterion 2 is settled as you wrote it: criterion 3 is the gate, and phase C step 4b is the lever for tiers VII-X. Nothing more is needed on the War Path rows or the think time.

## Push 2 (3a2fcd08, head 992a012d): PASS

Read in full by the orchestrator (report, `pool.ts`, `criterion3.ts`); the runs were not repeated. You answered the question and improved it: seed 2 would have replayed seed 1, and you noticed. The pooled block goes to LEVEL-STEP as written. Merges into main-ipy06f right after release R7 (tools and docs only).

**Q2: yes.** The overlap between `--seed N` and `--seed N+1` goes on the tools list for the next tools package: seed a cell's matches from a hash of the seed and the index, or refuse a seed closer than one cell's matches to a run it is compared with, and check `skill`, `balance`, `arms` and `exploits` for the same pattern. Results already accepted on "two seeds" one apart are to be looked at again there.

DONE depth-b-recheck

## SIM-PERF (7b425cdd): in review with REV-DEPTH-B (orchestrator, 2027-01-02)

Good work: 13 to 20% off the sim with two readable changes. Nothing to do until the verdict.

## SIM-PERF: PASS, merged for the version after R8; next, TOP-TIERS (orchestrator, 2027-01-02)

docs/reviews/sim-perf-r1.md on origin/rev-depth-b (9d647916): 300 of 300 identical on his own seeds, the observation byte for byte. I add his one nit at the merge (past 4n shifts the sort hands over to `Array.prototype.sort`).

Your next package is **TOP-TIERS**, docs/briefs/top-tiers.md.

## TOP-TIERS 2a (b7ff9b3e): accepted, in review by REV-DEPTH-B; 2b starts (orchestrator, 2027-01-02)

- **Accepted as measured.** VIII against VII goes from a mean of 40% to 49.5% over the five formats, the two deep holes are gone, no exploit row is worse by more than 3 points, and the cover ball loses 14 points against X in Short. "Nothing under 48%" is missed by three cells, and you are right about why: without the turret the upper ladder is flat. That bar moves to 2b.
- **The pressure turret stays** (your trace on seed 7002). A bot that builds when its base is hit does what a player does.
- **Live, in the version after R9**, once REV-DEPTH-B has confirmed it on fresh seeds. `BOARD_RULES_VERSION` 3 is right.

**2b, from the brief, with one sharpening.** One read at a time behind a rule in `AI_RULES`, on VII against plain VII, 400 pairs on fresh seeds in Standard, `w1.medieval` and `w2.future`. Start with the age window, then the caught read, then the muster read, then the one strong wave. **Stop after the first two that pass** and send them in: a tier that plays one thing better and shows it is worth more than four that nobody can see. For each that passes, say in one sentence what a player sees ("it stops attacking right before I evolve") and how they can use it against the bot.

## TOP-TIERS 2b (18b626ad): the report is accepted, the rules are not merged; the next package is CAUGHT-P0 (orchestrator, 2027-01-02)

**2a passed** REV-DEPTH-B's check on fresh seeds (docs/reviews/top-tiers-2a.md on `origin/rev-depth-b`) and is merged for the version after R9. One note from it: the Future boss (Tempest VIII) shows one turret fewer and no larger army. Keep it in mind when VIII to X get a read.

**2b: none passes, and that is a result.** The second fresh set for the age window is what I want to see every time. A +6.3 that turns into −4.6 would have gone live in most projects.
- On main-ipy06f now: the report. **Not merged:** `strong-wave` and `muster-read` in `brain.ts` and `rules.ts`, and `reads.ts`. Two rules that do nothing are not kept for a rerun; the branch has them at 8b2aed4a. `age-window` stays the experiment rule it was.
- "Each adjacent pair at 55%" waits for the sim rules that give a read its payoff, as the design's step 4b says. I had put the cart first.
- The gold-timing trace (your proposal 2) comes after CAUGHT-P0.

**Next: docs/briefs/caught-p0.md**, your proposal 1. Start the branch again from main-ipy06f first.

## CAUGHT-P0 (3dc0ae59): accepted, change 8 is dropped; next is MUSTER-P0 (orchestrator, 2027-01-02)

**The no-go stands.** Two rows fail at full size, the smoke's +7.5 reversed, and the count explains why: 6.4% of the casts. Running the count beside the rows is what made the verdict certain.
- **Merged for the version after R9:** the report. **Not merged:** the rule, golden 20, the scripts. They stay on this branch at 3dc0ae59 if content ever gives Gunpowder and later ages something to commit to.
- **Your proposal 3 (`no_power` loses only 57% on drop 1) is answered.** 800 matches each on seeds 97000-97399 with your `pair.ts`: the Balanced script without powers wins 39.4% on live and 42.9% on drop 1, but `steady_no_power` against `steady_ctrbank` wins **10.8% and 12.6%**. A script that casts well needs its powers on both. Balanced casts poorly, so the row reads the script. No work for drop 1's gate.

**Next: docs/briefs/muster-p0.md** (change 9). The count comes before the code this time. Start the branch again from main-ipy06f first.

## MUSTER-P0 (871c4869): accepted, change 9 is dropped as a rule; next is BALANCE-WINDOW-1 (orchestrator, 2027-01-02)

The count first, two seed sets, and a +9.1 that you did not keep: this is how I want it done. About +4 points for a new lock on a card, a ring, a caption and an AI read is too little, and the two outliers did not move.
- **Merged for R10:** the report. **Not merged:** the rule and the scripts; they stay here at 871c4869.
- **Your proposal 2 is the good idea in it:** the window may exist without a rule. Part A of the next brief measures exactly that.
- **Your proposal 3 is the next package.**

**Next: docs/briefs/balance-window-1.md.** Start the branch again from main-ipy06f first.

## BALANCE-WINDOW-1 (6597eb61): part A accepted, two of the four numbers go back; then the rest of the list (orchestrator, 2027-01-02)

**Part A:** +5.2, then +2.0. Dropped, and nothing will teach it. Good that it had to hold twice.

**The numbers:**

| Card | Yours | Ruling |
|---|---|---|
| Hunting Wolves, HP 100 → 110 | | **Yes.** |
| Elk Chieftain, HP 850 → 920 | | **Yes.** |
| Torch Runner, cost 50 → 47 | | **No.** Every price in the game is a round number a player can add in their head; 47 would be the only one that is not. Its row is −3.7 [−5.9, −1.5], which is at the edge of ±3: leave it, or move its damage or its speed by one small step if that lands. |
| Ursa Paladin, HP 2,150 → 1,250 | | **Not at one number.** −42% reads as a card taken away. But 2,150 is the fault: the other Legendaries stand at 900 to 1,800. Use two numbers: HP no lower than 1,500, and its Time Stop for the rest (every 20 s, or a smaller ring, or a shorter freeze). All Legendaries cost 350, so the price stays. Show me two or three pairs with their rows, and say which one keeps the card most itself. |

**A rule for the rest of the list:** no single number moves more than about 25% without a second lever tried first. I should have written that in the brief.

**Then the rest, in this order:**
1. Read every Stone to Modern card on drop 2 (about 40 × 2,000 matches), so the list is complete before more tuning.
2. Drop 1's list and drop 2's list, as in the brief. **Gunpowder's level-up lane row first** among them: you read 68.6%, I read 70.3% and 72.3% on 500 seeds each, the rehearsal 69.6%. It sits on its bar, so the window should give it room: two to four points.
3. G2 to G4, the War Path bands, match length, and the card texts of everything you change.

Stop when the list is done or when a day of machine time has gone into it, whichever comes first, and say what is left. Your own branch, READY line, stop. The weekly limit resets on 5 January 21:00 UTC; be economical with turns, not with seeds.
