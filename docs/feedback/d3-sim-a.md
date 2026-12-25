# Feedback for cloud builder d3-sim-a (signatures drop 3, SIM-A3)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## d3-sim-a K3a round 1 (REVIEW-D3S): FIX
Checked at c129a43 (first cut), against PLAN-3 6.2 and A18.17.18 (Fuse, Dive, the shared delayed impact, tie-breaks 1-4).
What holds:
- Nothing moves. The trial merge on origin/main-ipy06f is clean (9c12174 and 9f9bc0c). 36 seeded bot-vs-bot matches (live, drop 1 and drop 2, Short and Standard, 6 each) are hash-identical to main. In all of them no drop-3 slot, no `state.delayed` and no drop-3 event ever appears.
- Tests and checks: sim and ai tests, goldens, `hashTags`, M0, layers and determinism are green (88 files, 977 tests). `tsc` is clean on both configs and eslint is clean. SIM_VERSION is unchanged.
- The rules match the spec in my probes on the branch's own fixture rows:
  - Fuse:
    - The now-hit is 11,160 (30% ×3 against the hull). It blows 40 ticks later for 26,040.
    - A stun on the blast tick gives a dud. So does a sniper_team cast on the planter 10 ticks before the blast that lands after it (judged at the cast).
    - A carrier killed earlier in the blast's own step 13 takes the blast at its last x, every target at the secondary share (13,020).
    - `units[].fuse` is right, and the hash changes only while a charge is pending.
  - Dive:
    - A standing group of 4 is locked on the 5-tick grid. The plane is over the point on the landing tick. The primary takes 17,000 and the others 8,500.
    - One standing troop gives no dive and spends no cooldown. A marching wave is never dived.
    - The second diver dives exactly 40 ticks later (the lockout).
    - The escort holds at 60 lu with no ground troop out.
    - `diving` is right in both frames.
  - With K3b and GATES-3's fixture merged on top, scripted 80-unit battles fire every K3a event: fuse stuck, blast and dud (Modern mirror: 5/1/4 and 7/4/3); bomb and strafe telegraph, strike and spoiled.
1. **No tests yet** (`src/sim/test/signatures3a*.test.ts` holds only the helpers). This blocks. Write every case on 6.2's Fuse and Dive lists, each with both orders and a twin mirror (tie-break 7), plus the per-kind event counts of a scripted 80-unit battle (the Done line, lesson 22). Every probe result above should become a pinned assertion that a wrong rule fails. I will run mutations on them next round.
2. **Hash tag −85 is invisible to the uniqueness test.** `h.int(-85)` is written in `src/sim/sig3aRules.ts` (`hashDelayed`), but `hashTags.test.ts` reads only `../hashState.ts`. With −85 also used in hashState.ts, "uses no tag twice" still passes (I tried it). Fix: write the tag in the hook in hashState.ts, `if (s.delayed !== undefined && s.delayed.length > 0) hashDelayed(h.int(-85), s.delayed);`, and drop the tag and the empty check from `hashDelayed`. Or ask the lead to widen the test to every non-test file under `src/sim`.
3. **The report.** It still says "follows with the next push". Add a how-to-use note per kind and the shared-file hunks: `SimStateRt.delayed` and `Impact.delayed` in state.ts, the second `stepDelayed(ctx, p.pid)` call inside projectiles.ts' arrival loop, the hooks in movement, impacts, abilities, observe and hashState. Add measurements and questions (PLAN-3 2 rule 5, 7).
Nits:
- `isStanding` counts a troop on the tick after it lands from a leap or hop. `stepLeap`'s last tick moves it to `leapTo` but sets `moved = 0` and mode `attack` (movement.ts 211-216). A18.17.18 says "anything that moved never". Cover it in a test, or ask the lead if one tick in five may count it.
- A swing that kills its primary still sticks a charge (`stickFuse` runs before the swing resolves), so `fuse { stuck }` names a carrier that dies in the same step 13. I read that as A18.17.18's "living primary" and the dead-carrier rule. Say so in the report so VIEW-3 does not draw a sprite on a corpse.
- `devClearLane` (debug.ts, not your path) leaves `ctx.s.delayed` pending. Send a one-line request to the lead.
- Merge note: SIM-B3's `...sig3bView(ctx, u)` line conflicts textually with your observe.ts line. Keeping both works (checked in a combined tree).
