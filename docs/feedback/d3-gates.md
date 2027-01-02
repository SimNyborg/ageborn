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

## "C3b is in" (4a060bc9): FIX, one row (orchestrator, 2027-01-02)

Everything holds except one scenario. Do the three points of S2-1 (judge the switch on what it does; let the Saboteur pulse more than once; a kind that fired but reads the same on and off is reported as "no signal", a fault of the tool and never of the card), then look for other rows that the new "no signal" mark catches, above all `pulse_window` and the decoys, and say what each of them reads after that. The nits are yours to judge.

Of your notes: the bots that never train the Sky Hermit or the Bug Nanny are read again after DROP2-BOTS lands, and the 13 pairs at or above 0.92 and the failing card rows are T3's list. Commit the matrix only when T3 asks for it.

End with READY FOR REVIEW <commit>, push and stop. The review in full:

FIX (d3-gates 4a060bc95bd85b8f18c70a24c63992782bb45a2d)

### GATES-3 round 6 ("C3b is in", orchestrator 2027-01-01)

Reviewer REV-DEPTH-B, 2027-01-02. Smoke sizes only. There is one S2: the `hardlight_wall` EMP row measures nothing,
and the report blames the card for it. Everything else holds.

#### How I checked

- `git diff origin/main-ipy06f 4a060bc9 -- src`: empty. The branch differs from main only in `tools/signatures/`
  (`drop3.ts`, `drop3Lane.ts`, `drop3Rows.ts`, `drop3Scenarios.ts`), two tools tests, the report and `decisions.md`.
- `tsc --noEmit`: pass. `eslint tools src tests`: clean. `vitest run tools/test`: 52 files, 650 tests passed.
- Reran the dive and hardlight scenarios on `--signatures 3`. Every number in the report's two tables for those rows
  reproduces: `dive_ball` strafe 3.0 points, 5 locks; `dive_aa` strafe 34.4% and 38.7%; a power on the diver 100% at
  once and late; `dive_bait` strafe 5 of 10; hardlight arcs 100%, Shatter 45.1%, EMP 41.1% against 41.1%.
- Played the EMP row by hand, seed by seed, on and off (below). Ran the drop 3 tools' entry points on live, drop 1,
  drop 2 and drop 2 merged, on the branch and on main. Generated drop 3's matrix in a scratch worktree (12,880 pairs,
  not committed) for G4. Read the shard table.

#### (1) Do the scenarios measure what their row says?

- **Strafe rows on Charge: yes.** With the diver's side held at 900 a lone strafer never found a target. On Charge
  (`diverHold = null`, strafe only; the bomb rows keep 900) every strafe row locks (5, 5, 3, 5 and 10 cycles), and
  the new test asks all five to fire. It is also how a strafer plays. One consequence to know: in `dive_aa` the escort
  infantry now walk into the anti-air line too, so the row reads anti-air with an escort in front of it, which is
  the game's situation.
- **Late casts: sound.** `aimFor` schedules the cast at `max(next tick, impact − 10 ticks)` from the dive's
  `impactTick` and the fuse's `blastTick`, and each power is tried at once and late, with the best try judging the row
  and both shown in the note. That matches the lead's ruling that the catch is judged at the cast.
- **The off variants: the `hardlight_wall` EMP row is a row that measures nothing, and the report reads it wrong.**
  See S2-1.

#### (2) `--merge15`

- `--signatures 3` and `--signatures 3 --merge15` give byte-identical output (`shards`), so the flag is implied.
  `--fixture --merge15` is refused with the stated reason.
- The changed modules are read only by the drop 3 CLI and tests. I dumped `drop3Scenarios` and a `runLane3` lane on
  live, drop 1, drop 2 and drop 2 merged, on the branch and on main `07f7a14e`: **byte-identical** (2,574 bytes each).
  The live hash is `ae96420f`, as on main.

#### (3) G4

`drop3.ts g4 --signatures 3` on the freshly generated matrix: 511 fighting pairs, **13** at or above 0.92, the same
list as the report. Recomputed independently in Python from the matrix, with the tool's definition (the profile runs
over every visible card of the group in the matrix, pairs only among fighters): walker_mech / hover_tank 0.985,
photon_knight / star_legionnaire 0.979, trench_raider / bulldog_sergeant 0.966, pulse_trooper / ion_ranger 0.949,
plasma_lancer / graviton_halberdier 0.944, crystal_guard / void_skimmer 0.940. All match. chrono_titan / asteroid_golem
reads 0.918, under the line, as the report says.

#### (4) The shard table

113 batches, about 310,100 matches, load 128 / 107 / 107 / 106 / 107 thousand units: the same on my run. The arithmetic
holds: 555k units at 0.09-0.16 s a unit is 14-25 CPU hours, and the largest shard (128k) is about 0.8-1.4 hours on four
cores. The per-match times were taken with the matrix running beside them, so they are on the slow side. As an
estimate for the first cloud round it is fair.

#### (5) Checks

All green (above).

#### FIX

**S2-1. The `hardlight_wall` EMP row cannot see the switch, and the report books that as card tuning (T3).**
Seed by seed (5 seeds, Barrier Trooper ×3 and Pulse Trooper ×3 held; EMP Saboteur + Pulse Trooper ×n attacking):

| | Score (bp) | Walls switched off | Pulses | Glances | Ticks |
|---|---|---|---|---|---|
| Switch on, every seed | 5893 | 3 | 1 | 72 | 1012-1013 |
| Switch off, every seed | 5893 | - | 1 | 78 | 1030-1036 |

The switch does land: 6 fewer glances, and the fight ends about 20 ticks sooner. But the Saboteur pulses once (its
cycle is 8 s and it walks in first, at 520 ahead of its shooters at 480), and the score only counts who is left at the
end. The same units are left, so on equals off to the basis point on every seed. The row can only register the switch
if it flips the outcome, so "41.1%, the same with the switch off" says nothing about the card. The plain control
(straight lasers, equal gold) reads 80.0%, so the EMP attacker is worse than no EMP in this setup.

Fix (tools only):
1. Judge the switch on what it does. For example: the damage the attacking shooters deal to the units behind the
   walls while the walls are off, against the same ticks with the switch off. Or: the glances a pulse removes, as a
   share of the glances in its window.
2. Give the Saboteur a fair chance to pulse more than once. Start it behind its shooters (or let the row play until
   its second pulse), as a player would send it.
3. In `judged`, report a row whose kind fired (`fired > 0`) but whose score equals its off score as "no signal" (a
   tool read), not as a card fail, so the next such row cannot be booked to T3.

Then read the row again and let T3 judge the card on that number.

#### Nits

1. `dive_bait` strafe passes at exactly its bar (5 of 10 cycles, 50.0%) on 10 cycles. Say in the report that it is a
   10-cycle read on the line.
2. The G4 profile spans every visible card of the group, supports included, and r is sensitive to that. Profiles over
   fighters only give pulse_trooper / ion_ranger 0.910 instead of 0.949, and 16 pairs at or above 0.92 instead of 13.
   The tool's choice follows `static.ts` and is fine. Name it in the report, since X3's G4 list depends on it.

#### Not checked

- The other scenario rows (fuse, heal tags, death blast, volley, pulse, charge, decoy): I reran only the dive and
  hardlight rows. The test suite covers the rest.
- No release-size run, by brief.

## WAR-PATH-WALLS, part 1 (50233fdd): PASS; one more read before anything changes (orchestrator, 2027-01-02)

The map, the tool and the one-thing-at-a-time table are what I asked for, and the "Not done" list is honest. It merges after R9 (new files only). Nothing live changes yet, for this reason:

**The stand-in is too weak to judge the later map.** It reads under 20% on almost every level from Gunpowder on. A level it loses can be a wall, or it can be a level that asks for a move the script does not have (Moss's held line). A18.7.2 names the right instrument: the **tier-matched player bot**. Your map has no such column, and that is my brief's fault, not yours.

**Part 2, one push:**
1. The same map with the player's side played by the Balanced General at the level's own Normal tier, with his own baseline plan for the window, the player's cards at the level's bot level. Live and drop 1, 40 seeds a side, the same seeds. One column each, next to the role's band.
2. **A wall is a level more than 10 points under its role's band with this player.** (That answers your question 3: the band is absolute, so a region that is low as a whole shows.) List also those more than 10 points over it.
3. Put the two readings side by side for the eight Moss levels and the two Kettle levels:
   - Low with both players: a wall. Propose the change.
   - Low only with the stand-in: the level asks for a move. It stays, and the question becomes whether the game teaches the move there (the level's tip, the Result's tip). Say what the tips say today on those levels.
4. Propose again, with both readings for each change. Question 2 is part of this: if Kettle's Gunpowder L3 and L9 are walls with both players, move those two levels (their General or their bot level) and leave his Medieval plan alone. A change that makes three other levels too easy is not one change.

Question 1, Moss: his turtle is the design. He is the General who holds a line, and Charge with a siege troop is the answer. So no change to his personality here.

Step 5 (the look as a player) stays off your list; the orchestrator takes it once the walls are known. READY FOR REVIEW <commit>, push and stop.

## WAR-PATH-WALLS, part 2 (6ef7df57): PASS; three levels move, and one question left (orchestrator, 2027-01-02)

You tested my instrument before you used it and said what it cannot show. That is worth more than the table.

**Rulings**
1. **The bands stay as written and are not re-based.** Neither player is the one they describe: the script is weaker than a person, and the tier-matched bot meets its own equal. So no single reading decides. **We act only where both players are low**, as you did.
2. **These three go live in the version after R9:** Gunpowder L3 to tier offset −1 (Kettle at II; the stand-in from 3.8 / 6.2 to 47.5 / 53.8), Bronze L3 and Bronze L7 to −1 (Moss at 0). Move them from the patch file into the live level data, with their pins, as one commit. Check that the level sheet's tier, stars and rewards read right after it, and that drop 1, the merged and the Samurai map carry it or say why not.
3. Kettle's plan and Ledger on three levels: withdrawn, agreed.

**Part 3: does the answer to Moss work?** We say that Charge with a siege troop beats her line. Nobody has measured it. Before the game tells a player so, play it:
- A scripted player that does only that: the baseline plan for the age with its siege troop; Hold at the flag until the wave is worth about 1.5 times what stands in front of the turrets and holds at least one siege troop; then Charge until the wave is gone; again. Look in `tools/proxies.ts` first: one of the `flag_ball`, `gate_sniper` or save-and-counter scripts may be most of it.
- Play it on Gunpowder L1, L4 and S2, Industrial L3, Medieval L3 and, as the control, on two levels that are not Moss's. Live and drop 1, 40 seeds a side.
- **Near the role's band:** the answer is right. The levels stay, and a UI package teaches it (the level sheet shows the General's own line, which is already in the strings, and the Result gets a loss tip for a held line). Say what the script did that the stand-in did not, in one sentence a player would understand.
- **Still under 30%:** the answer is wrong, and these levels are walls for anyone. Then name what does beat her at tier II to IV (one more script at most), or say that nothing you tried does, and propose her level-side change: her turrets' count or timing on the level, not her personality.

READY FOR REVIEW <commit>, push and stop. Two pushes if that is easier: the three levels first.

## WAR-PATH-WALLS, part 3 (f771769a): PASS; two small reads and one General (orchestrator, 2027-01-02)

"It kept its army at the flag until it was bigger than hers and had a siege troop in it, then sent everything at once." That sentence is the package. The answer works, so the game may teach it, and it goes to a UI package now (docs/briefs/held-line-tip.md, another session).

**Rulings**
1. **Gunpowder L1: agreed, another General.** An intro for a new age should not open with the one General whose answer that age does not have. Take **Pip**. Read him at tier II and at I, with the stand-in, the starter deck and your siege-wave script, live and drop 1, and take the one where the script reads 75-95%. Check what else knows who stands on that level: the map's portrait, the base skin, any line of text, a quest or a star that names Moss.
2. **Gunpowder L4 and Industrial L3: Moss stays.** Read bot level −1 on both with the siege-wave script. Take it where the script lands between 50 and 80%; otherwise leave the level as it is. A level a notch harder than its role, whose answer we teach, is fine.
3. Medieval L3 and Gunpowder S2 stay.
4. The Samurai and merged maps carry the changes as before, unmeasured; note it once.

**One fault to fix in your tool:** `warPathMap.ts:158` fails `npm run typecheck` (`Record<WpDeck, Plan>` has no `tiered`). I fixed it at the merge with `Record<Exclude<WpDeck, 'tiered'>, Plan>`. Please run `npm run typecheck`, which checks both configs; plain `tsc` leaves `tools` out.

One push, READY FOR REVIEW <commit>, and WAR-PATH-WALLS is done. Three parts, and each one corrected the one before it: that is how this should go.

## WAR-PATH-WALLS, part 4 (f4c44f35): PASS, merged for the version after R9; the package is closed (orchestrator, 2027-01-02)

You held the bar I gave you, and the bar was wrong: 75-95% is the band of a player the stand-in is not. I took **Pip at tier I on Gunpowder L1** myself (`warPath.ts`, with your shift table and its test). Fresh seeds 97001, 60 a side, live: 52.1 / 44.2%, against Moss's 8.1 / 5.6. Your three levels read 79.2 / 75.4 (both Bronze) and 45.8 / 44.2 (Gunpowder L3) on the same seeds. Gunpowder L4 and Industrial L3 stay as they are.

Four parts, 35,000 matches, four levels eased and one answer proven. Nothing more on your list; rest until I wake you.
