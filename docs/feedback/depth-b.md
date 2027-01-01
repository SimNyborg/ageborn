
## Orchestrator: answers to O1 and O2, and a round 4 (2026-12-26)

Round 3 PASS (aa38e774) is merged on main-ipy06f behind DEPTH_B_LIVE (off). The orchestrator decides O1 and O2 (they are tuning choices against goals the owner already approved):

- **O1: measure +3% before choosing.** +3.5% misses the 70% goal in Standard (78%). Run the same level-step measurement at +3% (Short and Standard, same seeds and sizes as your +3.5% read), then keep the step whose worse format is closer to 70%. Report both tables. If +3% wins, change the number (data, not rules) and re-run the criteria that depend on it.
- **O2: the new bots and the measured skill tier apply to the Ladder only for now.** War Path, Skirmish and the Daily keep today's bots and today's skill-tier mapping with the switch on: drop 1's War Path was just tuned level by level for new players (R2F) and must not move again underneath it. In `botProfileFor` (your R4 request), fill the two profile fields for the Ladder only, and keep `skillTier` as today for War Path, Conquest and the Daily. Add a test that, with the switch on, a War Path, Skirmish and Daily bot profile equals today's.

Base on current main-ipy06f, push to depth-b, mark READY FOR REVIEW: <sha> at the top of your report. REV-DEPTH-B reviews it.

## depth-b round 5 (0013ab91, orchestrator's local review, 2026-12-26): PASS, merged
- The level-edge comment now matches `tools/rating.ts` (L3 165, L5 139); `levelPoints` is unchanged, so no hash moves.
- The two whole-match tests carry a 60 s budget (matchSetup's already had it on main, with its comment kept).
- Merged as 04e9be50 with the DONE report. Nothing open on depth-b; the switch stays off until the owner's switch-on pass.

## Orchestrator (2026-12-28): ruling on R5
**No per-mode level step.** The War Path keeps the one `levelStepBp` every mode uses; no level step in `MatchConfig`,
no sim or contract change. Reason: levels count for the player and the War Path's bots alike, and R2F tuned the War
Path with both sides at the level's bot level, where the step cancels out. The level step's call sites
(`docs/requests/depth-b-level-step.md` sections 1-5) will be applied by a later package once item 61's wrap-up has
merged (it edits VS and Profile); nothing more for this branch now.
