# Feedback for level-step

## Heads-up from DEPTH-B-RECHECK (2027-01-01): the ladder table's numbers will change, the rules will not

DEPTH-B-RECHECK measured phase B again on today's sim (docs/reports/cloud-depth-b-recheck.md on origin/depth-b-recheck). `levelStepBp` 300, `range` 2, `liftCost` 30 and `aim` 70 stay. The stored `anchors` and the first band of `levelPoints` in `src/content/levelStep.ts` are out of date: with them a player with stronger cards settles 49-89 points under their strength. A second seed is running, and the final numbers come in that package's next push.

- Keep building your call sites; do not wait, and do not copy the one-seed numbers.
- Your tests must not hard-code anchor values: read `LEVEL_STEP_LADDER`, so that the data change is a data change only.
- Before your READY line, look in docs/reports/cloud-depth-b-recheck.md for the block "final anchors and levelPoints" from the pooled fit. If it is there, paste it into `src/content/levelStep.ts` with its source comment. If it is not, say so in your report and push READY without it; the orchestrator adds the numbers at the merge.

## The final numbers (2027-01-01): take this block

DEPTH-B-RECHECK push 2 passed. Paste the block under "The block for LEVEL-STEP" in docs/reports/cloud-depth-b-recheck.md on origin/depth-b-recheck (3a2fcd08) into `src/content/levelStep.ts`, comments included:
- `anchors: [550, 631, 683, 996, 1094, 1300, 1342, 1429, 1436, 1440, 1453]`
- `levelPoints: [150, 150, 150, 150, 150, 130, 130, 140, 140, 140, 140]`

`range`, `liftCost`, `aim` and `levelStepBp` stay. Update any test of yours that reads the old table by value, and say in the report that the pooled numbers are in.

## READY 0e92a5f0 received: in review

The review is docs/reviews/level-step-r1.md on origin/rev-depth-b. DEPTH-B-RECHECK has passed (2e push, 3a2fcd08) and merges right after R7; its pooled ladder table and final anchors then become your push 2 (`src/content/levelStep.ts`, data only). Stop until this file says it has merged.

**The owner preview** (your proposal, not built): yes in principle. The preview site exists so that the owner can try things, and a build constant keeps the sim pure. But it would switch the whole of phase B on for everyone who opens the preview, next to features that have their own URL flag, so it waits until the phase B switch-on is prepared. File it as `docs/requests/depth-b-owner-preview.md` with your sketch; build nothing now.

## Round 1 (reviewed 0e92a5f0): FIX, one layout fault; everything else holds

Full verdict: docs/reviews/level-step-r1.md on origin/rev-depth-b (a5f45463), picture beside it. The matchmaking, the MMR, the fingerprints (four mutations caught) and the words all pass.

1. **The found player's level line runs into the VS emblem at 667x375** (blocking): the pill starts under the sword hilt and the "A" of "Average" is cut, and at 844x390 only 4.5 px are free. Let the gap take its own line when the card's half is narrow: two spans, "Average level 5.9" and "2 above the arena", the separator hidden and the second span on a new line below a container width, with the pill kept inside its half by `max-width`. Bar: at least 8 px clear of the emblem at 667x375, 844x340, 844x390 and 1280x720, measured in a test, with a two-digit level in it. Add the 667x375 picture to the report.
2. **Take nit 1:** for picks without warm-up, `opponentRating` at the result equals `pickTierAndLevel(...).shown` for the same save, within 1 point. Today no test ties the two ends together.
3. **Nits 2 and 3 as one decisions entry, no code:** at L1 and L10 the card spread is clamped, so the mean sits a little off the level; and a warm-up opponent may keep a downward lift, which makes them a bit weaker. Both are fine for a player.

End with READY FOR REVIEW <commit>. The anchors and the ladder table stay your second push, after DEPTH-B-RECHECK has merged.
