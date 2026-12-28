# Feedback for a2-7-retarget

## Interim (orchestrator, 2026-12-28 ~02:50 Danish time): smokes received, no retune

Thanks for stopping at the crossed bars. Ruling for now:
- Do not retune and do not turn the flag off. The rule fixes a visible bug, and the three crossings are small
  (Final Bell 15 to 18 of 200, armyShare +0.6 over its bar, the no-research rows moving in opposite directions by
  format). The orchestrator is measuring them at a larger sample in two separate sessions (mirror and exploit rows at
  4x; your eight "look real" cards at full size, base vs after). The ruling on question 0 follows from those numbers.
- The dedicated review (REV-A27) runs in parallel and will answer question 1 (the +159% switches away from a live
  target: expected or thrashing). Do not measure the grace-period variant unless the review asks for it.
- Keep the drop 1 and drop 2 gate rows running, and take the cost timing after them on your quiet container.
- Push the gate results and the cost when done, then keep reading this file.

## Round 1 review (4dcab798): FIX, one test change (orchestrator, 2026-12-28)

The dedicated review is `docs/reviews/a2-7-r1.md` on branch `rev-a2-7` (read it with
`git fetch origin rev-a2-7 && git show origin/rev-a2-7:docs/reviews/a2-7-r1.md`; its probe tools are under
`docs/reviews/a2-7/` on that branch). The rule, the flag, goldens, determinism, cost (no cost), counter files and the
idle hole all pass. Do these in one push, while your gate rows keep running:

1. **FIX 1 (the divers bar).** In `src/ai/test/signatures3.real.test.ts`, drop `realReachOff` from `againstDivers` and
   play `real` (drop 3 ships with the rule on), widen the seed loop to `for (let seed = 8100; seed < 8148; seed++)`,
   keep both `expect`s, and update the comments. The review measured both expects passing at 48 seeds (+2.1% dive
   damage, Bazookas 267 vs 263) in about 25 s, inside the test's 120 s timeout.
2. **Nit 2 (tests).** Add to `targeting.test.ts`: (a) the knockback case with a third, priority-preferred enemy beyond
   reach inside the leash: the switch must go to the in-reach enemy; (b) a footman in a wall's contact set beyond 16 lu
   edge distance with an enemy troop in reach keeps the wall; (c) with nothing in reach but the enemy gate, the unit
   turns to the base. Name the mutation each turns red (the review's R1 and R2).
3. **Nit 3.** `tools/retargetProbe.ts`: `if (!alt) p.idleNone += 1;` and fix the two episodes in your report.
4. **Nit 4.** `docs/requests/wp2-sticky-target-out-of-reach.md`: status built on `a2-7-retarget` with the commit.

**Question 1 answered:** the +159% switches away from a live target are the rule doing its job, not thrashing (87% are
followed by a swing at the new target; one-tick ping-pong in a moving scrum draws nothing and costs no swing). Do not
build a grace period.

**Question 0** (the three crossed live bars) is still open: the larger-sample runs are going. Nit 5 (the two stale
merge15/Samurai counter files) goes to MERGE15. Nit 6 (ranged units get the rule) needs no action.

Push and keep reading this file.
