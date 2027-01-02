# DROP1-RECHECK: drop 1's gates on the A2.7 sim (SIM 10.1.0)

Brief: `docs/briefs/drop1-recheck.md` (wave 2, package 8). Branch `drop1-recheck`, created from `main-ipy06f`
f3e0b07c. No `src/**` file and no `tools/sim-cli.ts` changed on this branch; no retune.

## Summary

- **G1 and its probes** (release size, 27 rows, 108,000 matches): 5 of 27 verdicts change. Four of them now
  clear or miss the ±3 bound by 0.3 point or less; the Crossbowman clears it by 1.3. Three turn to pass (Thracian Raider, Torch Runner,
  Crossbowman), two turn to fail (Elk Chieftain −3.3 against 0, Ursa Paladin +3.3 against its live row). The rows
  run 3 read as clear misses stay misses: Kennel Master (+6.0), Boulder Hurler (+3.7), the Pelt Rager probe (+7.5)
  and today's Shield Bearer probe (+4.0). Tally: G1 17 pass, 5 fail before, 18 pass, 4 fail now; G1P 3 of 5 on both.
- **A2.7 moves the live rows more than the drop rows.** The live War Elephant falls from −1.6 to −10.2 and the live
  Thracian Raider rises from −10.3 to −0.7; their drop rows barely move. That matters for every "drop − live" reading.
- **The cause is A2.7 alone.** A control tree (this tree with `battle.reachRetarget` removed and the two pre-A2.7
  counter matrices restored, content hashes d20a3fe7 and 7261ed9b as in run 3) reproduces run 3's numbers to the
  decimal on all seven rows tried, drop and live. Nothing else merged since run 3 moves drop 1's battles.
- **The War Path table** (15 levels, both decks, 24,000 matches): no verdict changes. 14 of 15 levels are within ±10
  on both decks; Stone L4 stays the one out (easier, +11.8 / +14.2). The largest move is 5.3 points (Bronze L2,
  stand-in), inside the rows' ±6 intervals.
- **The Legion's G6 levers do not reach either release condition of PLAN 10.1 #1.** The testudo adds 0.0 to +0.1
  in G6 on every lever (target +2), because the bots form it in only about 17% of matches; and the Legion's counter
  profile stays a Hoplite's (r 0.965; the Shield Bearer 0.972-0.976). The levers change what a formed testudo is
  worth, not how often it forms. A third lever is needed, and it is the orchestrator's and the lead's call (below).
- **The R4 dry run**: flipping `LIVE_SIGNATURE_DROP` alone breaks every test file (364 suites fail at import). The
  switch-on commit must also list `drop1` in `LIVE_OVERLAYS`, which PLAN 9 R4 does not name. See the last section
  for the second pass.

## How it was run

- Machine: this cloud container, 4 cores, nothing else running except my own batches.
- G1 and G1P: `GATES_SIZE=release GATES_WORKERS=4 GATES_OUT=reports/d1rc/sig1-release
  GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push tools/gates/run.sh <the 22 g1.* and 5 g1p.*
  batches of run.sh list>`. The same commands and seeds as release run 3 (`balance --seed 1`, 1,000 seeds × 2 sides
  a content row, 2,000 on drop 1 and 2,000 on live). Drop content d4973043 (d20a3fe7 before A2.7; the only difference
  is `battle.reachRetarget`), matrix `sig1-c77c3aea` (A2.7's regenerated file; run 3 read `sig1-b0c59377`).
- War Path: `sim-cli sigrows --signatures 1 --mode full --short-seeds 0 --level-seeds 0 --mirror 0 --wp-regions
  stone,bronze,medieval --wp-levels 5 --wp-seeds 200 --workers 4`, the parameters of `reports/r2f/final` (seed 1).
- The Legion: `sim-cli formations --signatures 1 --mode full --ages bronze --formations testudo --workers 4`
  (1,000 pairs, 4,000 matches, breakers at 5 seeds). Each lever in its own throwaway worktree with drop1.ts's testudo
  edited and `tools/counters.ts --signatures 1` re-run (PLAN 10.7: a lever is read on its own matrix), then G4 from
  `sim-cli gates`. The same levers as content patches on the committed matrix (`tools/patches/legion-g6-*.json`,
  `--patch`) as a cross-check.
- Control: a throwaway worktree of this tree with `reachRetarget: 1` deleted from `src/content/raw/economy.ts` and
  `counters.json` and `counters.sig1.json` taken from 01189a3 (the A2.7 base). Its hashes are d20a3fe7 and 7261ed9b,
  run 3's. Six changed rows and Sabertooth re-played there at release size.
- Wall time: G1 and G1P 55 minutes (08:49-09:44 UTC on 2026-12-28), the War Path 11 minutes, the Legion 32 minutes
  (three matrices at 2.4 minutes each), the control 25 minutes. The weekly usage limit stopped the session between
  09:56 UTC on 2026-12-28 and 2027-01-01 19:20 UTC; finished batches were kept and the one cut-off G6 batch was played
  again. About 1 hour 45 minutes of compute in all, so nothing needed sharding. If the G1 table must be re-run on a
  slower or shared machine, shard it by age (Stone 9 rows + Pelt Rager, Bronze 7 + Shield Bearer, Medieval 6 + the
  three Medieval probes), about 20 minutes each at 4 workers.
- Outputs committed (force-added, small): `reports/d1rc/sig1-release/gates.{md,json}`, `reports/d1rc/wp/sigrows.{md,json}`,
  `reports/d1rc/legion/*/formations.{md,json}`, `reports/d1rc/pre/sig1-release/gates.md`. The per-batch reports stay in
  the container (git-ignored).

## G1 and G1P: run 3 (SIM 10.0.0) against now (SIM 10.1.0)

Win-rate delta in points, 95% CI of the new value; "drop − live" is the paired difference G1 judges when a row
misses 0. Run 3 is `reports/rel3/reports/sig1-release/gates.json` (measured commit 4b84628). Bound: the estimate
within ±3 and its CI within ±6, of 0 or of the live row.

| Row | Drop: run 3 → now | Live: run 3 → now | Drop − live: run 3 → now | Verdict |
|---|---|---|---|---|
| sabertooth | −0.3 → +0.9 [−1.0, 2.8] | −0.6 → −0.6 | +0.4 → +1.5 [−1.2, 4.3] | pass → pass |
| hunting_wolves | −9.4 → −9.2 | −11.0 → −9.6 | +1.6 → +0.4 [−2.5, 3.3] | pass (live row) → pass (live row) |
| hide_shield | −0.8 → +0.1 [−2.1, 2.2] | +6.9 → +8.7 | −7.6 → −8.6 | pass → pass |
| torch_runner | −3.9 → **−2.9** [−5.1, −0.7] | +14.5 → +14.2 | −18.4 → −17.1 | **fail → pass** |
| bolas_thrower | +7.1 → +8.1 | +6.1 → +5.5 | +1.0 → +2.6 [−0.3, 5.5] | pass (live row) → pass (live row) |
| woolly_rhino | −1.9 → −1.0 [−3.1, 1.2] | +1.6 → +1.3 | −3.5 → −2.2 | pass → pass |
| boulder_hurler | +4.0 → +3.7 [1.7, 5.7] | −0.1 → +0.3 | +4.2 → +3.4 [0.5, 6.3] | fail → fail |
| beast_caller | +0.4 → +0.7 | +0.4 → +0.3 | 0.0 → +0.5 | pass → pass |
| elk_chieftain | −2.5 → **−3.3** [−5.5, −1.2] | +9.5 → +8.4 | −12.0 → −11.8 | **pass → fail** |
| scorpion | −0.1 → −0.4 | +0.9 → +1.7 | −1.0 → −2.1 | pass → pass |
| shield_bearer | −0.2 → −1.5 [−3.7, 0.7] | −4.3 → −3.9 | +4.2 → +2.4 | pass → pass |
| thracian_raider | −3.3 → **−2.9** [−5.1, −0.7] | −10.3 → −0.7 | +7.0 → −2.2 [−5.3, 0.9] | **fail → pass** |
| war_elephant | −1.1 → −2.1 [−4.1, 0.0] | −1.6 → **−10.2** | +0.5 → +8.2 | pass → pass |
| belly_bowman | +2.7 → +1.4 | +1.5 → +0.4 | +1.1 → +1.0 | pass → pass |
| aulos_piper | −0.1 → +0.3 | +0.3 → −0.2 | −0.4 → +0.4 | pass → pass |
| minotaur | −0.5 → −0.4 | −0.1 → +2.0 | −0.4 → −2.4 | pass → pass |
| ursa_paladin | +26.6 → +27.3 | +26.4 → +24.1 | +0.2 → **+3.3** [0.8, 5.8] | **pass (live row) → fail** |
| flailman | +0.1 → +1.7 [−0.4, 3.8] | −9.6 → −10.2 | +9.7 → +11.9 | pass → pass |
| brigand | −2.4 → −2.4 [−4.5, −0.2] | −0.6 → −1.5 | −1.8 → −0.9 | pass → pass |
| crossbowman | −3.6 → **−1.7** [−3.8, 0.5] | −0.4 → +0.4 | −3.2 → −2.1 | **fail → pass** |
| kennel_master | +6.0 → +6.0 [3.9, 8.0] | −2.1 → −1.3 | +8.1 → +7.3 | fail → fail |
| mangonel_cart | −0.1 → −2.7 [−4.7, −0.7] | 0.0 → +0.1 | −0.1 → −2.9 | pass → pass |
| G1P pelt_rager (Bonker) | +9.6 → +11.0 | +1.9 → +3.5 | +7.7 → +7.5 [4.6, 10.4] | fail → fail |
| G1P shield_bearer, today's (Hoplite) | +0.1 → +0.1 | −4.3 → −3.9 | +4.4 → +4.0 [1.1, 7.0] | fail → fail |
| G1P squire_pair (Footman) | −11.1 → −10.3 | −8.7 → −7.4 | −2.5 → −2.9 [−5.7, 0.0] | pass → pass |
| G1P yeoman_archer (Longbowman) | +2.3 → +2.7 | +1.8 → +0.9 | +0.6 → +1.8 | pass → pass |
| G1P greatsword_knight (Destrier) | +2.5 → +2.1 | +3.1 → +1.3 | −0.5 → +0.9 | pass → pass |

**The five changed verdicts.** The control tree reproduces each row's run-3 values exactly (drop and live, to the
decimal), so each change is A2.7's: its retarget rule plus the two counter matrices it regenerated. Same seeds on
both trees, so these are not new samples; they are the same matches played under the new targeting.
- **Torch Runner** −3.9 → −2.9 and **Thracian Raider** −3.3 → −2.9: both raiders sat 0.3-0.9 past −3 and move one
  point toward even. A possible mechanism (not traced): under A2.7 a troop whose target left its reach turns to the
  nearest one in reach instead of chasing, so fewer defenders may chase a raider down the lane. Both pass now
  only by 0.1 point.
- **Crossbowman** −3.6 → −1.7: the clearest move, +1.9. Not traced; a likely reason is that a shooter whose target walks out of
  reach now fires at what is in reach instead of walking forward.
- **Elk Chieftain** −2.5 → −3.3: 0.3 past −3. Its live row is +9.5, so it cannot pass on the live reading either; a
  small move across the bound.
- **Ursa Paladin** against its live row, +0.2 → +3.3: the drop row barely moves (+0.7), the live row falls 2.3. The
  card is +27 in both contents (a Legendary showpiece judged against its live row), and the failure is 0.3 past +3.

**Moves that change no verdict but matter.** The live War Elephant (−1.6 → −10.2) and the live Thracian Raider
(−10.3 → −0.7) are A2.7's own effects on the live game, not drop 1's; the drop rows of both barely move. Mangonel
Cart (−0.1 → −2.7) and Flailman's drop row (+0.1 → +1.7) are the largest drop-side moves that keep their verdict.

**Reading for the lead** (no retune done, as the brief says): the table is as close to run 3's as run 3 was to run
2's. The lead's 10.8 reading, "within about 4 points of even, Kennel Master the one clear case", still describes it.
Elk Chieftain and Ursa Paladin join the "within 4 points" list; Torch Runner, Thracian Raider and Crossbowman leave
it. The owner's list item 2 in PLAN 10.8 stays as worded.

## The War Path table: R2F's final table (SIM 10.0.0) against now (SIM 10.1.0)

The new player's win rate, drop − live in points with the new 95% CI of the paired difference; 200 seeds × 2 sides a
row (400 matches a deck and content). Before: `reports/r2f/final` (`r2f-gates.md`, f2-lead 429c3acf). The line: a
level more than 10 points harder on either deck is retuned or reported, more than 10 easier is reported (PLAN 10.9).

| Level | Stand-in: before → now | Starter: before → now | Within ±10 on both |
|---|---|---|---|
| Stone L1 (Grogg) | 0.0 → 0.0 | 0.0 → 0.0 | yes → yes |
| Stone L2 (Pip) | −0.6 → −1.1 [−3.6, 1.3] | −0.2 → −0.3 [−2.3, 1.8] | yes → yes |
| Stone L3 (Pip) | −0.6 → −1.1 | −0.2 → −0.3 | yes → yes |
| Stone L4 (Kettle) | +11.4 → +11.8 [5.8, 17.7] | +12.9 → +14.2 [8.2, 20.3] | no, easier → no, easier |
| Stone L5 (Kettle) | +5.2 → +5.1 [−0.2, 10.4] | +5.8 → +6.6 [0.6, 12.6] | yes → yes |
| Bronze L1 (Pip) | −1.4 → −1.3 | −0.6 → −2.3 [−4.6, 0.1] | yes → yes |
| Bronze L2 (Kettle) | +2.5 → −2.8 [−8.6, 3.1] | +2.0 → 0.0 [−5.9, 5.9] | yes → yes |
| Bronze L3 (Moss, bot 1) | +4.2 → +2.9 [−3.4, 9.2] | +2.9 → +4.0 [−2.5, 10.5] | yes → yes |
| Bronze L4 (Pip) | +3.1 → −0.1 | −1.0 → +0.3 | yes → yes |
| Bronze L5 (Ledger, bot 1) | −3.5 → −3.6 [−8.4, 1.1] | −0.8 → 0.0 [−5.5, 5.5] | yes → yes |
| Medieval L1 (Kettle) | −2.4 → −1.8 [−7.5, 4.0] | −7.2 → −7.5 [−13.4, −1.6] | yes → yes |
| Medieval L2 (Ledger, bot 2) | +4.4 → +8.5 [4.0, 13.0] | +2.4 → +2.1 [−2.7, 7.0] | yes → yes |
| Medieval L3 (Moss) | −2.1 → −2.9 [−10.2, 4.4] | −2.0 → +1.1 [−5.3, 7.5] | yes → yes |
| Medieval L4 (Kettle) | −0.2 → −0.9 | −1.4 → −1.5 | yes → yes |
| Medieval L5 (Boomsworth) | +6.2 → +3.5 [−3.2, 10.2] | +3.8 → +4.8 [−1.6, 11.1] | yes → yes |

**No verdict changes.** The largest moves are Bronze L2 on the stand-in (−5.3) and Medieval L2 on the stand-in
(+4.1, now 8.5 easier on drop, with its CI reaching 13.0: the level to watch if a later change makes drop 1 easier
there). Medieval L1 on the starter deck stays the largest harder gap, −7.5 (the Destrier Knight, PLAN 10.9). R4's
War Path condition holds on SIM 10.1.0 as it did on 10.0.0: no early level is more than 10 points harder.

## The Legion: G6 lever measurement (PLAN 10.1 #1)

PLAN 10.1 #1 holds the Legion back until its four sounds exist (not measured here), its testudo adds at least +2 in
G6 (levers `bp` 7,000 → 7,500 and pace 50% → 60%), and it does one thing a Hoplite cannot (counter profiles
correlate 0.987 on SIM 10.0.0). The second and third conditions, on SIM 10.1.0:

| Lever | Matrix | G6: testudo's value to the Legion (card row, 1,000 pairs) | Testudos formed a match (bots) | Neutral scene (vs Javelineer, on − off) | G4: r with the Hoplite | r with the Shield Bearer |
|---|---|---|---|---|---|---|
| as is (bp 7,000, pace 50%) | sig1-c77c3aea | +0.1 [−0.2, 0.3] | 0.175 | +6.6 | 0.966 | 0.976 |
| bp 7,500 | sig1-acfb9083 | +0.1 [−0.2, 0.4] | 0.182 | +6.9 | 0.965 | 0.975 |
| pace 60% | sig1-c56d6959 | +0.1 [−0.2, 0.4] | 0.173 | +4.2 | 0.965 | 0.975 |
| both | sig1-db642648 | 0.0 [−0.3, 0.3] | 0.163 | +4.1 | 0.965 | 0.972 |

The patch cross-check on the committed matrix (`tools/patches/legion-g6-*.json`) reads the same values to the decimal
(+0.1, +0.1, 0.0; neutral +6.9, +4.2, +4.1): the regenerated matrix does not change the bots' Legion play here.
The breakers (Scorpion, War Chariot, Tragic Chorus) pass on every lever.

**Reading.**
- **Neither condition is met by either lever or both.** The G6 row is +0.1 at most, against +2. The r with the
  Hoplite stays 0.965 against 0.92 (the 0.987 of SIM 10.0.0 is 0.966 on 10.1.0 before any lever).
- **Why the levers cannot work:** the bots form a testudo in about one match in six (0.16-0.18 a match, about the
  same on every lever), so a 1,000-pair G6 row measures a formation that is almost never there. Where it does form
  (the neutral scene, formed by hand), it is worth about 7 points; `bp` 7,500 adds 0.3 of that and the faster pace
  takes 2.4 away (not traced).
- **What would:** a lever on how often the testudo forms in bot play (its `linkLu` 40 and `openLu` 50, `quietMs`
  1,500 and `relockMs` 2,000, or the bots' Legion plans in SIG-AI's rules), not on what a formed one is worth. The
  distinctness condition needs a counter-profile change: a thing the Hoplite does not do (for example a real cut
  against ranged damage in the matrix duels, where the Legion now reads almost as a Hoplite). Both are design and
  balance work for after R4 and for the orchestrator to assign; the brief forbids a retune here.

## R4 dry run (throwaway worktree, never pushed)

A worktree of f3e0b07 with `LIVE_SIGNATURE_DROP` 1 and `SIM_VERSION` 11.0.0 (PLAN 9 R4's first bullet), then tsc
(both projects), the two counter-matrix checks and the whole vitest suite.

**Pass 1, the constant alone:**
- tsc passes.
- `tools/counters.ts --check` fails for the live matrix and for `counters.sig1.json`: the input hash carries
  `SIM_VERSION`, so both go stale at 11.0.0. R4 regenerates the live one on drop 1 (its bullet on `counters.json`);
  it must regenerate `counters.sig1.json` too, or delete it with its lazy import, as R4 says, in the same commit.
- vitest: **364 test files fail at import** with "Unknown signature drop 1 (defined: 0-0)".
  `src/content/index.ts:95` builds the live content from `LIVE_OVERLAYS`, which is still `[]`
  (`src/content/raw/signatures/index.ts:98`). The file's own header (line 12) says the switch-on also lists `drop1`
  there; PLAN 9 R4 does not. **R4's checklist needs that line.**

**Pass 2, with `LIVE_OVERLAYS = [drop1]` (and `import { drop1 } from './drop1'`) and both matrices regenerated**
(`tools/counters.ts` and `--signatures 1`, both exit 0): tsc passes; vitest runs 2,502 files, 12,105 tests: **135
tests fail in 55 files**. No golden file test fails. By kind (the full list is in
`reports/d1rc/r4b/vitest.json` in the container; the log of the run is summarised here):

1. **Breaks that need code, not a re-pin** (these would block the switch-on commit):
   - **Drop 1 is applied twice.** `contentFor({ signatures: 1 })` in `src/content/drops.ts` lays the drop overlays on
     the live content, which now already holds drop 1: "Signature drop 1: "amazon_rider" is not in kettle's bronze
     plan" (`signatures.drop2.test.ts`, `signatures.test.ts`) and "footman has no resist" (`strings.test.ts`). Every
     tool and test that asks for drop 1 or 2 by number needs the pre-drop base, or `overlaysUpTo` from
     `LIVE_SIGNATURE_DROP + 1`.
   - **The held-back Legion enters the live content** without a manifest entry: `tests/integrity/ids.test.ts`
     ("unit.legion" has no manifest entry), `release.test.ts` (`['legion']`), `manifest.test.ts` (168 against 167).
     Either the manifest gets `unit.legion` or the release gate keeps it out of the live manifest check.
   - **The tools still measure drop 1 against the live game, which is now drop 1**: `gates.lists.test.ts`
     (no changed ages), `signatures.static.test.ts`, `signatures.switch.test.ts` (6), `signatures.report.test.ts`
     (13), `signatures2.test.ts` (3). R4's "the tools' live drop is drop 1" is a code change in `tools/lib/signatures.ts`
     and `tools/gates/lists.ts`, not a flag.
2. **Expected re-pins R4 already names** (the live hash, drop 0 pins, the live regression): `compile.test.ts` (5),
   `shogun.test.ts`, `merge15.test.ts` (content and sim), `signatures.drop3.test.ts`, `upgradePaths.test.ts`,
   `mint.switch.test.ts`, `counters.test.ts` and `signatures.counters.test.ts` (the regenerated matrices' pins),
   `src/ai/test/signatures.live.test.ts` (11 recorded matches), `signatures3.identity.test.ts`,
   `signatures3.hash.test.ts`, `ui3Inert.test.ts`, `sigSwitch.test.ts`, `matchSetup.test.ts`.
3. **Tests that pin drop 0's live game and read the drop's rules as off** (each needs its expectation moved to
   drop 1, one by one): `cards.test.ts` (17; role counts 17 against 20), `model.test.ts`, `forts.test.ts` (3),
   `signatures.drop1.test.ts` and `signatures.formations.test.ts` (formations live), `signatures.testudo.test.ts`,
   `sigCaptions.test.ts`, `keywordChip.test.tsx`, `trayKeywords.test.tsx`, `cardDetail/signatures.test.tsx` (4),
   `showcase/signature.test.ts`, `showcaseScript.test.ts`, `showcaseStage.test.ts`, `render/signatures.test.ts`,
   `signaturesView.test.ts`, `eventMapper.test.ts`, `realSim.test.ts`, `army.test.ts`, `levelMarksAges.test.ts` (3),
   `unitSheets.test.ts`, `realContent.test.ts`, `mint.test.ts` (sim), `signatures.warPath.test.ts`,
   `signatures.summons.test.ts` (the Kennel Master's summons duel on the regenerated matrix), `exploits.test.ts` and
   `signatures.proxies.test.ts` (the drop's proxies join the live B12 list).
4. **Timing and behaviour pins that move with drop 1's battles:** `tutorial/retime.test.ts` (evolveReady 1,111 ms
   against 1,048 pinned), `ai/paths.test.ts` (11 against > 12), `tools/lead.test.ts`, `app/modesReplay.test.ts`
   ("match did not end" within its budget). Each needs a look, not only a new number: the onboarding e2e R4 names
   is the same kind of check.

**Golden numbering:** no golden is needed by this dry run (no golden test failed; goldens 01-18 play frozen
fixtures). R4 re-records goldens 01-18 for the version string only; a new golden, if R4 adds one, takes the next free
number at merge time (20 on today's tree, after `19-reach-retarget.json`).

**For R4's checklist** (PLAN 9): add the `LIVE_OVERLAYS` line, the double-application fix in `drops.ts`, the
Legion's manifest entry or exclusion, and the tools' live-drop change; then the re-pins of kinds 2-4. About 135
tests in 55 files move in the switch-on commit.

## Decisions taken where the brief left a choice

- **Levers read on regenerated matrices**, as PLAN 10.7 requires of a card lever, with the patch reads kept as a
  cross-check. They agree, so the committed patches are enough to repeat the measurement on the live tree.
- **A control tree** rather than trusting that nothing else moved drop 1 since run 3: the branch's history has 143
  commits in sim, AI and content since 4b84628, most behind other switches. The control proves they are inert on
  drop 1's G1 rows.
- **The control's first pass kept A2.7's live matrix** by mistake (its live rows moved and its drop rows matched).
  The second pass restored the pre-A2.7 live matrix as well; only that pass is used above.
- **The forced row** (the Legion in threes) is not part of G6 at full mode on this tree (`forced: null`); the card row
  is the bots' own play, which is what the release condition asks about.

## Not done

- The Legion's sounds (condition 1) are not this package's.
- No retune, by the brief. The levers that could meet condition 2 and 3 are named above, not measured.

## Questions for the orchestrator

1. Does the Legion's release condition stay "+2 in G6 from `bp` or pace"? On SIM 10.1.0 neither lever can meet it,
   because the bots rarely form the testudo. A formation-rate lever (or SIG-AI work) is the next measurement.
2. Should PLAN 9 R4's checklist name what the dry run found (`LIVE_OVERLAYS`, the double application in `drops.ts`,
   the Legion's manifest entry, the tools' live drop, `counters.sig1.json`)? I filed it as
   `docs/requests/drop1-recheck-r4-checklist.md`.

## R4-PREP (push 2, 2027-01-01)

The orchestrator's package after push 1 (`docs/feedback/drop1-recheck.md`): make drop 1's switch-on a small, safe
commit, with everything else done now behind the switch and the live game byte-identical.

**What changed on the branch** (no content data, no `tools/sim-cli.ts`; in `src/render` and `src/ui/hud` tests only):
- **Nothing is applied twice.** `contentFor` and `buildTables` already built from the tables before any drop; the faults
  were callers that passed the live meta tables (`metaTables`) as the base: `tools/signatures/report.ts` (the gate
  table's static gates) and six content tests. They pass `baseMetaTables` now.
- **The held-back Legion** joins `tests/fixtures/pausedWave.ts`'s gated list automatically: the list is now the
  paused wave plus every held-back new unit of the live overlays (empty at drop 0). So every art, id, sound and release
  check that already skipped a gated wave skips the Legion while `released: false`, says why in the fixture, and fails
  again the day it is released without its art. `tests/fixtures/allReleased.ts` opens the live tables (drops applied),
  and gives the A5 tables their drop-0 twin (`contentAllReleasedBeforeDrops`). `src/meta/test/release.test.ts`'s
  Cosmic-save test now waits for the Cosmic wave to be gated, not for any gated card. `levelMarksAges.test.ts` counts
  released troops.
- **The tools' "live" follows `LIVE_SIGNATURE_DROP`** (it already did in `tools/lib/signatures.ts`), and the reference of
  drop n is now drop n − 1 by name in every case (`referenceContent`): drop 1 is measured against drop 0 after the
  switch-on, not against itself. `src/content/drops.ts`'s `counterFileFor` reads a registered file for a drop below the
  live one (drop 0 after the switch-on, optional: PLAN R4 step 4). `mintContentFor()` builds on the live drop by
  default, not always on drop 0.
- **Kind 3, the tests:** every test that read the live content as "the game before the drops" now builds drop 0 by name
  (`contentFor({ signatures: 0 })`, the same object while drop 0 is live): in all 42 test and fixture files changed, in content, sim, render, UI, tutorial,
  app and tools. Where a test only makes sense while drop 1 is above the live drop (the drop-1 gate tools' settings, the
  `?dev=1&sig=1` preview, drop 1's own matrix file, the summons duel "until the switch-on"), it runs only then
  (`it.runIf(LIVE_SIGNATURE_DROP < 1)`), with the reason next to it: 13 tests in 6 files. No assertion was weakened.

**Proof that nothing moved at 0** (this branch against `main-ipy06f` efbdff7b, the same commands on both trees):
- Content hashes: live `ae96420f`, drop 0 `ae96420f`, drop 1 `d4973043`, drop 2 `401860da`, Mint `31be2c6f`, on both;
  `SIM_VERSION` 10.1.0, `LIVE_SIGNATURE_DROP` 0.
- The batch (`sim-cli balance --signatures 1` with live rows, two G1 rows at 60 matches; a live Bonker mirror, 40 matches;
  three B12 proxies, 20 matches each; the War Path's Stone and Bronze levels 1-3, 10 seeds): the report files are
  identical field for field except `avgMatchMs`, a timing.
- The whole vitest suite passes at 0 (below), goldens included.

**Kind 4, what changes for a player with drop 1 on:**
- **The tutorial, match 1** (`retime.test.ts`; nothing changed in the tutorial): the player still wins, reaches the
  Future and Grogg stays in the Stone Age. The beats land in the A8 order. The match is about 12 s longer: first kill
  0:19.0 (pinned 0:18.3), evolve ready 0:55.6 (0:52.4, +3.2 s, 0.2 s past the 3 s tolerance), Medieval 0:59.6 (0:56.6),
  Arrow Storm ready 1:04.0 (same), Gunpowder 1:32.6 (1:23.6), Modern 1:53.6 (1:43.1), Future 2:17.6 (2:05.6), Grogg
  falls 2:22.1 (2:10.0). The early beats hold; the middle ages stretch, as drop 1 makes Stone to Medieval fights last
  longer. The lead either accepts the new times (`MATCH1_TIMING`) or tunes match 1.
- **Matches 1 and 2 in the browser:** `tests/e2e/onboarding.spec.ts` (Battle, match 1, capsule 1, the hub, match 2,
  capsule 2, the forced upgrade, the Ladder hub) passes on the switched build in Chromium, and its Leave-battle test too.
- **`src/ai/test/paths.test.ts`:** item 12's "calm" bot option ranks 11 turrets against the default's 12 or more over
  three seeds on drop 1. The upgrade paths are behind their own switch (off): no player sees it; item 12's owner reads
  it on drop 1 before that switch-on.
- **`tools/test/lead.test.ts`:** the lead prototype (behind its switch, off) sends a lead command that is rejected for a
  reason the test does not explain on drop 1. No player effect; the prototype's owner re-reads it.
- **`src/app/test/modesReplay.test.ts`:** a Standard War on those seeds runs past the test's 12-minute fast-forward. A
  test budget, not a game limit: raise it at R4.

**The checklist** is PLAN 9 R4, rewritten as ten steps with the commands. Followed in a throwaway worktree (this branch
plus the switch patch: the constants, `LIVE_OVERLAYS`, `SIM_VERSION` 11.0.0 and `counters.json` regenerated): tsc passes
and the vitest suite runs 12,121 tests with 30 failures in 14 files, all of them step 5's pins (26, in 10 files) or
step 6's four readings. Found while writing it: `counters.sig2.json`, `counters.m15.sig2.json` and
`counters.shogun.sig2.json` also go stale at 11.0.0 (their tests only report it), so step 4 regenerates them.

**Checks at 0 on 505a136b** (`LIVE_SIGNATURE_DROP` 0): `npm run typecheck`, `npm run lint`, the whole vitest suite (631
files passed, 1 skipped; 12,118 tests passed, 3 skipped) and `npm run build` are green.

READY FOR REVIEW 505a136b0

## R4-PREP round 2 (push 3, 2027-01-01)

The review (`docs/reviews/r4-prep-r1.md` on `rev-r4-prep`, FIX 505a136b) and the orchestrator's rulings, each taken:

1. **Drop 0 keeps its own matrix.** `src/content/generated/counters.sig0.json` (today's `counters.json` under the hash
   `sig0-339bf5f5`, a test holds the two equal while drop 0 is live) is registered as `0:` in `SIGNATURE_COUNTERS`;
   `counterFileFor` throws for a drop below the live one without a file, naming `npx tsx tools/counters.ts --signatures
   <n>`. PLAN R4 step 4 regenerates and checks `--signatures 0` with the others; the 10 drop-0 matches and the identity
   row left step 5 (they stay on their old pins in the rehearsal).
2. **Assertions that hold at 0 and at 1:** "compiles the live content from the live tables" compares the live tables by
   value and compiles from them; "contentFor the live drop" lost its drop-0 line; merge15's eight-ages test uses
   `LIVE_SIGNATURE_DROP`; the fuzz case plays drop 0 by name (`fuzzCase(i, live)`; its random plans now draw from that
   content too); `signatures.drop3.test.ts` compares `PINS[0]` with drop 0.
3. **Steps 6 and 7:** `paths.test.ts` and `lead.test.ts` read drop 0 by name, each with one line that drop 1 is still to
   be read before its switch goes on; `modesReplay.test.ts` fast-forwards 20 minutes.
4. **Five files run for drop 0 and the live drop** (`describe.each`, one entry while they are the same): `realSim`,
   `matchSetup`, `forts`, `realContent`, `eventMapper`. On the switched tree 7 of their 212 tests needed drop 0 and now
   name it (`it.runIf(drop === 0)`, with the reason): A16.14.4's L1 fort numbers, the trap budget's exact percentages
   (its 60-120 band now runs on both drops), the local sim shim, the Roar's ring, item 58 phase B's Ladder seed.
   `fx.stagger_daze`, `fx.swing_fizzle` and `fx.cover_zone` joined `designIds.ts`'s effect list (realSim stopped at each
   in turn). **Follow-up after R4:** the other 26 files keep a file-level drop 0: `cards`, `compile`, `strings`,
   `signatures.drop1`, `signatures.drop2`, `signatures.schema`, `signatures.warPath`, `signatures.counters` (content);
   `signatures.testudo`, `merge15` (sim); `showcaseScript`,
   `showcaseStage`, `signatures`, `signaturesView`, `showcase/signature` (render); `keywordChip`, `trayKeywords`,
   `army`, `model`, `cardDetail/signatures` (UI); `sigCaptions` (tutorial); `signatures.formations`, `signatures.proxies`,
   `signatures.static`, `signatures.report`, `signatures2` (tools).
5. **The tests of the drop above live** use `ABOVE = LIVE_SIGNATURE_DROP + 1` (drop 2 once drop 1 is live, with the
   Steam Tractor in Industrial where drop 1 names the Woolly Rhino and the Minotaur; the Legion's lines only for drop 1):
   the seven in `signatures.switch.test.ts`, the `?sig=` preview and the Mint switch. Green at 0 and on the switched
   tree. The `counters.sig1.json` tests, the summons duel and the drop-1 War Path bot-level test stay pinned.
6. **`matrixFreshness`** leaves out the `sig<n>-` prefix at the live drop, with a test at the live drop.
7. **The merged builds' matrices:** not regenerated here (DROP2-NUMBERS did it on `main-ipy06f`); step 1 now requires a
   clean `--check` for all five files before the switch, and step 4 regenerates all five at 11.0.0.
8. **The checklist's smaller points:** the smoke table's first half moved into step 1; its expected differences are
   complete; the Crossbowman became the Woolly Rhino (a Stone card in `w1.stone`); step 4 says about 15 minutes for the
   five matrices in parallel; step 7 names the three e2e specs (the full suite is CI's).
9. **The tutorial:** match 1's measured drop-1 times are `MATCH1_TIMING_DROP1` (`src/tutorial/scripts.ts`), and the
   retiming test reads the live drop's table; no number of match 1 changed. The reviewer's "what to watch" is in
   `docs/PROGRESS.md`.
10. **The two lines on screen** are not small changes (a caption rule; a hint text with a recorded voice line), so they
    are a request: `docs/requests/drop1-recheck-two-tutorial-lines.md`.

**The rehearsal** (throwaway worktree of this branch, PLAN 9 R4 steps 1-7 as written, the switch itself stays off).
What was not as written:
- **Step 1's `--check`:** `counters.m15.sig2.json` and `counters.shogun.sig2.json` are stale on this branch at 10.1.0.
  Expected: DROP2-NUMBERS regenerated them on `main-ipy06f`, which this branch did not merge (no conflict). The check
  works as the step says.
- **Step 7's lint** found one unused import I had left in `signatures.drop3.test.ts` (fixed).
- **Step 5:** the fuzz case still moved, because its random plans drew from the live content; fixed (item 2).
  `signatures.drop3.test.ts` no longer moves, so it left the list. Everything else failed exactly as step 5 lists it:
  10 tests in 6 files, all of them the live hash or a recorded live match.
- Steps 2-4 as written: tsc passes, the five matrices regenerate in 10 minutes in parallel, and every `--check` is
  clean after them. Steps 8-10 were not rehearsed again (round 1 did them).


**Checks at 0 on a44fab31** (`LIVE_SIGNATURE_DROP` 0): typecheck, lint, the whole vitest suite (631 files passed, 1
skipped; 12,120 tests passed, 3 skipped) and the build are green.

READY FOR REVIEW a44fab31d

## DROP1-MODERN-LANE (push 4, 2027-01-02)

Brief `docs/briefs/drop1-modern-lane.md`; source `docs/requests/sig-modern-lane.md` on `drop2-play-review`. Branch
`drop1-recheck` started again from `origin/main-ipy06f` 630efbe8 (it holds every earlier push of this branch).

**1. The trace.** In `w1.modern`, mono Bazooka Troopers (L7) against mono Tankettes (L8), seeds 60001, 60002 and 60007
(60002 and 60007 are Tankette wins on drop 1; all three are Bazooka wins on live):
- Every Tankette dies to exactly **8 Bazooka rockets** (the deaths at ticks 438-441, 797-801 and 1,802-1,814 in all three
  seeds), and the first Bazookas die to 4 shells. The early deaths land within 3-4 ticks of each other from seed to
  seed; the seeds part later, in the clashes after 1:00 (not traced to the single swing; the seeded coin orders first
  swings there, and at an 8-hit race a few ticks decide).
- **The breakpoint:** an L7 rocket on a Tankette is 64 × 1.30 × 3 (armored) = 249.6; an L8 Tankette has 1,378 × 1.35 =
  1,860.3 HP. Seven rockets give 1,747.2, 113.1 short, so it takes eight (9.6 s of one Bazooka's fire). A Tankette's
  shell is 99 × 1.35 = 133.65 against an L7 Bazooka Trooper's 363 × 1.30 = 471.9 HP: four shells (three give 400.95).
  Seven rockets need damage 69 (69 × 1.30 × 3 = 269.1; × 7 = 1,883.7). An HP lever would need 412 (five shells), +13%.
- With damage 69 the same seeds show every Tankette dying to **7** rockets (ticks 414-417 instead of 438-441).

**2. The smallest number** (scan: 200 seeds, block 60001, drop 1 with a patch; level-up row): damage 64 → 60.0%, 66 →
61.0%, 67 → 61.0%, 68 → 61.5%, **69 → 85.0%**. Only the breakpoint moves the row. At damage 69 on the committed tree
(drop 1 `b8bd265c`, its matrix regenerated), two fresh blocks of 500 seeds, each seed on both sides:

| Row (`w1.modern`, drop 1) | Block 80001 | Block 90001 | Bar |
|---|---|---|---|
| Bazooka L7 vs Tankette L8 | **85.4% [82.5, 88.2]** | **83.8% [80.7, 86.8]** | ≥ 70 |
| equal level (L7) | 99.4% [98.7, 100.1] | 98.4% [97.3, 99.5] | ≥ 70 |
| mono Heavy vs tier VII | 0.8% [0.2, 1.4] | 0.9% [0.3, 1.4] | ≤ 35 |

The Bazooka Trooper is a baseline card (no G1 row of its own); G1 reads it through its probe, the Sticky Bomber in its
slot (`sim-cli probes`). At release size (2,000 matches a content, seed 1): drop −7.2 [−9.3, −5.2], live −5.0
[−7.2, −2.9], **drop − live −2.2 [−5.1, +0.8]: within ±3, a pass**.

**3. Where it lives.** `src/content/raw/signatures/drop1.ts`, a `modern` block in drop 1's overlay with the reason in a
comment (right only with the seeded coins, so it comes and goes with the switch). Drops 2 and 3, the merged and the
Samurai builds inherit it. Moved pins: drop 1 `d4973043` → `b8bd265c`, drop 2 `a6c6e5b2` → `effad0e1`, merged drop 2
`3a3149a0` → `430d838f`, drop 3 `760f5fa6` → `5a3b559b`, the Samurai builds `60691516` → `3855656f` and `7e2f5720` →
`9dcd7843` (`merge15.test.ts`, `shogun.test.ts`, `signatures.drop3.test.ts`); drop 2's recorded Modern match in
`signatures3.identity.test.ts`; `gates.lists.test.ts` (Modern is now a changed age of drop 1); `signatures.drop1.test.ts`
("every card outside the three ages as live" names the Bazooka Trooper's damage as the one exception). Regenerated:
`counters.sig1.json`, `counters.sig2.json`, `counters.m15.sig2.json`, `counters.shogun.sig2.json`; all six `--check`
runs are clean. The live content (`ae96420f`), drop 0 and their matrices do not move.

**4. The other seven ages on drop 1** (block 60001, 500 seeds, once; equal level / level-up / mono Heavy vs VII):
Stone 94.6 / 94.2 / 1.3; Bronze 94.2 / 100 / 0.0; Medieval 100 / 100 / 0.0; Gunpowder 88.3 / 88.7 / 1.5; Industrial
100 / 100 / 1.1; Future 100 / 94.7 / 0.7; Cosmic 100 / 100 / 1.0. Every row passes. None crashed. Drop 2 plays the same
Modern (it changes no Modern card), so its Modern row moves with drop 1's; drop 2's other rows are in its own report.
The row is now step 8b of PLAN 9 R4 (switch day), with the tool at `docs/signatures/reports/drop1-modern-lane/laneRows.ts`.

**5. The switch-on steps:** step 5's drop-1 hash now reads `b8bd265c`; nothing else in the steps moves.

Not done: no HP or Tankette lever was measured (the brief asks for the Bazooka Trooper first, and damage 69 passes);
the trace names the deciding breakpoint, not the single swing of each seed.


**Checks on 24382602**: typecheck, lint, the whole vitest suite (649 files passed, 1 skipped; 12,395 tests passed, 3
skipped) and the build are green.

READY FOR REVIEW 243826028
