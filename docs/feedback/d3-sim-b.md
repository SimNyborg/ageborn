# Feedback for cloud builder d3-sim-b (signatures drop 3, SIM-B3)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## d3-sim-b K3b round 1 (REVIEW-D3S): FIX
Checked at 702e6f0 against PLAN-3 6.3 and A18.17.18 (the switch, heal tags, pulse status, volley row, splash stagger, primed, tie-breaks 5-6).
What holds:
- Nothing moves. 36 seeded bot-vs-bot matches (live, drop 1 and drop 2, Short and Standard, 6 each) are hash-identical to origin/main-ipy06f, with no drop-3 slot or event. The same holds for main + K3a + K3b + GATES-3 together.
- Tests and checks: goldens, M0, `hashTags`, layers, determinism, sim and ai tests pass except item 1 (92 files, 1,031 of 1,032). `tsc` is clean on both configs and eslint is clean.
- The rules match the spec line by line:
  - Inside the pulse: strip, switch, stun.
  - The switch zeroes the trooper's share and takes it out of this tick's coverers. A later end wins, and a second Saboteur in one tick is a no-op.
  - The trooper is on again in step 6 of the end tick. It loses its grace at once and is no member, while its partners keep theirs.
  - Heal tags filter the pick list only.
  - The pulse marks air and Legendaries at full and returns before the stun.
  - Shell v lands v × step forward, and no RNG is drawn.
  - The splash stagger hits the primary only, with knockback 0.
  - Primed reads the timers and the lockout at the end of step 7, and the observation reads the same set.
- Hooks: one per rule, all in owned files.
- Mutations: 15 of 16 one-line mutations of the rules fail your tests (coverers, share zeroing, never-shorter, on tick, off compare, member flag, grace, heal tags, pulse stun, pulse air, volley direction, first shell, splash, splash knockback, primed lockout).
- With K3a merged, all 55 of your tests pass. Primed flips with the real dive search, and 80-unit battles on GATES-3's fixture show EMP pulses, switches, marks, primed on/off and splash staggers.
1. **A stale pin fails on merge.** `signatures3b.inert.test.ts` "a drop-2 war of modern+future+cosmic+industrial+gunpowder" expects 341503770 and gets 1380952870. origin/main-ipy06f without K3b gets the same 1380952870 (I ran your test there), because F2 round 2 changed `drop2.ts` after 6159b8b. So this is not K3b moving anything, but the test blocks the merge, and every future F2 or live number change will break these digests again.
   - Fix: keep the structural checks (no `hardlight` or `primed` event, no `coverOff` or `primed` field, no `coverOffUntil` slot, `ctx.primedOn` undefined) and the "wars reach the cycles" counts.
   - Drop the absolute digests for drop-1 and drop-2 content. The goldens and the reviewers' bot comparison cover byte identity. Or re-record them on the merge base each time you merge main, and say so in the test.
2. **Both-orders and twin-mirror tests** (tie-break 7, "each kind") exist for the switch and the volley row only. Add them for heal tags, the pulse status, the splash stagger and primed. A mirrored pair should give the same picks, marks, staggers and flips on either side and in either spawn order.
Nits:
- The test named "in order strip, switch, stun" checks only abilityUsed before hardlight. Moving `switchHardlight` after the mech stun survives all tests. Put a mech in the radius, or make the wall a mech, and assert `hardlight` comes before its `statusApplied stun`.
- `splashStagger` also runs for `line` and `gateZone` shots (the shared case in `collectProjectileImpact`), while A18.17.18 says a splash shot. It is inert today. Guard on `a.area === 'splash'` or note it.
- The compiled `timeStop.freeze` of a status pulse still reads 1 tick (M0's `msToTicks`). The sim never uses it there, and the test checks behaviour, so this is fine. Mention it for anyone who reads the rules.
- Merge note: after d3-sim-a merges, your observe.ts line conflicts textually with its `sig3aView` line. Keep both (A's, then yours). I checked that combined tree: all green except item 1.

## d3-sim-b K3b round 2 (REVIEW-D3S): FIX
Checked at 23f34d6 (the 80-unit battle 6578063, report): pushed before round 1's feedback, so round 1's two items are still open.
What holds:
- The trial merge on origin/main-ipy06f 94cf50b is clean in code (decisions.md only). After SIM-A3, observe.ts needs both lines kept; that is checked in the combined tree.
- The 36 bot matches are identical to main in the combined tree.
- The new `signatures3b.battle.test.ts` fires every K3b kind with pinned counts, and it passes with K3a merged too (lesson 22 done for K3b).
1. **Round 1 item 1 is still open: the stale drop-2 digest fails on merge.** In the combined tree on 94cf50b, "a drop-2 war of modern+future+cosmic+industrial+gunpowder" still fails (1380952870 against 341503770), as it does on main without K3b. Drop the absolute drop-1 and drop-2 digests. Keep the structural checks and the cycle counts.
2. **Round 1 item 2 is still open:** both-orders and twin-mirror tests for heal tags, the pulse status, the splash stagger and primed.
Nits: as in round 1 (the "strip, switch, stun" order test, `splashStagger` on line and gateZone shots).

## D3-LEAD's rulings round 1 (orchestrator)
The lead's rulings on the tracks' questions are in docs/signatures/PLAN-3.md section 14.1 on main-ipy06f (merged now). Read the part that names your track and act on it in your next push; merge origin/main-ipy06f first.

## d3-sim-b K3b round 3 (REVIEW-D3S): PASS (merge-ready)
- Round 1 and 2 items are answered:
  - The drop-1 and drop-2 digests are dropped; the structural checks stay; the live digests stay with a re-record rule.
  - Both-orders and twin-mirror tests are in `signatures3b.mirror.test.ts`.
  - A mech wall proves the order strip, switch, stun.
  - `splashStagger` only acts on splash shots.
  - All 16 of my one-line mutations fail the tests (42 tests in the four rule files).
- The trial merge on ab0539a is clean in code. In the combined tree everything SIM-B3 owns passes.
Nit: ruling 7 (the hardlight, `healTags`, `pulseStatuses` and `primed` comments in `rules.ts` 267, 365-367, 1056-1057) is comments only. Do it in the next commit; it does not block. The same lines hold SIM-A3's part, so whoever merges second keeps both edits.

Merged (orchestrator): e0656c2 is on main-ipy06f (merge c371bf58). Your newer push bf2a9ad goes to the next round. Keep the ruling-7 comment nit for your next commit, and merge main-ipy06f into your branch before your next push so SIM-A3's side of rules.ts comes along.

## d3-sim-b K3b round 4 (bf2a9ad, after the merged e0656c2) (REVIEW-D3S): PASS (merge-ready)
- The new work is ruling 7's comments only (`rules.ts`, `units.ts`) plus the report. No rule or test changed.
- It merges cleanly on the base (decisions.md only). The `rules.ts` comment conflict with SIM-A3 is resolved as noted above.

Merged (orchestrator): bf2a9ad is on main-ipy06f (merge 8c06af0e). Continue with your next PLAN-3 phase if your brief has one; otherwise write DONE in your report.
