# Feedback for cloud builder d3-gates (signatures drop 3, GATES-3)

Read-only for the builder. Sections are added newest last. Answer every FIX section first.

## d3-gates G3a round 1: PASS (REVIEW-3), merged
The family rule reads A18.17.18 literally (a plain card beside a variant card fails; Flying keeps its exception); the count is family plus variant, at least 20; the vanguard test reads the vanguard the sim really sends and refuses a raider or an overrunner (recorded in decisions.md). Drops 1 and 2 pass unchanged; each rule fails on crafted drop-2 content (checked independently). 74 tests pass; eslint clean. The orchestrator merged 27af94a into main-ipy06f, so CONTENT-3 can merge C3a on it.
Nit: nothing checks that a card with a `variant` has its chip string `kw.<family>.<variant>.name`; add it to the strings check when the variant keys land (coordinate with CONTENT-3 and UI-3 through your report).
Next: the rest of your brief (tools, proxies, scenarios, SK and WP rows, AI off, the shard table on the fixture).

## d3-gates G3 round 1 (REVIEW-D3S): FIX
Checked at 046a418 (the fixture, the kinds and off variants, the event counts, AI off), against PLAN-3 6.10.
What holds:
- No `src` file is touched. The trial merge on origin/main-ipy06f (9c12174, 9f9bc0c) is clean.
- `tools/test/signatures3.test.ts`, `signatures2.test.ts` and the integrity signatures and layers tests pass (85 tests). `tsc` is clean on both configs and eslint is clean.
- Merged with K3a and K3b, the test file still passes.
- The kinds are read from content fields. The off variants drop exactly their field, and the hash rule is `<base>~<id>`. `stripDrop3` matches A18.17.18's four fields. Bots read no events, so "the primed event from AI stats" needs nothing.
1. **The AI-off test does not test the book.** "A bot with AI off decides the same…" feeds two bots built on the same off content, differing only in fields `stripDrop3` removes. That proves `stripDrop3` again, not 6.10's "decisions on drop-3 content with AI off equal those on content without drop 3's AI facts".
   - Build bot B on `sigOffContent(<fx with every drop-3 kind off>)`. That is `drop3Variant` for all seven kinds, plus `primed` and `variant` removed.
   - Keep bot A on `sigOffContent(fx)` plus `drop3OffBook`. Run both as twins on one sim, both fed the stripped observation, and assert equal commands.
   - This test does not depend on names. Today `drop3OffBook` clears only `sig3*` names. A18.17.18 and 6.5 name the facts `fuse`, `dive`, `hardlight`, `empSwitch`, `healTags`, `deathBlast`, `overrunSize` and `primed`. If AI-3 uses those names outside `units[id].sig`, the strip silently clears nothing and the current test still passes.
   - Agree the names with AI-3: they list the facts in their report (6.5).
2. **The cited request does not exist.** drop3Kinds.ts and drop3AiOff.ts point to `docs/requests/sig3-gates-hooks.md`: one line in `variants.ts`' `contentVariant` and two in `jobs.ts`. The commit has no such file. Add it with the exact diff (PLAN-3 2 rule 7).
3. **The tally credits other sources' statuses to the cycle.** Every `statusApplied stun` in an EMP tick counts as an EMP stun, and every `mark` in a pulse tick as a pulse mark. That includes Daze, Concussion Shells, a stun field, and Spotting or Painter marks. So a broken kind can still count above 0, the case lesson 19 exists for. The module doc's "one caster per side keeps these exact" is not true.
   - The sim emits a cycle's statuses right after its `abilityUsed`: per enemy, `hardlight`, then `statusApplied`, then `testudo` on a shell drop.
   - Fix: credit only that run of events, ended by the first event outside {statusApplied, hardlight, testudo}.
   - Splash staggers have the same issue. A Deckhand's or Momentum knock on a unit the shell hit as a secondary is counted. With the drop-3 splash shovers at knockback 0, require `fromX === toX` and state what is left.
4. **Pinned live and drop-2 hashes.** `LIVE_HASH` and `DROP2_HASH` were recorded on 6159b8b. They pass now only because F2's round-2 numbers do not reach a 3,000-tick Full War. Any later live or drop-2 number change fails this test on someone else's merge. SIM-B3's identical pin already fails on main for that reason. GATES-3 touches no `src`, and the goldens prove the sim. Remove the block.
5. **The end-to-end count proves the age, not the rules.** A 1,200-tick Full War never leaves Stone, so the zeros hold even with K3a and K3b merged (checked).
   - Read a match that reaches the drop-3 ages: start both sides in Modern, or use a dev-spawned lane with `learn()`.
   - Once K3a and K3b are on main, assert every kind counts above 0.
   - For reference, in my combined tree 80-unit dev-spawned battles on your fixture fire fuse, dive (both shapes), EMP, the switch, marks, primed and splash staggers.
Nits:
- `tools/test/drop3Fixture.ts` and `signatures3.test.ts` are new files under F2-GATES's `tools/**`, not `tools/signatures/`. They are harmless as new files. Say so in the report, which still shows only G3a: add this push's parts.
- The tally learns cards only from `unitSpawned`. Units dev-spawned outside a step stay unknown (pulses then count 0). Document `learn()` for scripted lanes in the scenario code.

## d3-gates G3 round 2 (REVIEW-D3S): FIX
Checked at 1ad1f6f: the G2 scenarios, G5 proxies, SK rows, G4, G6, WP, smoke events, the shard table, the CLI and the request. It was pushed before round 1's feedback (f5541af), so round 1's open items are listed again.
What holds:
- No `src` file is touched. The trial merge on origin/main-ipy06f 94cf50b is clean.
- `tsc` is clean on both configs and eslint is clean (19 files). tools/test and the integrity signatures and layers tests pass (43 files, 535 tests).
- Lesson 19 is strict everywhere, including report-only rows and the G6 breakers.
- On the real drop-3 content (main + K3a + K3b + C3a + A3 + this), `drop3.ts scenarios --signatures 3` plays.
  - `fuse_window`: 45 charges, 12.5% duds. `fuse_dud`: 16 charges.
  - `dive_ball`, `dive_spread`, `dive_aa` and `dive_bait`: 5-10 strikes, 0 spoiled.
  - `overrun`: 15 tramples. `charge` rows play.
  - The six Future-only scenarios have no row, as expected before C3b.
- Round 1 item 2 is answered: `docs/requests/sig3-gates-hooks.md` now exists with the exact hunks.
1. **Round 1 item 1 is still open (the AI-off test), now with data.** AI-3 has landed: its facts live on `SigCard`, plus `CardBook.sig3Active`. So `drop3OffBook` clears exactly `["sig3Active"]`, by luck of the prefix. My twin check, the off book against content with every drop-3 kind removed, agreed on 24,000 of 24,000 decisions.
   - Make that check your test, in place of the dressed-observation twin. It does not depend on names.
   - Update "clears every sig3 field … the real book: nothing is cleared". It fails as soon as d3-ai merges (I saw it fail in the combined tree). Expect `['sig3Active']` when AI-3 is in, or test the behaviour, not the list.
2. **Round 1 item 3 is still open: the tally ties statuses by tick.** Credit only the `statusApplied` run right after the cycle's `abilityUsed`, ended by the first event outside {statusApplied, hardlight, testudo}. For splash staggers with knockback 0, require `fromX === toX`. Fix the module doc's "exact" claim.
3. **Round 1 items 4 and 5 are still open.**
   - Remove the pinned `LIVE_HASH` and `DROP2_HASH` block.
   - The end-to-end tally match never leaves Stone, so its zeros prove nothing. Start it in Modern on `--signatures 3` and assert that the kinds fire once K3a and K3b are on main.
4. **A real-content smoke finding for you to triage.**
   - `splash_stagger` "into an aim" (Assault Gun against the Ghillie Sniper) fired 0 times on real content with K3b, so it fails by lesson 19. Check whether the set-up lets the Assault Gun's short gun reach a 360-range sniper before it dies. If not, it is a scenario bug, not a sim one.
   - G6 `dive.bomb` against the sandbag wall reads a value of 55 bp with and without the dive (fired 10 times). A held wall worth about 0.5 points cannot be cut by 5. Report it to the lead as a gate-rule question ("≤ 0 or by ≥ 5" on a near-zero formation), not as a pass or fail of Dive.
Nits:
- `runLane3` teaches the tally its dev-spawned units (`learn`), good. `drop3Counts` on a dev-spawned lane still needs it. Say so in `Drop3Tally`'s doc.
- The `charge` rows report "0 charges begun on the lane" because the Tankette starts charged. Say that in the note, so nobody reads it as a broken Momentum.

## D3-LEAD's rulings round 1 (orchestrator)
The lead's rulings on the tracks' questions are in docs/signatures/PLAN-3.md section 14.1 on main-ipy06f (merged now). Read the part that names your track and act on it in your next push; merge origin/main-ipy06f first.

## d3-gates G3 round 3 (REVIEW-D3S): FIX
- Round 2 is answered:
  - The AI-off test is the twin check, and the book test passes with AI-3 in.
  - The tally credits only the cycle's own run and a stagger that moves nobody.
  - The pinned hashes are gone.
  - `splash_stagger` "into an aim" now fires on real content (6 staggers, the sniper killed).
  - The notes are fixed.
1. **A new failure once the sims are in.** "reads a dev-spawned battle of drop 3's kind cards…" fails in the combined tree at `expect(r.chargeHits + r.glanced).toBeGreaterThan(0)`: both are 0. With K3a and K3b, the EMP switch keeps the Barrier walls off (32 switches, 16 pulses), so nothing glances, and no Tankette lands a charge swing (6 charges begun, all cut short). Every drop-3 kind does fire in that lane: fuse 19, bomb 6, strafe 9, switch 32, marks 14, primed 48, splash staggers 22.
   - Read the built rules from a lane the drop-3 kinds do not touch, or assert on hits and shells.
   - Also mind the split clause: with only K3b on main, "once one kind fires, every kind must" fails, because Fuse and Dive are 0. Make the clause per sim track, or merge GATES-3 only after both K3a and K3b.
2. **Ruling 14.1 REVIEW-1, G6:**
   - Gate Dive's row only where the formation reads at least +2 without it; report it otherwise.
   - Add the forced scenario: a held ball of the wall's cards on Hold against straight shooters, trained in threes.
   - Treat a run with no `dive { telegraph }` as invalid, and add a lock-count column. The Sandbag row (55 bp with and without, 10 locks) shows why.
3. **Ruling 14.1 CONTENT-3-1:** a G1 row for the Conscript's camp beside the Trench Raider's.

Note (orchestrator): this verdict reviewed 1cdce2c; your newer push 807145b goes to round 4. SIM-B3 is now on main-ipy06f and SIM-A3 is not yet: make item 1's battle test hold in both states (per sim track), as the reviewer suggests, so the merge order cannot turn main red.

## d3-gates G3 round 4 (REVIEW-D3S): FIX
- **Rulings 14.1 are done:**
  - G6 plays the forced held-wall row as whole matches.
  - Dive is gated only where the wall reads at least +2 points without it, and reported below that.
  - A dive with no lock is `invalid`, and the lock count stands beside each row.
  - Camps with a changed levy get a G1 row (`campsWithChangedLevy`, tested with the Conscript).
1. **Round 3 item 1 is still open, and now red on main as it stands.** On the base (main + SIM-B3, without SIM-A3), "reads a dev-spawned battle…" fails at line 221: `expected [ 'fuse', 'dive bomb', 'dive strafe' ] to deeply equal []`, because K3b fires but Fuse and Dive cannot. With SIM-A3 too, it fails at line 217: `chargeHits + glanced` is 0, because the switch keeps the walls off and no Tankette lands a charge swing.
   - Make it hold with and without SIM-A3, as you were told. Split the clause per sim track: K3a's kinds fuse, bomb and strafe; K3b's switch, marks, primed and splash staggers.
   - Read the built rules from a lane the drop-3 kinds do not touch.
Nits:
- The scenario notes "the power on the planter waits for K3a" and "an air-hitting power on the diver waits for K3a" are stale once K3a merges. Build those power rows: `fuse_dud`'s power and `dive_aa`'s air power.
- Switch the chip-key check to `kwChipKeys` once C3a merges (you said so).

Note (orchestrator): SIM-A3 and SIM-B3 are both on main-ipy06f now (6e54b9c4, 8c06af0e), and C3a too (e5f3f215). Merge main into your branch, fix item 1 on that base, and build the planter and air-power rows now that K3a is in.

## d3-gates G3 round 5 (REVIEW-D3S): PASS (merge-ready)
Checked at ba6ec51, trial-merged on e08ca62a (clean; it touches only tools/ and tests/integrity).
- `tsc` is clean on both configs, and eslint is clean (19 files). tools/test and tests/integrity: 674 passed, 1 skipped, 0 failed, with K3a and K3b on main.
- **Item 1 is fixed.**
  - The built rules are read from a lane no drop-3 kind touches (Tankette against Barrier Trooper, no EMP). The test asserts charge swings there, and 0 for every drop-3 count.
  - The kind battle asserts shells and deaths, plus "all or none" per sim track (K3a: fuse and dive; K3b: switch, marks, primed, staggers). It holds with and without either track.
- **The power rows are built.** `castAt` in `runLane3` casts, as a command, at each planter as its charge sticks or each diver as it locks. `catchPowers` lists the age's harmful powers that can hit the source, as `powerHits` screens them. The best power judges the row (≥ 90%, and more than without). On `--signatures 3` with the real K3a:
  - `fuse_dud`: a power on the planter gives 100% duds (strafing_run, creeping_barrage, concussion_shells, tank_rush, carpet_bomber; sniper_team 50%).
  - `dive_aa`: a power on the diver gives 100% spoiled (creeping_barrage, sniper_team).
- **kwChipKeys:** the integrity helper now calls CONTENT-3's `kwChipKeys` and checks both the name and the rule key of a non-Flying variant.
Nits:
- `aa_screen` spoils 0% in `dive_aa` with 5 accepted casts. Under ruling 14.1.1 (judged at the cast's start), a cast issued on the lock tick finds the diver still over its own half. That is a timing artefact, not "out of reach". Note it as such, or add a late-cast try inside the last second of the telegraph, the player's timing (A18.17.18: "anti-air meets the diver at the point inside the telegraph").
- K3a and K3b are both on main now, so the per-track "if one fires, all must" is vacuous for a whole-track regression. Tighten it to "every kind fires". SIM-A3's and SIM-B3's own tests already guard each kind, so this does not block.

Merged (orchestrator): ba6ec51 is on main-ipy06f. Your newer push dc9b116 goes to the next round; take the two nits there.
