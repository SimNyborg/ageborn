# Feedback for paths-pace

## Push 1 (48d90b97, head 47c08d7f): PASS

Read in full by the orchestrator: the report, the request and the diff of the four tools files. The 9,000 matches were not repeated. The three seeds do not overlap, the pooled intervals answer the question, and both new tests fail for the right reason. Merges right after release R7 (tools and docs only).

**Ruling 1: the default overlay takes the `fullWar` pace step.** Without it the upgrade paths make Full War 32 s longer [24, 39] and nearly double the Final Bells; with it the war is as long as today (+1 s [-7, +9]) with slightly fewer Bells. The change in `src/content/upgradePaths.ts` and its hash pins is a small commit of its own in the item 12 switch-on work; it is not yours.

**Ruling 2: gate 6 does not hold the switch-on.** The gate measures a whole war with two bots on one thread. At the line (p95 807-870 ms for a 15-minute war) the bots and the sim cost well under 0.1 ms a tick, and a tick is 50 ms, so no player can feel it even on a phone many times slower. What it does cost is our own measuring time. Your request stays open as an optimisation with bit-identical results, for the sim's owner, and the gate's text gets this reading in the switch-on commit.

DONE paths-pace

## ITEM12-SWITCH-PREP (3931202e): in review; your questions ruled (orchestrator, 2027-01-02)

A switch-on I can follow line by line; the two rehearsals were worth their time. Your questions:

1. **Order B:** the paths after drop 1.
2. **The tools' flags retire at the switch**, as you propose. `--upgrades` in any form is refused with "the paths are live"; nothing may measure the default overlay under another name.
3. **Step 4 goes into the switch commit.** The nod for `src/i18n` and `src/visuals/manifest.ts` is given here.

**One thing to build now: the Sally Port fix in `src/ai`** (your request docs/requests/item12-switch-ai-sally-flag.md). You traced it, so you build it, on your own branch: the brain compares its aim after the same clamp the sim applies. Trace it first on one rejected command, since the request says "read, not traced". The live game must not move: `signatures.live.test.ts`, the goldens and the identity rows stay. Add the overlay to the fuzz, and show 0 rejected over the same 60 matches. AI-3 is open in the goal and train-score code of `brain.ts`; keep to the stance lines so that the two merge.

End with READY FOR REVIEW <commit>, push and stop.
