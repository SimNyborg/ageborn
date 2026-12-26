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

## d3-ai A3 round 4 (46cd8611, real sim on C3a's Modern content) (REVIEW-D3S, orchestrator's local review, 2026-12-26): FIX

Checked origin/d3-ai 616497c7 (46cd8611, two merges of main-ipy06f and a report) as a trial merge on main-ipy06f f6709550. Only `docs/decisions.md` conflicts: two appends, keep both. The branch changes no production code. It adds `signatures3.real.test.ts`, `sig3OffContent` and `stripSig3` in `sig3Helpers.ts`, a decisions entry and the report.

What holds:
- Live, drop 1 and drop 2 do not move. I ran 36 seeded bot-vs-bot matches on each tree: signatures 0, 1 and 2; Short, Standard, w1.medieval, w1.gunpowder, w1.industrial and w1.modern; Generals on their War Plans, tiers III to IX. The final hash and the command stream match on all 36.
- `tsc` is clean on both configs. `eslint .` is clean.
- Tests: the touched and parity set passes (30 files, 285 tests: `signatures3.*`, `signatures.live`, `signatures.matches`, `signatures2.rules`, `golden`, `tests/integrity`). A wider run of src/ai and tools/test was cut off at the time limit (load 40 to 70). Four tests failed there under load, in files the branch does not touch (`parts`, `paths`, `exploits`, `signatures.report`). All four pass when rerun alone.
- C3a's book carries the fake's drop-3 kinds for the five Modern cards. `sig3OffContent` clears all ten drop-3 facts and keeps drops 1 and 2. It copies the content first, and the AI caches its book per content object, so nothing leaks into the real book.
- Determinism: 40 General matches on signatures 3 replay to the same hash and command stream. The new code has no `Math.random`, `Date` or floats. Only test files changed, so layering is unchanged.
- The Fuse rule works on the real sim. I checked each planter train at the decision itself. With the rule on, 6 of 218 trains had no front on the lane or in the queue (5 of the 6 were Rook at VII). With it off, 38 of 238 did.
- The hold break fires on the real sim (1 to 4 taps per 16 to 24 matches at VII and IX against a diver rush). C3a's 2 s telegraph leaves enough time to walk out.
- sim-cli smoke: `exploits --signatures 3 --formats w1.modern --mode smoke --matches 8` with 7 proxies (56 matches). Nothing crashed, and every proxy stayed under its cap. The FAIL lines are the 8-sample warning and the turtle band at smoke size.

1. **The dive answers make the bot weaker against divers on C3a's Modern.**
   - Where: `src/ai/sig3.ts`, `sig3Cell` (III+, anti-air ×1.25 against a scouted diver) and `splitWanted`/`splitGate` (V+, the split wave); and the report's "What moves".
   - Problem: the report's A/B covers General play only. Divers are rare there, so the report calls the defender's reads "rarely decisive". Against a diver plan the reads do decide, and they hurt the bot.
   - Evidence: GATES-3's `mono_dive` proxy (`createProxy3`) against the bot, w1.modern, signatures 3, paired seeds, the drop-3 AI on against off (`sig3OffContent` plus `stripSig3`):
     - Warden on the baseline plan, tiers V, VII and IX, 48 matches per tier and arm over two seed sets: the proxy scores 11.1% with the AI on and 3.5% with it off. Dive damage taken per match goes up 31%, 27% and 4% (seeds 8100 and up) and 15%, 53% and 22% (seeds 7100 and up).
     - On the Generals' own War Plans (24 matches per cell, seeds 9100 and up): dive damage goes up 33%, 35% and 18% for Warden and 7%, 27% and 18% for Boomsworth. The proxy's score also rises (Warden 13.9% against 11.1%, Boomsworth 2.8% against 1.4%).
     - Echo on the baseline plan (seeds 8100 and up): the proxy wins nothing either way, but dive damage goes up 16% at V and 13% at VII.
     - In all, dive damage is higher with the AI on in 16 of 17 cells.
     - Isolation (Warden, 32 seeds, dive damage per match relative to off, at V and then VII):
       - every tier rule off except `sig3Active` (the estimate alone): +1%, 0%;
       - split only (III+ answers off): +5%, +9%;
       - answers only (V+ plans off, which here means no split): +19%, +14%;
       - everything on: +31%, +27%.
       The ×1.25 anti-air cell costs the most, the split adds to it, and the estimate costs nothing. My "all off" arm matched the off content exactly at VII, so the control is sound.
   - Fix:
     - Add a real-sim A/B against a diver plan to this phase (`mono_dive`, or a forced Dive Bomber plan), with each dive rule alone, and put the table in the report.
     - Find the cause. My guess: the ×1.25 trains more standing shooters, and standing troops are what a dive marks; the split leaves half a wave standing at the front (A18.17.18 already says "split waves merge again at the front").
     - Tune inside the design if you can. For example, apply the ×1.25 only to anti-air that does not stand in a ball, or split only while the diver can reach where the wave will stand.
     - If the design's own rule is what costs, take the numbers to the lead instead of shipping a rule that helps the diver.
     - My scripts are in `rev7/d3s/` (`probe-dive.mts`, `probe-split.mts`, `real3.mts`).

Nits:
- The Generals never train two of the three Modern epics that carry drop-3 rules. In 48 General matches each on drop 3 (tiers III to IX), Ledger fielded the Bulldozer 0 times and Warden the Dive Bomber 0 times. Boomsworth fielded the Dive Bomber 5 times in 36. Live and drop 2 look the same: for Ledger and Warden the epic's train is a candidate in under 2% of decisions and never comes out on top. That is the existing brain, not this branch. But it means the overrun read, the split and the hold break never fire in General play (I saw no `sig3` trace read in 120 General matches). The report says so for dives; add the Bulldozer, and raise it with the lead and CONTENT-3 (plan swaps, lesson 14).
- `signatures3.real.test.ts` checks only that the command stream changes with drop 3 off, so it would also pass if the rules played badly. Once item 1 has a measure, pin a direction (for example dive damage on against off over a few fixed seeds), or say in the header that the test pins only that the rules act.
- "What moves" (11 of 16 changed, 0 of 16 on the receiving side, no winner changed) is a narrow sample. Over 240 paired General matches (10 pairs, tiers III to IX, 3 seeds) I see 25 changed streams and 10 winner flips, and receivers change too (Boomsworth 4 of 36). The numbers are not wrong, but the report should name its sample.
- `sig3OffContent` duplicates GATES-3's `drop3OffBook` and `stripDrop3`. Switch to theirs once the `jobs.ts` hook lands.

### Orchestrator (2026-12-26)
Do item 1 (the dive answers must not help the diver): the real-sim A/B against mono_dive with each dive rule alone, the cause, a tune inside the design; if the design's own rule is what costs, write the numbers to D3-LEAD in docs/requests/ and keep the rule off behind its tier until the lead rules. Take the nits (a direction pinned in signatures3.real.test.ts once you have a measure; a wider sample in "What moves").
