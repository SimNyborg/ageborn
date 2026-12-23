# Track SIG-LEAD report: queue items 51 and 52, drop 1

Worktree `S/wt-sig`, branch `sig` (from `main-ipy06f` b74a86e). Job 1: `docs/signatures/lead-1.md`; job 2 (SIM-A, from
2026-12-15): `docs/signatures/jobs-2.md` "SIM-A" (M2, the lead's open decisions, then M4 after SIM-B's M3).

## Status (kept current; newest first)

- 2026-12-23 ~13:45 UTC: **F1 planned** (PLAN section 10). After the container restart: REVIEW 9 (2 S1, 8 S2),
  REVIEW 9b (2 S1, 10 S2) and GATES' table on e00c89b say drop 1 is not ready. Decisions in 10.1 (the Legion held
  back, `legion_screen`, the Destrier, the held balls, the formations, sound as an S1, "Stagger"), the order and the
  switch-on's gates in 10.2, six briefs in 10.3 (AUDIO, SIM, VIEW, CONTENT, UI, AI) plus F1-TUNE for the lead.
- 2026-12-22 ~21:00 UTC: **milestone R planned; drop 2's M0 done.** PLAN section 9 splits R into R1-R4 (64b4296);
  `video-1.md` scripts the owner's video: 10 shots of real battles on `?dev=1&sig=1`, seeds found by a headless scan
  with the app's own setup and bot seeds (`S/sig/video/scan.mts`). Drop 2: `PLAN-2.md` with one brief per parallel
  track (01c9cb9); M0 (1a4c635): DESIGN A18.17.17 (the seven kinds, the Firing Line and Square on, the roster changes,
  versions and gates), B15.4 and the drop-2 contracts (types only; goldens, the live hash and the AI's live
  regression unchanged). Waiting: GATES' table on e00c89b (then the legion_screen call), REVIEW 9 and 9b.
- 2026-12-22 ~20:10 UTC: **T done on the regenerated matrix** (this commit; WIP d42f443). Merged `main-ipy06f`
  2ae287d (903d2c1) and 78bec98 (round 4, 4ab5085). T3 had been tuned on CONTENT job 2's plain-duel matrix, and once the
  matrix was regenerated with T seven more rows moved out of the bound, so T was redone on the drop's own matrix: each candidate with
  its card's matrix cells recomputed under its numbers (`S/sig/tune/cells.mts`), the matrix regenerated once at the end
  (`sig1-4896cdb9`). The stagger shove is paid for in damage (Bonker 17, Hoplite 19), measured on unchanged cards that
  replace the baseline shovers; the Kennel Master's -24.8 was its matrix column (HP 225 now); a levy's damage follows
  its template. The stagger-only strings and DESIGN wording: e329499. Every changed card is within 3 of 0 or of its
  live row but the Crossbowman. Checks: tsc (both) and eslint clean; vitest on content, sim, ai, contracts, tools and
  integrity 1,954 passed and 1 failed (GATES' changed-cards pin named the Kennel Master as a summon-only change; it now
  names the Beast Caller, and its file passes); goldens 01-18 unchanged; `SIM_VERSION` 10.0.0. Next: GATES' table on
  the final tree.
- 2026-12-21 ~10:45 UTC: **the G2 decisions and the shove rule.** CONTENT's questions 5-10 and GATES' G6 questions
  decided (fb2fba0: DESIGN A18.17.3, A18.17.7, A18.17.14; `docs/decisions.md`): the shove never pushes its target out of
  the shover's reach (built: 1a9a78a, golden 18 re-recorded, 01-17 unchanged); a raider's named counters are melee
  cards judged by the raider scenario only; breakers of Cover, the Shield Wall and the testudo pass by G6's cut;
  summons count with their summoner; the `front` and `charge` scenario kinds; siege-inside-150 and price pairs renamed;
  G6's breaker line reads "to ≤ 0 or by ≥ 5" with forced rows; G9 reads the time per unit-tick. **G9 step 2**
  (390f225, identical results): formation kinds whose roles are too few are skipped; the testudo pass returns at once
  without legionaries. Best of 9 on the preview: the drop replay 542-584 ms before the fixes, 486-492 after; live
  367-372 before and after; about +14% per unit-tick (GATES' isolated bench decides). Merged `main-ipy06f` ec1f521
  (499a680). The machine rebooted on 2026-12-21 (the session paused about 5 days); I removed a stale Blender slot
  (FACES, from before the reboot) that blocked every quiet job. Next: CONTENT regenerates the matrix on 499a680 (its job
  3), GATES builds the scenario kinds; then tuning (T).
- 2026-12-15 ~20:30 UTC: **M4 done** (625892b) on the merged tree (sig b4fce45 = `main-ipy06f` 98481c4, which holds
  M2, SIM-B's M3 and the other tracks' work). Golden `18-signatures-1.json` plays every drop-1 kind and every
  formation on `tests/fixtures/signatures1.ts` (the Firing Line and the Square on), and `golden.test.ts` counts them:
  formed firingLine, pack, phalanx, shieldWall, square, testudo, wedge; glanced cover, kneel, shieldWall, testudo;
  Momentum, Shove, Hardened, Shatter, Aimed Shot, Raider, Plunder, War Cry, siege range, a squad of four and all four
  testudo phases. Goldens 01-17 byte-identical; `SIM_VERSION` 10.0.0. **G9 fix** (310a7fa, identical results): the
  formation pass reads its file from the spatial index (built one line earlier in step 6) and allocates nothing in
  the usual case; units and attack states carry every optional field (one object shape each). On GATES' bench
  battles (replays recorded once on a preview, best of 9 through `quiet.sh`) the drop replay went from 559-572 to
  512-514 ms (-9%) and the formation pass from about 72 to 48 ms per replay; live unchanged. The drop's battle is
  bigger (+15.5% unit-ticks, +32.8% pairwise movement work), so the raw ratio stays far above +15%; GATES now
  reports time per unit-tick too. DESIGN passes: SIM-B's choices in A18.17.6 (877b9e7), SIG-AI's in A18.17.11
  (46cbd62). The shove decision: a shove spoils a braced target's windup (89e0301). Next: more G9 (the testudo
  pass when no legionary stands, the formation pass's file passes), then the gate's reading.
- 2026-12-15 ~11:00 UTC: **M4 in progress, waiting for M3's merge.** WIP backup f031bca: `tests/fixtures/signatures1.ts`
  (every drop-1 kind on a Stone card, every formation on), `fixtureSig1` in `helpers.ts`, golden 18's player
  `src/sim/test/sigPlayer.ts` (a build order over seven slots; Hold to gather 6, then Charge, regroup at 2). The
  scenario (Stone only, `short`; side 0: Bonker, Pebbler, Spear Hunter, Boulder Hurler, Belly Bowman, Drum Shaman,
  Hunting Wolves; side 1: Hide Shield, Tuskback, Woolly Rhino, Torch Runner, Scorpion, Pebbler, the Legion) already
  covers every formation but the testudo (Phalanx 3, Shield Wall 3, Firing Line 20, Square 1, Pack 1, Wedge 1), every
  glance kind but the testudo's, charges, shoves, raids and Plunder, War Cries, Shatter, Hardened, siege range and
  aims, in an untracked probe (`src/sim/test/zz_sig1probe.test.ts`, log `S/sig/logs/probe3.log`). The lead's answers to
  CONTENT's questions 2-4 recorded (decisions.md). Next: merge `main-ipy06f` when the orchestrator reports M3 merged,
  re-run the probe with the testudo, record golden 18 with its coverage test, fold SIM-B's choices into A18.17.6.
- 2026-12-15 ~10:20 UTC: **SIM M2 done** (job 2): Raider and Plunder (8d8aca3), War Cry statuses (a63c58b), the siege
  range and Aimed Shot checks (2c06ac2), the Wedge with the Phalanx and Pack hit tests (4eda7ad, test fix 8e99f64),
  the Firing Line and the Square (521c32d), a troop with no attack blocks a raider (a3adc1b, as the AI's book reads
  it); merged `main-ipy06f` (51cb52b); the docs (DESIGN fold-in of M1 and M2, the decisions entry, PLAN 1 and 7, this
  report) in ec2a87c. 40 new unit tests; goldens 01-17 unchanged; `SIM_VERSION` 10.0.0. The lead's decisions: the
  Belly Bowman keeps CONTENT's 2.8 s at 93 (see the decisions entry).
- 2026-12-15 ~09:45 UTC: **job 2 (SIM-A) started** at `main-ipy06f` c05a3fd. Since 09:31 every tsc, vitest and
  eslint run goes through `S/bin/heavy.sh SIG` (COMMON.md 3); committed states are checked in isolation with
  `S/sig/verify.sh <commit> <paths>` (it exports the commit's `src`, `tests` and configs into a scratch folder, so
  the working tree can move on meanwhile).

- 2026-12-08 ~21:25 UTC: **SIM M1 done** (the job 1 core): the formation pass and Momentum (c14c9f0), Cover and the
  coverage rule (2a9a4eb), Hardened (e135843), Shatter (b6f71f8), Shove (3c34b18); merged `main-ipy06f` (4a0af1d).
  38 new unit tests (formations 12, Momentum 9, Cover 9, Hardened 4, Shatter 4, Shove 4); the full sim suite
  (37 files, 388 tests) green; goldens 01-17 unchanged; `SIM_VERSION` 10.0.0. Next (M2): Raider and Plunder, War
  Cry statuses, the siege-range and Aimed Shot checks, the Wedge's second target, the Firing Line and the Square.
- 2026-12-08 ~21:30 UTC: the plan and the eight briefs committed (`docs/signatures/PLAN.md`, `sim-1.md`, `content-1.md`,
  `ai-1.md`, `gates-1.md`, `view-1.md`, `ui-1.md`, `art-1.md`, `audio-1.md`); the orchestrator can launch the tracks.
  Next: the SIM core (M1), one commit per family.
- 2026-12-08 ~21:05 UTC: the drop-1 contracts and the design in DESIGN.md (A18.17, B15.3) committed (8ee0b2c).

## Job 1 checklist

| # | Item | State | Commit |
|---|---|---|---|
| 1 | DESIGN.md: A18.17 (drop 1 in full, drops 2-3 planned), follow-ups in A2.6, A2.7, A16.17, A18.2, A18.12, B3, B15.3 | done | 8ee0b2c |
| 2 | Contracts for drop 1 (`src/contracts`), no behaviour change, typecheck and goldens green | done | 8ee0b2c |
| 3 | `docs/signatures/PLAN.md` and one brief per track | done | 2a2a8ac |
| 4 | SIM core: the formation pass, Momentum, Cover, Hardened, Shatter, Shove (commit per family) | done | c14c9f0, 2a9a4eb, e135843, b6f71f8, 3c34b18 |

## SIM M1: what was built (for the other tracks)

| Piece | Where | Notes |
|---|---|---|
| Compiled rules | `src/sim/sigRules.ts` (`SigUnitRules`, `LinkRules`, `DMG_BIT`, `ROLE_*`, `FORM_*`) | `UnitRules.sig`, `AttackRules.{arc,coverPass,shatter,aim,shove}`, `EconRules.{links,momentumStall}`, `SimRules.sigActive` |
| The formation pass | `src/sim/systems/formations.ts`, B3 step 6 after the statuses | Shield Wall, Phalanx, Wedge, Pack; `formed` / `unformed`; `ctx.coverers`; skipped when `sigActive` is false |
| Coverage rule, cover lookup, Momentum helpers | `src/sim/signatures.ts` | `coverable(imp, roof, maxSplash)` is ready for the testudo's roof (M3) |
| Step 4 | `src/sim/damage.ts` `unitDamage` | returns `{ dmg, modBp, glance }`; largest-of rule only when a shield is in play |
| Momentum | `systems/movement.ts` (run-up, pace), `systems/combat.ts` (charge swing), `systems/impacts.ts` (knockback reset) | the stall is `battle.momentumStallTicks` (default 5) |
| Shove | `systems/combat.ts`, `systems/impacts.ts`, `systems/projectiles.ts` | `AttackRt.swings` and `shoveSwing` exist only on shove attacks |
| Hash | `src/sim/hashState.ts` | `runUp`/`stall`, `chargeSwing`, `swings`/`shoveSwing`, a projectile's `shoveKb`: only when present |
| Observation | `src/sim/observe.ts` | `charging`, `formation` (testudo in M3) |
| Tests | `src/sim/test/signatures.*.test.ts`, helper `sigHelpers.ts` (`sigFixture`, `LINKS`) | |

Decisions inside M1 (folded into DESIGN A18.17.3 and A18.17.5 on 2026-12-15): a stunned Cover troop holds no shield
up; the covered troop's centre must be level with or behind the shield's (a troop ahead of the shield is not covered);
a Phalanx's `formed.ids` list its front shield first, though only the spear is a member; first-hit research (Trample)
rides the charge swing of a Momentum troop.

## SIM M2: what was built (for the other tracks)

| Piece | Where | Notes |
|---|---|---|
| Raider | `signatures.raidPassable` (who lets it through), `systems/movement.ts` (the blocking filter, `raidPast`), `systems/targeting.ts` (the candidate filter) | passable: a first attack reaching the ranks' line (`econ.raidLine`, 100 lu) and support followers; a troop with no attack and forts stop it (as the AI's book reads it); a raider is never the ranks' melee front |
| Plunder | `signatures.plunder`, called with the base hit in `systems/impacts.ts` | whole gold, `plundered { id, from, gold }`, no `goldEarned` |
| War Cry | `rules.ts` (`roar.statuses`), `systems/abilities.ts` | the built trigger; allies only; no shield status when `shield` is 0 |
| Siege range, Aimed Shot | data on the built rules | tests: `signatures.siegeRange.test.ts`, `signatures.aimedShot.test.ts` |
| Wedge | `signatures.chargeLive`, `systems/formations.ts`, `systems/combat.ts` (`AttackRt.wedgeSwing`), `systems/impacts.ts` (`wedgeHit`, `Impact.wedgeBp`) | the second target and the extra knockback; melee second target only |
| Firing Line | `systems/formations.ts`; the kneel through `signatures.shieldOver` (`coverBehind` −1 = itself only) | `glanced.kind` `kneel`; off in drop 1's content |
| Square | `systems/formations.ts` (threats, `UnitRt.squareUntil`), `combat.ts` (interval, `squareVsBp`), `damage.ts` and `impacts.ts` (Brace), `movement.ts` (pace) | `formed { kind: 'square' }`; off in drop 1's content |
| Hash | `src/sim/hashState.ts` | `wedgeSwing` (tag −21) and `squareUntil` (tag −22) only when present |
| Tests | `src/sim/test/signatures.{raider,warcry,aimedShot,siegeRange,formationBonuses,lineSquare}.test.ts` | 40 tests |

The full rules and every choice inside them: DESIGN A18.17.3 and A18.17.5 (folded in), `docs/decisions.md` "Signatures
drop 1 (SIG-LEAD): SIM M2 and the lead's open decisions".

## Job 2 (SIM-A) checklist

| # | Item | State | Commit |
|---|---|---|---|
| 1 | M2: Raider and Plunder | done | 8d8aca3 |
| 2 | M2: War Cry statuses | done | a63c58b |
| 3 | M2: the siege range and Aimed Shot checks | done | 2c06ac2 |
| 4 | M2: the formation bonuses (Wedge; Phalanx and Pack tested) | done | 4eda7ad, 8e99f64 |
| 5 | M2: the Firing Line and the Square (built, off in drop 1) | done | 521c32d |
| 6 | The lead's open decisions: the Belly Bowman's aim (2.8 s at 93, "about 2 s" kept); CONTENT's questions 2-4 | done | ec2a87c, the next docs commit |
| 7 | Contract requests from SIM-B, AI, GATES, UI | none; their choices folded into DESIGN (A18.17.6, A18.17.11) | 877b9e7, 46cbd62 |
| 8 | M4: `tests/fixtures/signatures1.ts` and golden 18 | done | f031bca, 625892b |
| 9 | GATES' findings: the Belly Bowman and the shove; G9's cost | the shove spoils (decision); the formation pass, object shapes and testudo pass (identical results) | 89e0301, 310a7fa, 390f225 |
| 10 | CONTENT's questions 5-10, GATES' G6 questions, G9's reading | decided; the shove's reach rule built | fb2fba0, 1a9a78a |

## Milestone T: the tuning log (2026-12-21)

The G1 rows (per card, one-age window, tier V Balanced, L7, n = 400, smoke) measured with `sim-cli balance --cards <id>`
through `heavy.sh`, numbers tried with `--patch` (a JSON override of the compiled content) before drop1.ts is edited.
Logs and patches: `S/sig/tune/` (`run*.log`, `T*.json`). Old matrix (pre CONTENT job 4) throughout; GATES' official
re-run follows the final matrix.

| Card | Live row | Drop row (shove in reach) | Lever tried | Row after |
|---|---|---|---|---|
| Flailman | -12.0 | -28.1 | damage 22 → 28 / 30 / 32 | -5.9 / -3.1 / +1.1; 31 chosen (+0.1 with T1) |
| Belly Bowman | +4.0 | -16.2 | 2.0 s at 67 / 75 / 82 | -4.7 / -0.6 / +1.1 (T2) |
| War Elephant | -1.3 | -11.6 | Hardened 9; HP 780; HP 780 + damage 44; HP 750 + 42 | -9.5; -7.4; +1.1 (+7.3 with T1); +5.0 (T2) |
| Ursa Paladin | +28.4 | +25.1 | its daze roar 25 s, 0.6 s, 80 lu | +23.5 to +24.0: the roar is not why; passes on its live row |
| Torch Runner | +15.7 | +15.1 | base damage ×1.5 | +13.6; passes on its live row |
| Thracian Raider | -13.1 | +14.2 | base damage ×1.5; HP 152; speed 75; HP 175 (T2) | +13.9; -11.4; +20.4 (slower is stronger); -0.3 |
| Brigand | +0.5 | +19.1 | base damage ×1.5; HP 180; speed 85; HP 200 + Plunder 2; HP 195 (T2) | +18.3; -5.9; +17.4; +3.0; +2.6 |
| Hunting Wolves | -14.1 | +19.4 | damage 10; HP 85; HP 90 + damage 11; damage 11 (T2) | -1.8; +9.8; +1.2; +2.1 |

T1: the drop-1 shoves stagger only (knockback 0; sim 4220358), the Belly Bowman 2.0 s at 75, the Flailman 31, the War
Elephant HP 780 and damage 44. T2: T1, the Belly Bowman at 82, the War Elephant HP 750 and damage 42, the wolves' damage
11, the Thracian Raider's HP 175, the Brigand's HP 195. T3: T2, the Brigand HP 190, the War Elephant HP 720 and damage 41.
Findings: raider HP is the strong lever (base damage barely moves the raiders; slower raiders win more), the Ursa's
and the Torch Runner's rows are their live rows, and the stagger-only shove strengthens the Stone and Bronze baselines
(the wolves +19.4 → +9.4, the Thracian Raider +14.2 → +9.4 before their own numbers).

**T3, every changed card** (n = 400; live rows where measured): Stone: Sabertooth 0.0, Hunting Wolves +2.1, Hide Shield
-4.2 (live +5.9), Torch Runner +14.4 (live +15.7), Bolas Thrower +9.9 (live +6.4; its Snag at 30% for 1.5 s or 25%
for 2 s reads +8.9 and +10.5, so the Snag is not why), Woolly Rhino +3.7 (live +1.2), Boulder Hurler 0.0, Beast Caller
+1.1, Elk Chieftain -1.1. Bronze: Scorpion -0.3, Shield Bearer -5.4 (live -3.6), Thracian Raider -0.3, War Elephant
-3.1, Belly Bowman +1.1, Aulos Piper +0.2, Minotaur +0.9, Legion +0.5. Medieval: Ursa Paladin +25.1 (live +28.4),
Flailman +0.1, Brigand +2.0, Crossbowman -5.6 (live +0.1), Kennel Master -1.0, Mangonel Cart -0.9. Every central value
is within 6 of 0 or of its live row; the Crossbowman is the one to watch at release size (±3). Ready to write into
drop1.ts (`S/sig/tune/apply_t.py`) once CONTENT's job 4 is merged.

### T on the regenerated matrix (2026-12-22)

T3 above ran on the old matrix. With the matrix regenerated on T's numbers (sig1-1fbe4054, on 4ab5085) seven more rows
moved out of the bound, because the bots' counter picks read the matrix. Every row below is on the drop's own matrix: a candidate's
own card's row and column recomputed under its numbers (`S/sig/tune/cells.mts`, the duels CONTENT's tool runs), the
final numbers with one full regeneration (`sig1-4896cdb9`). n = 400, smoke; logs `S/sig/tune/run13.log` to
`run31.log`.

| Card | Live row | On the T matrix | Levers tried (row) | Final |
|---|---|---|---|---|
| Bonker (baseline; probe: Pelt Rager) | +7.5 | -22.6 | every 4th (-16.8), every 5th (-11.2), damage 16 (+11.9), 16 and HP 144 (+35.2), every 4th at 18 (+6.6), 17 (+7.2) | damage 20 → 17: +7.2 |
| Hoplite (baseline; probe: today's Shield Bearer) | -3.6 | -21.5 | every 4th (-15.5), every 5th (-15.0), damage 19 (-0.4), 19 and HP 167 (+30.5), every 4th at 21 (+0.8), 22 every 4th (-12.5), 20 (-10.2) | damage 23 → 19: -0.4 |
| Kennel Master | +2.9 | -24.8 | live column (-1.1), live row (-25.3); hounds every 7 s (-8.5), hound HP 200 (-9.4), HP 250 / 240 / 225 (+2.8 / +0.8 / +0.2); cost 95 loses its answer | HP 175 → 225: +0.2 |
| Flailman | -12.0 | +11.3 | damage 27 / 24 / 29 / 28 (-6.9 / -18.9 / -1.4 / +1.1) | damage 28: +1.1 |
| Brigand | +0.5 | -10.0 | HP 210 / 228 / 215 / 220 (-4.6 / +19.1 / +3.6 / +16.1) | HP 213: +0.2 |
| Thracian Raider | -13.1 | -15.9 | HP 190 / 183 (+4.2 / -11.8 on the strong Hoplite; +20.9 at 190 on the final one) | HP 175 kept: -0.5 |
| Shield Bearer | -3.6 | -21.0 | HP 290 (+14.4 on the strong Hoplite) | kept: +2.5 |
| Hide Shield | +5.9 | -16.9 | HP 260 (+10.2 on the strong Bonker) | kept: +5.9 |
| Hunting Wolves | -14.1 | -14.6 | damage 10 (-10.0); HP 94 / 97 (-16.9 / -14.9); at HP 100 +7.4 | HP 100 → 97: -14.9 |
| Torch Runner | +15.7 | +11.8 (+21.0 on the final Bonker) | HP 150 / 140 / 155 (-3.0 / -4.0 / +8.6) | HP 166 → 150: -3.0 |
| Bolas Thrower | +6.4 | +12.5 | damage 9 (+7.4), HP 90 / 85 (+9.9 / +7.0) | HP 100 → 85: +7.0 |
| Belly Bowman | +4.0 | +1.2 (-7.2 on the final Hoplite) | 88 / 93 per 2.0 s (-4.0 / +3.5) | 93 per 2.0 s: +3.5 |
| Legion | (new) | +2.2 (+5.8 on the final Hoplite) | HP 185 (+4.5), damage 20 (+4.6), HP 180 and damage 20 (+1.4) | member HP 195 → 175: +2.1 |
| Elk Chieftain | +13.6 | 0.0 (+5.0 on the final Bonker; seed 2 +4.8) | HP 850 (+2.4) | HP 900 → 850: +2.4 |
| Crossbowman | +0.1 | -5.6 | (T3: damage 46, windup 60%: -5.0 each) | kept: -5.6 |

Unchanged and in the bound on the final tree: Mangonel Cart -0.9, Ursa Paladin +25.1 (live +28.4), Scorpion +2.0, War
Elephant -2.8 (live -1.3), Aulos Piper -0.8, Minotaur +2.8, Sabertooth +2.1, Woolly Rhino -0.9, Boulder Hurler +1.0,
Beast Caller +0.1. The other baseline probes: the Squire Pair -10.1 against -7.5 (the Footman), the Yeoman Archer +8.4
against +2.2 (the Longbowman; arcs pass Cover, as designed), the Greatsword Knight -3.5 against +3.4 (the Destrier
Knight, a little strong; no changed card replaces it). The Phalanx is not why the shovers were strong: the Pelt Rager
with a shove role (-24.4) or a Spear Hunter without its reach role (-23.5) read as before.

## Notes for the tracks

- The W2-W4 art waves already rendered their ages' pose clips (`pipeline.POSE_CLIPS`): the Medieval four exist, the
  W1 re-renders are the ART job's first work (`art-1.md`).

## Decisions taken as lead (also in `docs/decisions.md` when the plan lands)

- **The release switch is a content overlay**, not a flag on live rows: the drop's rows live in
  `src/content/raw/signatures/` and `compileContent` applies them only when asked (`LIVE_SIGNATURE_DROP` 0). So the live
  content hash, stored replays, the counter matrix and goldens 01-17 cannot move before the switch.
- **`UnitDef.signature`** (family, strong and weak keys, named counters) was added to the drop-1 contracts beyond the
  design's list: the chips, the "Strong:" / "Weak:" lines and gate G2 need the named counters as data, and gating
  them on content keeps every screen unchanged until the switch.
- **Events:** `charged` carries `on` (both edges of a charge, so the view never infers the end); `attackStarted` gains
  `charge` and `shove` so the view plays the right variant at the swing's start.
- **The render event mapper** got a no-op case for the new events (its exhaustive switch would not compile otherwise);
  the FX and VIEW track replaces it.

## Checks run

- Job 1: `tsc` (both projects) green; `eslint src/contracts src/render/eventMapper.ts` green. `vitest run src/contracts
  src/sim/test/golden.test.ts src/save/test/schema.test.ts src/render/test/eventMapper.test.ts`: 4 files, 125 tests
  passed; the 17 goldens keep their hashes (`SIM_VERSION` stays 10.0.0).
- Job 2, M4 (`S/sig/logs/check-m4.log`, through `heavy.sh`, on b4fce45 with the golden wiring): golden 18 recorded,
  byte-identical to its recording on the pre-fix preview; goldens 01-17 unchanged; `tsc` (both projects) and `eslint
  src/sim src/contracts tests/fixtures` green; vitest sim, ai, contracts, content, `tools/test` and the layers and
  determinism tests: 115 files, 1,825 tests passed.
- Job 2, G9 (`S/sig/perf/`, logs `logs-*.log`): GATES' bench battles recorded once on a sig + sig-simb + sig-gates
  preview and saved; every variant tree (the formation pass alone, the object shapes alone, both, the committed steps 1
  and 2) replayed them to the baseline's end hashes; timings best of 9 through `quiet.sh`; the formation pass timed by running it 9 times a tick (results
  unchanged); on the preview with the fix, goldens 01-18 and the sim suite (45 files, 462 tests) green.
- Job 2, M2 (all through `S/bin/heavy.sh SIG`; logs in `S/sig/logs/`): the sim suite at a63c58b (`m2-a63c58b.log`)
  and at 4eda7ad and the working tree (`check-m2b.log`): every file green but `perf.test.ts`, which failed on the
  loaded machine (best 1.66-2.95 s against its 1.5 s bound, load 14-18 on 4 cores) and is re-run under `quiet.sh`;
  the goldens green in every run; `tsc` (both projects) and `eslint src/sim` green. The milestone run on the merged
  tree: `check-m2end.log`.
