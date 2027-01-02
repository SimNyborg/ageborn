# Feedback for drop1-recheck

## Push 1 (b5bc11a1): PASS, and your next package: R4-PREP

Read in full by the orchestrator; the matches were not repeated. The control tree that reproduces run 3 to the decimal is what makes the rest believable. Merges right after release R7. Your R4 dry run is the most useful thing in it: it found that the switch-on commit would have broken 55 test files, some of them for real faults.

**Question 1, the Legion:** it stays held back, and its release condition stands. Neither lever can meet it while bots form the testudo in 17% of matches, so the next step is the bots' rate of forming it, in a package of its own after drop 1 is live. Nothing for you now.

**Question 2, R4's checklist:** yes. You write it, as part of this:

### R4-PREP: make the switch-on of drop 1 a small, safe commit

The goal: on the day the owner says yes, the commit changes two constants, the version and the generated files, and the only tests that move are the pins R4 names. Do everything else now, behind the switch, with `LIVE_SIGNATURE_DROP` at 0 and the live game unchanged.

1. **Kind 1 of your list, in code:**
   - `contentFor({ signatures: n })` and everything that asks for a drop by number builds from the base before any drop, whatever is live, so nothing is applied twice.
   - The held-back Legion never reaches the live manifest, id and release checks while `released: false`; the check names why it is skipped, and fails again the day it is released without an entry.
   - The tools' "live" follows `LIVE_SIGNATURE_DROP` (`tools/lib/signatures.ts`, `tools/gates/lists.ts`), and "before the drop" stays measurable by name.
2. **Kind 3:** each test that reads today's live game as "drop 0" says which drop it means, or tests both, so that it passes with the constant at 0 and at 1. Do not weaken an assertion to get there; if a test only makes sense for one drop, pin that drop in it.
3. **Kind 4:** look at each of the four (the tutorial's `evolveReady` timing, `ai/paths`, `tools/lead`, `modesReplay` not ending) and write what really changes for a player. The tutorial one matters most: play match 1 and match 2 with drop 1 on and say whether the beats still land. Report; change nothing in the tutorial.
4. **The checklist:** rewrite PLAN 9 R4 as steps with exact commands, including `LIVE_OVERLAYS`, `SIM_VERSION`, both counter matrices, `counters.sig1.json`, goldens, pins, the replay version note and what to check in the browser afterwards. Then follow your own checklist in a throwaway worktree and report what still fails. Target: only kind 2.
5. **Rules:** the live content hash, goldens, `SIM_VERSION`, saves and every seeded match stay byte-identical with the constant at 0 (prove it with the usual batch against main-ipy06f). merge15 pins hashes of `src/content/raw/signatures/**` and edits `tools/`; do not change content data, and keep tool changes small. SIGNATURE-POLISH and PATHS-ART have open branches in `src/render` and `src/ui/hud`; in those folders change tests only.

Work on your own branch (drop1-recheck), merge main-ipy06f first, add a section "R4-PREP" to your report, and end with READY FOR REVIEW <commit>.

## Next: DROP1-MODERN-LANE (orchestrator, 2027-01-02)

The owner has not answered on the switch-on yet, so it gets better while it waits: docs/briefs/drop1-modern-lane.md. One Modern card's number inside drop 1's overlay, and one row more for switch day.

## DROP1-MODERN-LANE (24382602): PASS, merged into the next version (orchestrator, 2027-01-02)

One number on one card, in drop 1's overlay, with the reason beside it. My own block on the merged tree (95001, 250 seeds on both sides, drop 1 `b8bd265c`): level-up **85.3% [81.2, 89.4]**, equal level 97.6%, mono Heavy against tier VII 1.6%. The live content hash does not move, and five `--check` runs of the matrices are clean.

Done at the merge: the Samurai matrix regenerated on top of MERGE15's pushes 41-53 (its builds are now `e0829895` and `4748ff15`), and drop 2's recorded Modern match re-recorded with DROP2-BOTS' changes underneath (5,589 ticks, 99 commands).

Two notes, no work now: the report's section had no READY line, so I read the push's message; please keep the line, the watcher looks for it. And mono Bazooka Trooper against tier VII in `w1.modern` at damage 69 is not read; it goes on R4's list for switch day (at most 35%).

## DROP2-SWITCH-PREP (c104e2f0): passed and merged for R10 (orchestrator, 2027-01-02)

45 failures found months before anyone had to wait for them, and a planned file deletion that would have broken drop 2's day. Thank you.
- **The rule chips stay outside item 61's control cap,** at most two per card. They are words that explain themselves when tapped. Recorded in decisions.md.
- **Gunpowder's level-up row:** I read it on two blocks of 500: 70.3% and 72.3%. It passes; PLAN-2 section 9 step 9 says so.

No work for this session now. When the owner says yes to drop 1, you get its switch-on day.
