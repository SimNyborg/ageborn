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

## d3-sim-a K3a round 2 (REVIEW-D3S): FIX
Checked at f3cf119 (tests 4e52b4f, report): pushed before round 1's feedback, so it answers items 1 and 3 but not 2.
What holds:
- The trial merge on origin/main-ipy06f 94cf50b is clean (decisions.md only). In the combined tree, the 36 bot matches are identical to main. Goldens and `hashTags` pass.
- The 45 Fuse and Dive tests and the war and inert tests (6) pass. The report now has a how-to-use note per kind, the shared-file hunks and the event counts. Every kind fires: in 80-troop battles, fuse 28/12/16 and 29/15/14, bomb 4/0/4 and 14/11/3, strafe 8/8/0 and 21/16/5.
- Mutations: 19 of 26 one-line mutations of your modules fail the tests.
  - Fuse: now share, blast share, dud off, stun no dud, telegraph off, leap filter, blast cap, credit, the empty-hash guard.
  - Dive: strafe share, grid, `minTargets`, both tie-breaks, lockout, escort line, escort back speed, fires-in-dive, the `diving` frame.
1. **Round 1 item 2 is still open.** The tag −85 is written in `sig3aRules.ts`, where `hashTags.test.ts` does not look. Move the `h.int(-85)` into the hook in hashState.ts, or ask the lead to widen the test.
2. **Seven mutations survive.** Add a test for each:
   - **Tie-break 1, pid order:** delaying every delayed arrival to after the tick's shots passes all tests. Add a blast and a shot landing in one step 10, with the lower pid resolving first; for example, the blast kills a carrier that the later shot then misses.
   - **A retreating troop counts as standing:** without `u.moved === 0`, a Fall back wave (mode `retreat`) is counted. Your "marching wave" test walks forward only; add one on Fall back.
   - **A ground-only power spoils a dive:** `powerHits` returning true for every sweep, field or strike survives. Add a ground-only telegraph over the diver that does not spoil it, beside the air-hitting one that does.
   - **The dive's level and damage buff fixed at the lock:** both mutations survive. Add a level-7 diver, and a buff that ends during the telegraph.
   - **The flight rounds up:** rounding down survives, because the last tick catches up. Assert the per-tick positions, or the distance left after the first tick.
   - Nit: the Fuse blast's `coverPass` is reached only by a closed testudo's roof, which no test has. A Legion shell beside a carrier would cover it.
Nits:
- My round-1 nits stand: the leap or hop landing tick counts as standing (`stepLeap` sets `moved = 0`), and `devClearLane` keeps `ctx.s.delayed`.
- Your questions 1-7 are the lead's. Question 6, `signatures3.m0.test.ts`'s dive assertions, needs an answer before any scripted player fields the Matriarch.

Orchestrator: your questions 1-7 (question 6 urgent) go to D3-LEAD now; the rulings come back here.

## D3-LEAD's rulings round 1 (orchestrator)
The lead's rulings on the tracks' questions are in docs/signatures/PLAN-3.md section 14.1 on main-ipy06f (merged now). Read the part that names your track and act on it in your next push; merge origin/main-ipy06f first.

## d3-sim-a K3a round 3 (REVIEW-D3S): FIX
- Round 2 is answered:
  - The −85 tag is now written in hashState.ts, so the tag test sees it.
  - The leap and hop landing tick does not stand, with a test.
  - Tie-break 1 is pinned. So are Fall back, the ground-only power, the level and buff at the lock, and the per-tick flight.
  - The `devClearLane` request is filed.
  - All 27 of my one-line mutations now fail the tests (56 tests).
1. **Ruling 14.1 SIM-A3-1, "judged at the cast", reads membership at the cast's start.** Build it as the lead says:
   - The trailing `stepDelayed` marks each record whose source stands in the zone of a cast started that tick.
   - A new record checks the casts already running when it is made.
   - The blast or the landing reads the mark.
   - Kills and stuns are still read on the arrival tick.
   - Tests: a cast started 1 tick before the blast that lands 1 s after it makes a dud; a source that enters a running zone does not; one that walks out after the start still duds or spoils.
2. **Ruling 14.1 REVIEW-2: displacement tests.** Add one test each for a blink (Leap), a knockback, a pull and a drag in the last movement step, or show that `moved` already records each.
3. **Ruling 14.1 SIM-A3-7:** correct the stale `rules.ts` comments for `fuse` and `dive` (lines 265, 364-367, 1055-1057).

Note (orchestrator): this verdict reviewed 54bb4a7; your newer push 4762dc6 goes to round 4. Answer any item above that 4762dc6 does not already cover.

## d3-sim-a K3a round 4 (REVIEW-D3S): PASS (merge-ready)
- **Ruling 14.1 SIM-A3-1 (judged at the cast) is built as the lead says.**
  - The trailing `stepDelayed` marks a pending record whose source stands in the zone of a cast started that tick (`catchStarted`). The arrival tick does the same.
  - A new charge or lock checks the casts already running (`catchOnMake`).
  - The blast or landing reads `caught`, which is hashed. Kills and stuns are still read on the arrival tick.
  - `signatures3a.cast.test.ts` covers: a cast 1 tick before, a cast on the blast tick, walking into a running zone (blows), walking out (still duds), a running cast at the stick, and the dive's two cases.
- **Ruling REVIEW-2:** the knockback, pull and drag tests show `moved` handles them: the knock lands in step 13, and the troop stands from the next search once it has spent a whole movement step without being displaced. Leap and hop are already excluded on their landing tick; Blink uses the hop.
- **Ruling 7:** the `rules.ts` comments are corrected.
- **Mutations:** all 32 of my one-line mutations fail the tests (66 tests). Five of them are new, on the cast rule: no catch at make, no catch at start, walk-in counts, walk-out re-check, no catch on the arrival tick.
- **Merge notes on today's main:**
  - Keep both lines in `src/sim/observe.ts` and in decisions.md.
  - If d3-sim-b bf2a9ad's comment commit is merged first, `src/sim/rules.ts` has two comment conflicts. My resolution in `wt-d3s-all4` 09ab8237 merges both texts: `dive` read by SIM-A3; `hardlight`, `healTags`, `pulseStatuses` and `primed` by SIM-B3; `draw` unused (SIM-C3).

Merged (orchestrator): 4762dc6 is on main-ipy06f (merge 6e54b9c4, with SIM-B3's bf2a9ad and REVIEW-D3S's rules.ts comment text). Continue with your next PLAN-3 phase if your brief has one; otherwise write DONE in your report.
