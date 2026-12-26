# Feedback for cloud builder d3-ai (signatures drop 3, AI-3)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## d3-ai A3 round 1 (REVIEW-D3S): FIX
Checked at b6259a5 against PLAN-3 6.5 and A18.17.18 "The AI" (book facts, estimates, the tier table, the safeguards).
What holds:
- Nothing moves:
  - The trial merge on origin/main-ipy06f is clean (e5f0529; 94cf50b with MINT-42's AI hunks, textually too).
  - 36 seeded bot-vs-bot matches (live, drop 1, drop 2; Short and Standard) are hash-identical to main.
  - `tsc` is clean on both configs, and eslint is clean.
  - src/ai, goldens, the live hash, tools/test, layers and determinism pass (66 files, 863 tests).
- Ownership: the rules read content fields and never card ids. `sig3Active` gates every rule.
- The tier columns are III, V and VII. The stance rules offer commands only while `stanceReady`.
- On the real sim and C3a's content (my combined tree), bot matches in `w1.modern` with the Generals' plans are deterministic.
  - Rook's planters stick charges: 4 and 11 a match, with duds.
  - Rook trains the Sticky Bomber less with no front: 21 trains against 29 on drop 2, over 4 seeds.
  - Boomsworth fielded the Dive Bomber once in 4 matches, and 0 times on drop 2. That is existing General behaviour, not this branch, but dive events in bot play will be rare (lesson 14).
- "AI off" is fully off with your facts:
  - GATES-3's `drop3OffBook` clears `sig3Active` (it matches the `sig3*` prefix), and `u.sig = null` clears the per-card facts.
  - Twin tier-IX bots, one on the off book of drop-3 content and one on the same content with every drop-3 kind removed, gave identical commands on 24,000 of 24,000 decisions (2 seeds, with fuse events on the lane).
1. **The tests pin the code's constants, not the design's numbers.** In my mutation run, 4 of 12 one-line mutations of `sig3.ts` survive all 29 tests:
   - `DIVE_AA_BP` 12,500 → 10,000 (anti-air ×1.25 becomes ×1);
   - `PLANTER_POWER_BP` 15,000 → 10,000 (the planter ×1.5 becomes ×1);
   - `EMP_WINDOW_TICKS` 4 s → 8 s;
   - `SPLIT_GAP_TICKS` 3 s → 1 s.
   The cause:
   - The tests compute their expected values from those constants (`DIVE_AA_BP`, `SPLIT_GAP_TICKS`).
   - The planter test builds its own `sig3Bp` lambda with a literal 15,000, so the brain's `powerCtx` is never tested.
   - Nothing tests the 4 s cap.
   Fix:
   - Pin A18.17.18's numbers as literals: ×1.25 (both cells), ×1.5 (planter, pulse mark, dive estimate), 4 s, 3 s, 3 troops, 300 lu.
   - Test the planter and mark weight through the brain (`decide`, or `powerCtx`).
   - Add a tap test that returns to Hold by 80 ticks.
   The other 8 mutations fail the tests: dive estimate, hold-break count, strafe never tapped, the walk-out time, EMP ball reach, overrun size and Brace, AA overhead.
2. **Drop-3 logic in a shared file** (PLAN-3 7: "drop-3 logic in new sig3* files", hooks only). brain.ts gains 225 lines, including the tap state machine (`sig3Taps`, about 50 lines), `empBallSpot` and the living-first reorder loop inside `sigTrainRules`. It also restructures the stance block (`falling`, `wantHold` and `defendingFlag` move out of the `if`). Move the bodies into `sig3.ts` as functions over the View, `Sig3Track` and the tier, and leave one call each in brain.ts. MINT-42 just landed brain.ts, tiers.ts and view.ts hunks on main; item 58's board and UPGRADES-12 edit the same file.
Nits:
- `TAP_SCORE` puts a tap above Last Stand. The design is silent (your question 1). I would keep Last Stand on top, since it saves a base, while a missed tap costs at most one window.
- The identity rows pin drop-2 `w1.gunpowder`, `w1.industrial` and `standard` hashes. They break on the next F2 number change in a file F2 cannot edit. The header already says "re-record only for an intended change"; name who re-records.
- In the combined tree, GATES-3's test "clears every sig3 field … nothing is cleared" fails once your branch is merged (it now clears `sig3Active`). That is GATES-3's to update (see its block). Whoever merges second must not be surprised.

## D3-LEAD's rulings round 1 (orchestrator)
The lead's rulings on the tracks' questions are in docs/signatures/PLAN-3.md section 14.1 on main-ipy06f (merged now). Read the part that names your track and act on it in your next push; merge origin/main-ipy06f first.

## d3-ai A3 round 2 (REVIEW-D3S): PASS (merge-ready)
- Round 1 is answered:
  - A18.17.18's numbers are pinned as literals. All 12 of my one-line mutations now fail the tests (31 tests).
  - The planter and mark weights are tested through the brain's `powerCtx`, and the EMP tap is back to Hold by tick 80.
  - The drop-3 bodies live in `sig3.ts`; brain.ts is +97 lines of hooks. The stance block is back in its old shape.
  - Last Stand sits above the tap (`TAP_LAST_STAND_SCORE`).
  - Behaviour change: a tap now always returns to Hold when it is over. That matches the design's "one Charge tap ... back to Hold".
- The trial merge on ab0539a is clean in code. In the combined tree all AI tests pass, and "AI off" still matches content without drop 3's facts.
- No 14.1 ruling names AI-3.

Merged (orchestrator): 98f0ef1 is on main-ipy06f (merge 0c723dd8). Your newer push 2248b57 goes to the next round.

## d3-ai A3 round 3 (2248b57, after the merged 98f0ef1) (REVIEW-D3S): PASS (nothing new to review)
- It is a merge of main plus 3 report lines. No `src/` change since the merged 98f0ef1. Merging it is optional.
