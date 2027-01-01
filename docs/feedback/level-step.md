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
