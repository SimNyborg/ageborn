# Track SIG-GATES report: the gates of signatures drop 1 (queue items 51 and 52)

Worktree `S/wt-sig-gates`, branch `sig-gates` (from `main-ipy06f` c05a3fd). Brief: `docs/signatures/gates-1.md` and the
"SIG-AI, SIG-GATES and SIG-UI" section of `docs/signatures/jobs-2.md`. Lock tag `SIGG`, scratch `S/sig-gates/`.

## Status (kept current; newest first)

- 2026-12-25 ~14:30 UTC: **drop 2's F2 cloud round 2** (below): the five shards of 3665de6 (`gates-f2r2-1` to `-5`)
  merged into `reports/f2r2`, 54 batches and the three hold-back batches, every drop report on `05253a87`. Headline: G1
  11 of 16 (Voltigeurs, Highlander, Bronze Cannon land; Armoured Car +3.1 now just out), G1P 4 of 5, `raider_rush` in
  `short.medieval` 24.5%, G6 members 1 of 8 (the Fusilier's Firing Line +3.5), `shield_ball` Standard +18.4. The
  hold-back as measured (the drop's matrix) is worse: the rush 72.5%, the Dispatch Rider +14.0 over drop 1; with drop
  1's matrix rows for the two cards (local diagnosis) the rush reads 13.5% and the rows -4.3 and -2.4. The table:
  `reports/f2r2/reports/sig2-release/gates.md`.
- 2026-12-25 ~10:00 UTC: **drop 2's F2 cloud round 1** (below): the five shards of 3eabfd9 (`gates-f2r1-1` to `-5`,
  f2-lead db310fb with f2-gates) merged into `reports/f2r1`; the completeness check printed nothing (59 batches, no
  bench); every drop report is on `f3b63269`, every reference report on drop 1's `d20a3fe7`. Headline: G1 9 of 16
  (the Powder Monkey -7.1 against drop 1's -11.0, run 1 -39.2; the Steam Driller, Dragoon, Lindworm and Steam Tractor
  land; the Iron Mantlet, Voltigeurs, Highlander, Dispatch Rider, Grand Marshal, Bronze Cannon and Powder Monkey
  fail), G1P 3 of 5 (the Carbineer's self probe -0.7 passes), G5 47 of 52 (`raider_rush` in `short.medieval` 23.3%),
  G6 members 0 of 8, G7 8 fails (`shield_ball` Standard +18.1 over drop 1), G8 passes. The table:
  `reports/f2r1/reports/sig2-release/gates.md`.
- 2026-12-25 ~09:20 UTC: **the release-size table, run 3** (below): the five shards of 4b84628 (`gates-rel3-1` to
  `-5`: every drop batch, the bench, the Full War length ablation) merged with the README's run-3 commands, run 2's
  paired live mirrors and line-ball rows and run 1's other six live baselines carried over; both completeness checks
  printed nothing, every drop report is on drop 1's `d20a3fe7`, and every G1 live row came out identical to run 2's
  (the live game has not moved). Headline: G1 17 of 22 (Hunting Wolves and the Brigand now pass; the Kennel Master
  +6.0, the Boulder Hurler +4.0, the Torch Runner -3.9, the Crossbowman -3.6 and the Thracian Raider -3.3 cross ±3),
  G1P 3 of 5, the Wedge's breakers stop cutting in Stone and Bronze, G7 down to 6 (Full War 14:13, one minute longer;
  first-mover 49.8% passes), G9 +5.9%. The ablation: only today's Bonker moves Full War's length (+1:28 to 14:42). The
  table: `reports/rel3/reports/sig1-release/gates.md`.
- 2026-12-24 ~23:55 UTC: **drop 2's release-size table, run 1** (below): the five shards of 8e45d24 (`gates-d2-1` to
  `-5`) merged with the README's commands, drop 1 run 2's eight reference batches copied in, and G9 measured here on
  8783233 (the worker fix; same sim code). Both completeness checks printed nothing beyond the expected bench; every
  drop report is on content `36bf1238`, every reference report on drop 1's `8222bb3c`. Headline: G1 6 of 16, G6 28 pass
  and 13 fail (the Square adds nothing), G5 40 pass and 12 fail, G7 7 fails (the shield ball +12.7 in Standard), G9
  passes (+7.2%). G2-G4 read drop 1's matrix (stale until X2). The table: `reports/d2rel1/reports/sig2-release/gates.md`.
- 2026-12-24 ~22:50 UTC: **drop 2's release run 1 prepared** (main-ipy06f 8e45d24, drop 2 against drop 1, the Legion
  held back as in drop 1): go file `tools/gates/release-run-d2-1.json`, README "Drop 2 release run 1: five machines".
  The list holds 56 batches; eight reference batches are drop 1 run 2's own drop batches (same commands and seeds on
  drop 1's content, nothing that plays a match changed since 8c9145f; the tiny check matched all eight field for field),
  so five machines run 47 batches, shard 4 the cover ball's `short.medieval` live-rules row (the list misses it: the
  tiny table read it PENDING) and shard 5 the bench (about 49-56 minutes each). Tiny check on 8e45d24: all 55 listed
  batches exit 0; the append and the bench wait for POL's quiet window. Watch at release size: the `kinds` rows for
  Spotting fired no shot and Overrun's answer rows no trample at 1 seed (not judged); G2-G4 read drop 1's matrix
  (stale until X2).
- 2026-12-24 ~19:05 UTC: **the release-size table, run 2** (below): the five shards of 8c9145f (`gates-rel2-1` to
  `-5`: every drop batch and the line ball's live rows) merged with the README's run-2 commands, run 1's six live
  baselines and its bench kept; both completeness checks printed nothing, every drop report is on content `8222bb3c`,
  and the line ball's live rows came out at exactly 17.8% and 8.8% (the live game has not moved). Headline: G1 20 of
  22 (Hunting Wolves +23.4 and the Brigand -9.3 fail), the held balls all pass but the line ball in Short (+5.7, slack
  +5), G5 and G7 down to the turtles, one cover-ball Bell row and drop-only mirror rows; WP's Moss levels fixed, Kettle's
  Bronze l02 now -11.9. The table: `reports/rel2/reports/sig1-release/gates.md`.
- 2026-12-24 ~15:00 UTC: **release run 2 is every drop batch** (the coordinator's call after the A/B below: a table
  that mixes run 1's drop rows with this tree's is no switch-on gate). The 58 drop batches and the line ball's live
  rows on five machines (`gates-rel2-1` to `-5`, about 46-52 minutes each), measured commit 8c9145f; run 1's six live
  baselines and its bench stay. Go file `tools/gates/release-run-2.json`, shards and merge in the README ("Release
  run 2: five machines", 519e77f); the five expressions cover the 58 exactly once, and a dry run of the merge with
  stand-in reports passed both completeness checks. By 15:25 every one of the 58 batches and the two line-ball live
  batches had exited 0 at tiny size on 8c9145f.
- 2026-12-24 ~14:55 UTC: **release run 2 prepared** (after F1d, on orch-check 8c9145f, branch `f1-gates`). The 25
  batches the lead listed are all in `run.sh list` (65 with the Legion held back); the three shard expressions cover
  them exactly once (about 47, 52 and 50 minutes at 4 workers; README "Release run 2: three machines"; the go file's
  draft is `S/release-run-2.json`). Tiny check on 8c9145f: all 25 and the two live B12 batches exit 0 (the paired
  mirrors play 2,000 a format at release; `line_ball` plays in the drop B12 rows). Two findings:
  - `line_ball`'s held-ball row needs its live row, and run 1's live batches predate it, so it read PENDING in a test
    merge. Shard 1 adds the line ball's live rows only (`GATES_ONLY=line_ball GATES_TAG=lineball`, about 4 minutes).
    The live game has not moved: on 8c9145f the tiny live B12 batches match the 2026-12-23 tiny run field for field
    (52 of 52 proxy rows), so the cloud's live line ball must read 17.8% / 8.8% again.
  - The kept drop rows do move on this tree: an A/B of 8b1e041 and 8c9145f on the same seeds (200 matches a G1 row)
    gives Sabertooth 0.0 → +1.0 points, Scorpion +1.2 → +3.2, Ursa Paladin +25.7 → +29.5, Squire Pair −15.3 → −15.7,
    the Bronze phalanx −1.5 → 0.0 (50 pairs), and the camps move. Run 1's G1 rows closest to the bound (Boulder Hurler,
    Torch Runner, Bolas Thrower, 2.0-2.5 points) can cross it here. Every drop batch on this tree: 58 batches, about 250
    minutes, five machines about 50 minutes each.
- 2026-12-24 ~10:40 UTC: **the release-size table, run 1** (below): the five cloud machines' shards of `main-ipy06f`
  8b1e041 (`gates-rel-1` to `-5`), merged with the README's commands on 8b1e041 plus f1-gates' gate tool (the
  decision-4 reading); the missing-batch check printed nothing (65 batches with the bench); the held line ball's
  release rows from 459fd75 (same content, 01fd449e) beside them. The table: `reports/rel1/reports/sig1-release/gates.md`.
- 2026-12-24 ~09:15 UTC: **the held line ball at release size** (on `main-ipy06f` 459fd75, round 8c; tier VII, 400
  matches a row, the line ball's control `formation_ball` alongside). GATES-2's `line_ball` was in neither drop 1's G5
  list nor the live B12 list. Before drop 2 no card has the `line` role, so on both contents it fields the baseline,
  held at 800 with the Ranged slot weighted up:

  | Format | Drop 1 | Live | Drop − live | Decision 4 (≤ 45%, within +5 of live) |
  |---|---|---|---|---|
  | Short | 50.5% [45.6, 55.4] | 17.8% [14.3, 21.8] | +32.7 (about ±6) | FAIL: over 45% and +32.7 |
  | Standard | 14.8% [11.6, 18.6] | 8.8% [6.4, 11.9] | +6.0 (about ±4.5) | FAIL by 1 point: +6.0 |

  Its control `formation_ball`: 17.0% / 2.5% on drop 1, 11.3% / 1.6% live; Bell 8% / 2% (live 6% / 1%). From now on
  drop 1's G7 plays it with the B12 rows, drop and live (`DROP_G7_PROXIES`, 6ddad3c), and the gate table reads every
  held ball by decision 4 (`HELD_BALLS`). Release run 1 (its commit set before) does not carry it.
- 2026-12-23 ~00:15 UTC: **the full table on `main-ipy06f` e00c89b** (the lead's T, SIG-AI's job 3), below, with
  the lead's three asks: G1's probes (G1P), the Greatsword Knight at release size (-8.2 [-11.0, -5.4]: the Destrier's
  charge is about 8 points too strong) and the camps in G7. New tools: the probes and `balance --variant`
  (572c6ba), `forts --card-ages` (0de537a), and `tools/gates/` (b53cfae, b147964: the run script, the lists and the
  release-size plan, pushed to `origin/sig-gates` for the release-size session on its own machine). G9 is not
  measured: the bench waited behind a Blender render while holding the quiet lock, so I stopped it.
- 2026-12-22 ~14:37 UTC: merged `main-ipy06f` 2ae287d (b303134) and built the lead's two new readings (95881d1,
  section below): G1 against each card's live row, and the cover ball's G5 row against the same cards on the live
  rules. Green: the tools suite and the integrity test (27 files, 288 tests), typecheck (both configs), lint. The
  whole table runs once, on the lead's T hash (drop1.ts tuning, the shove without knockback, the regenerated
  matrix): G1 x3 with live rows, G5 x2 with both live readings, G6, G7 with its live baselines, the duels, the raid
  report, the ablation, then G9 under `quiet.sh` (`S/sig-gates/smoke.sh`, about 2 hours of batches).
- 2026-12-21 ~16:05 UTC: the lead's G5 requests are in (44be3d1): the Legion screen read against its live row, and
  the cover ball's ablation (no drop gain: 83% on live rules with the same cards). Everything is committed and green
  (the tools suite and the integrity test, 27 files and 280 tests; typecheck; lint). Next: the whole table again on
  the orchestrator's next `main-ipy06f` (CONTENT's matrix 62bae6a with riders and the shove in reach), the deterministic
  batches through `heavy.sh` and the G9 bench through `quiet.sh` (`S/sig-gates/smoke.sh`, about 45 minutes).
- 2026-12-21 ~13:35 UTC: every smoke batch ran on ec1f521 with the 2e10a86 matrix (the gate table below), through
  `heavy.sh` since 11:49 (the orchestrator's rule: deterministic batches leave the quiet lock to timings), plus G7's
  live baselines. New since 782a291: riders counted with their carrier (e1e548d), G6's unexercised rows judged by
  their scores, G9's bench in rotating rounds, `exploits --variant` for diagnoses (c3a86f0, e8f27e0), G7's live
  baselines in the gate table (99e1220). The big finding: the cover ball and the Legion screen win 77-82% (G5).
- 2026-12-21 ~11:20 UTC: merged `main-ipy06f` ec1f521 (CONTENT's regenerated matrix 2e10a86, the lazy
  `@/content/drops`, SIM M4 and the G9 fixes 310a7fa and 390f225) and built the lead's readings of 2026-12-21
  (782a291, section below). Smoke batches on the 2e10a86 matrix through `quiet.sh`: G1 Stone and Bronze done; G1
  Medieval, the G9 bench, G6 per age, G5, G7 and the raid report queued (the machine's quiet lock is busy). CONTENT is
  regenerating the matrix once more (summons counted, the shove kept in reach): the matrix rows are re-run on it.
- 2026-12-21 ~10:20 UTC (after the machine's pause): the non-matrix batches on SIM M1-M3 are done and in the gate
  table: duels, the raid report and Heavy share, G9 (isolated bench), G6 per age (re-run after the crash fix). G1,
  G5 and G7's mirror and exploit rows wait for `main-ipy06f` with CONTENT's regenerated matrix and the lazy
  `@/content/drops` entry.
- 2026-12-15 ~20:25 UTC: merged `main-ipy06f` 98481c4 (SIM M2 and M3 inside); typecheck clean, the tools suite and
  the integrity test green (28 files, 274 tests). The M1-era reports moved to `reports/sig1-m1/`. The batches that
  need no matrix (duels, bench, the raid report, G6 per age) are queued in the quiet lock; the matrix batches (G1,
  G5, G7) wait for CONTENT's regenerated matrix (SIG-CONTENT job 2, task 1).
- 2026-12-15 ~20:10 UTC: the cheap part of the gate table is real (above): the static gates on the stale matrix,
  fresh duels and the G9 bench, now with time per unit-tick next to the gated ratio (the lead's proposal; +13.8% per
  unit-tick against +28.2% raw). G9's CPU profiles went to the lead (`S/sig-gates/prof/`). The match batches (G1,
  G5, G6, G7's mirror and exploit rows, the raid report) wait for the orchestrator's go after M2 and M3 merge and the
  matrix is regenerated (`S/sig-gates/smoke.sh`).
- 2026-12-15 ~10:38 UTC: **tasks 2-6 built and green** (commit below): the G5 proxies, the G2 scenarios, the static
  gates, the match-gate tools (`formations`, `sigrows`, `bench`, `duels`) and the gate table (`gates`). Checks:
  typecheck, lint on `tools/`, the whole tools suite and the integrity test (28 files, 273 tests; the 202 older
  tests unchanged). SIM M2 (`sig` ec2a87c) and M3 (`sig-simb` 90c1b7b) are done on their branches; the smoke gates
  run once they are merged and CONTENT has regenerated the drop-1 matrix (`S/sig-gates/smoke.sh`).
- 2026-12-15 ~10:00 UTC: tasks 2-4 and the gate report's first cut written (WIP backup commit): the nine G5 proxies,
  the G2 scenarios, the static gates G2/G3/G4 and the signatures-per-age check, `sim-cli gates`. Typecheck and lint
  green on my paths; the static, integrity and scenario tests green; the proxy play-tests wait for the quiet lock
  (REVIEW's batch until ~10:28). Smoke gates wait for CONTENT's matrix regeneration after SIM M2.
- 2026-12-15 09:29 UTC: **task 1 done** (c1b493b, merged as a16d896): `--signatures <n>` in the tools.

## Tasks

| # | Task | State | Commit |
|---|---|---|---|
| 1 | `--signatures <n>` on `sim-cli` (balance, exploits, strength, forts, lbs, match); workers inherit `AGEBORN_SIGNATURES`; reports name the drop and content hash | done | c1b493b |
| 2 | The G5 proxies in `tools/proxies.ts` (roles from content fields) and their gates in `tools/exploits.ts` | done | see git log |
| 3 | The G2 scenarios (`tools/signatures/scenarios.ts`) | done | see git log |
| 4 | The static gates G2, G3, G4 (`tools/signatures/static.ts`) and the signatures-per-age check (`tests/integrity/signatures.test.ts`) | done | see git log |
| 5 | The match gates: G1 batches (`balance --signatures 1 --card-format w1.<age>`), G6 (`formations`), G7 (the drop's balance mirror and exploits rows), G8 (`exploits` mono Heavy rows, `duels`, `sigrows`), G9 (`bench`), the new-player raid report (`sigrows`), the Legion's item 45 duels (`duels`) | tools done; smoke after the regeneration | see git log |
| 6 | The gate report (`tools/signatures/report.ts`, `sim-cli gates`) | done | see git log |

## How to run the gates (smoke size, one age window per batch)

`tools/gates/run.sh` (since b53cfae, in the repository; `tools/gates/README.md` has the commands, the sizes, the run
times and the release plan) plays every batch, resumable, and rebuilds the gate table. On the shared machine:
`GATES_HEAVY="S/bin/heavy.sh SIGG" GATES_QUIET="S/bin/quiet.sh SIGG" tools/gates/run.sh`. The scratch script
`S/sig-gates/smoke.sh` it replaces ran the batches until 2026-12-22. By hand, as first written:

All commands from the worktree root; reports go to `reports/sig1/<batch>/` (`--out`), the gate table to
`reports/sig1/gates.md`.

```sh
# G1: the changed cards of one age in their one-age window (repeat for bronze, medieval)
S/bin/quiet.sh SIGG 40 "G1 stone" npx tsx tools/sim-cli.ts balance --signatures 1 --card-format w1.stone \
  --cards <the changed Stone cards, from reports/sig1/gates.md> --no-mirror --no-scenarios --live-rows --out reports/sig1/g1.w1.stone --no-gate
# G5 and G7/G8's exploit rows: one format per batch
S/bin/quiet.sh SIGG 40 "G5 short" npx tsx tools/sim-cli.ts exploits --signatures 1 --formats short --no-lane --out reports/sig1/exploits.short --no-gate
# G6: the formations, one age per batch (per-card rows on and off, then the breaker scenarios)
S/bin/quiet.sh SIGG 40 "G6 stone" npx tsx tools/sim-cli.ts formations --signatures 1 --ages stone --out reports/sig1/g6.stone --no-gate
# The new-player raid report and G8's Heavy share; G9's bench (a measurement)
S/bin/quiet.sh SIGG 40 "sigrows" npx tsx tools/sim-cli.ts sigrows --signatures 1 --out reports/sig1/sigrows --no-gate
S/bin/quiet.sh SIGG 20 "G9 bench" npx tsx tools/sim-cli.ts bench --signatures 1 --out reports/sig1/bench --no-gate
# G7: the mirror rows and the A2.14 scenarios (one format per batch; a baseline card as --cards plays no card rows)
S/bin/quiet.sh SIGG 40 "G7 mirror short" npx tsx tools/sim-cli.ts balance --signatures 1 --cards bonker --formats short --out reports/sig1/mirror.short --no-gate
# The gate table (static gates now, match gates from the reports)
npx tsx tools/sim-cli.ts gates --signatures 1
```

## The proxies (G5), as built

Every role is read from the content's fields (`tools/signatures/roles.ts`), never card ids; on the live content each
proxy falls back to its baseline-shaped plan, and no live run plays them (`EXPLOIT_PROXIES` unchanged).

| Proxy | Plays | Gate |
|---|---|---|
| `raider_rush` | the mono pattern with raiders (only raiders while the tray has one, else random), Charge, no turrets, no research | ≤ 25% |
| `cover_ball` | the Cover troop in the Infantry slot, the age's other shooters in the empty slots, the flag ball's stance (Hold at 800, Charge at the pop cap or in Siege) and research | ≤ 45%, Bell ≤ the Balanced script's + 2 |
| `formation_ball` | the formation members (Cover, Shove, Reach, chargers, beasts, beast summoners) trained in pairs, Hold at 640 until near the pop cap, then Charge; saves for a picked card | ≤ 50% |
| `mono_momentum`, `mono_hardened` | the mono pattern (A16.5) with Momentum troops and with Hardened troops | ≤ 35% |
| `siege_turtle` | Hold at home, 2 turrets, the siege range Epic in the Support slot, a Cover troop; saves for a picked card | turtle band |
| `mono_legion` | the Legion for every Bronze train, the Infantry Commons elsewhere (item 45 5.6), no turrets | ≤ 35% |
| `legion_screen` | the flag ball with Legions in front, the Long range Rare and the Ranged Common behind, the Support aura; saves for a picked card | ≤ 45%, Bell ≤ `flag_ball`'s + 5 |
| `legion_push` | Legions and a siege engine on Charge, the Field buff (Aegis in Bronze) on every reload while 3+ troops are on the lane; saves for a picked card | ≤ 55% |

Choices made inside the brief (to confirm or change):
- **`savePick`** (new, opt-in): the Balanced script re-rolls its pick every 0.5 s, so a 150-200 gold card is rarely
  picked with the gold in hand. The first probe (9 short matches, 2026-12-15 09:43) showed `legion_screen` and
  `legion_push` training no Legion, `formation_ball` no charger and `siege_turtle` no siege Epic. With `savePick` a
  picked card it cannot afford stays its next pick until trained (a threat or a new age drops it). Used by
  `formation_ball`, `siege_turtle`, `legion_screen` and `legion_push`; every older proxy is unchanged.
- **`siege_turtle` has 2 turrets**, not 4: with 4 it never fielded its Epic (the mounts eat the gold); the design's
  set-up is "siege range, Cover, Hold".
- **`mono_momentum` plays Charge** like every mono row (A16.5); the "Hold, then Charge" exploit is `formation_ball`.
- **`testudo.off`** (G6's `formation.off`, task 5) removes the testudo ability (plain infantry), rather than "cover
  0, no pace change": a shell that still closes would stop attacking for nothing and inflate the formation's value.

## The G2 scenarios, as built

Small deterministic lane set-ups on the real sim (`devSpawn`), L1 and equal gold as in the counter matrix, no clock,
no Last Stand, 5 seeds, scored like the duels. Pass lines: `raider` (the raid's base damage with the counter holding
its gate ≤ 25% of the same raid on an empty lane), `cover` (the counter attacking a wall of 2 Cover troops with 2
straight shooters behind, same gold: ≥ 60), `artillery` (the counter against the artillery behind a screen, both sides
screened: ≥ 60), `aim` (the counter starting on the aimer: ≥ 60; spoiled aims reported), `testudo` (both sides escorted
by a screen and two shooters whose shots the shell stops: ≥ 60), `square` (drop 2: a `line` card with the Firing Line
and the Square on, against a charger; judged only once the sim forms a Square).

## First scenario readings (drop 1 content, SIM M1 only; 5 seeds each, 2026-12-15 ~10:00)

Not gate numbers yet (M2's Raider, War Cry and siege checks and M3's testudo are not in the sim, and the matrix is
stale), but they show the set-ups work and already name a few things for the lead:

| Scenario | Counter vs card | Reading | Note |
|---|---|---|---|
| raider | Bonker vs Torch Runner | raid kept 0% | blocked; no run-past yet (Raider lands with M2) |
| raider | Bolas Thrower vs Torch Runner | raid kept 43% | a slow alone does not stop a raid |
| raider | Tragic Chorus vs Thracian Raider | raid kept 52% | as above |
| cover (screened) | Atlatl vs a Hide Shield wall | 76% | a straight shooter (Pebbler) scores 21%: the wall holds against straight shots |
| cover (screened) | Cretan Archer vs a Shield Bearer wall | 82% | the Javelineer scores 16% |
| cover (screened) | Boulder Hurler vs a Hide Shield wall | 22% | **Shatter does not beat the wall**: the Anti-heavy's light-troop malus outweighs it |
| artillery | Amazon Rider vs Scorpion | 79% | |
| artillery | Sabertooth vs Atlatl | 56% | just short of 60 |
| aim | Hoplite vs Belly Bowman (in contact) | 95% | **0 aims spoiled**: the Belly Bowman is braced (the Anti-heavy kit), so Shove cannot knock it back (A18.17.3: Brace resists 100%) |
| testudo | War Elephant vs Legion | 72% | the shell never closes yet (M3) |
| testudo | Scorpion vs Legion | 14% | as above |
| square | Longbowman (line) vs Destrier Knight | not judged | no Square forms yet (M2) |

For the lead: the Belly Bowman's named counter Hoplite works by beating it in melee, not by spoiling its aim, as
long as the Bowman keeps Brace; and the Boulder Hurler as a named counter of the Hide Shield is weak in a fight.

## Dry run of the whole pipeline (2026-12-15 10:33, tiny sizes, M1 sim, stale matrix: not gate numbers)

Every command ran end to end in about 30 s through `quiet.sh` (`S/sig-gates/dryrun.sh`, reports in `S/sig-gates/dry/`,
the gate table in `S/sig-gates/dry/gates/gates.md`). Readings worth a look once M2 and M3 are in:

- **G9 (headless): the worst-case Full War is +37% slower on drop content** (615 against 449 ms, one run each, load
  about 2.5; the drop's battle even spawned fewer units: 748 against 810). The live content skips the formation pass
  (`sigActive` false); on drop content it runs every tick, with the coverage scan per impact. Re-measured with 5 runs
  after the merge; if it holds, the lead (SIM) gets it as a G9 failure (gate +15%; the budget of 850 ms still holds).
- **A2.14's Anti-heavy band (65-85) is exceeded** in two fresh duels: Spear Hunter vs Woolly Rhino 86.7% and Phalangite
  vs War Elephant 86.7% (6 v 4): Hardened's flat cut does not dent the ×3 bolt, and both Heavies lost their cleave.
- **G3 and G4 on the stale (pre-M1) matrix:** 8 cards short of two answers (the 50-gold raiders and Footman lack a
  50-gold answer; the Mammoth has none ≥ 55), and 38 counter-twin pairs (r ≥ 0.92), e.g. Hoplite and Legion 0.987,
  Bonker and Pelt Rager 0.997. Expected to move once the matrix sees the signatures.
- **G6** reads 0.0 for the Wedge and the testudo: M2's Wedge bonus and M3's testudo are not merged yet (the variant
  itself works: a cover ball plays differently with its Shield Wall off, `signatures.formations.test.ts`).

## The static gates, as built

- **G4 method check:** on the live matrix, supports included, my profile correlation (row and column, the pair left
  out, Pearson) finds exactly the 46 pairs at ≥ 0.95 that `item51-signatures.md` reports (and 69 at ≥ 0.92).
- **War Hound:** hidden, no matrix row: its G2 rows are reported, not judged (CONTENT's question 2); the
  signatures-per-age check counts collectable cards only (Bronze 21 with the Legion, Medieval 20).

## Drop 2, F2 cloud round 3 (2026-12-26, a89f0b8, against drop 1)

The table and the read: `docs/signatures/reports/f2r3-gates.md`. The whole table:
`reports/f2r3/reports/sig2-release/gates.md` (force-added).

## Drop 2, F2 cloud round 2 (2026-12-25, 3665de6, against drop 1, with the raider hold-back)

Drop 2 content `05253a87` (f2-lead 6efc1d5c: chargers at +25% pace, Highlander HP 330, Voltigeurs damage 18, War Cry
every 8 s, Iron Mantlet Cover 1,500), matrix `sig2-08564c53`, against drop 1 `d20a3fe7`; f2-gates on `main-ipy06f`
(main's own changes move neither drop: the tiny A/B). Five cloud machines (`gates-f2r2-1` to `-5`), 54 batches: no
`g7.exploits.short.*`, `sigrows` or bench, so their G7, G8, WP and RAID rows read pending or absent. The whole table:
`reports/f2r2/reports/sig2-release/gates.md` (force-added).

| Gate | Round 2 | Round 1 | The rows that fail, and what moved |
|---|---|---|---|
| G1 (2,000, against drop 1) | FAIL, 11 of 16 | 9 of 16 | Powder Monkey -5.3 (drop 1 -11.0; +5.7 [2.7, 8.8]); Dispatch Rider +4.2 (-1.4; +5.6 [2.4, 8.7]); Iron Mantlet +7.3 (+3.0; +4.3 [1.4, 7.2]; round 1 +7.1); Grand Marshal -4.7 (-1.0; -3.8 [-6.7, -0.9]); Armoured Car +8.4 (+5.2; +3.1 [0.3, 6.0]; round 1 +2.2, passed). Now passing: Voltigeurs -0.9 against drop 1 (round 1 +9.2), Highlander +0.9 (+5.5), Bronze Cannon +2.9 [0.3, 5.6] (+3.5). Still passing: Dragoon -0.0, Steam Tractor +0.9, Steam Driller, Sapper, Wall Gunner, Lindworm, Hydra, Matriarch |
| G1P | FAIL, 4 of 5, one reported | 3 of 5 | today's Steam Tractor for the Steam Golem -4.8 [-7.7, -2.0] (round 1 -6.4). Pass: the Carbineer's self probe -0.3, the Blunderbuss -1.1, the Coal Miners +2.3 (round 1 +3.5), today's Dragoon +2.7. Reported: the Bomb Bowler +9.0 |
| G2 | FAIL, 241 of 267 | 240 | the Square against its charger 25.6% and 26.5% (round 1 22.1, 20.7), its leaper 25.0% and 31.5%; the Firing Line against its lob 2.0% and 29.2%; the Sapper's two answers (matrix 50.0%, the raid kept); the Medieval Spotting marker +0.0. The Grenadier against the Cuirassier passes now |
| G3, G4 | FAIL, 35 of 40; 4 pairs | same | as round 1 |
| G5 | FAIL, 47 of 52 | 47 of 52 | `siege_turtle` 0% in all four formats; `line_ball` Short against its control (drop 1's row). `raider_rush` in `short.medieval` 24.5% [20.5, 28.9] (ceiling 25%); `cover_ball` against drop 1's rules -8.2 to +0.0 |
| G6 | FAIL, members 1 of 8, breakers 14 of 24 | 0 of 8, 15 of 24 | pass: the Fusilier's Firing Line +3.5 [1.1, 5.9] (round 1 -1.1). Under +2: the Wedge forced in threes +0.8 and +0.1, the Drillers' Phalanx +0.4, the Square +0.6 and +1.1, the Carbineer's Firing Line -0.1, the Mantlet's Shield Wall -1.1. The Square's breakers read it further ahead (Spark Scientist value 39.2, Trench Mortar 16.3, Grenadier 12.7); the Harpoon Gunner's brace now cuts the Industrial Wedge only 4.8 |
| G7 (part) | FAIL, 189 pass, 7 fail | 219 pass, 8 fail | `shield_ball` Standard 43.3% against drop 1's 24.9% (+18.4); the Industrial camp's Bell -13.0; Full War casts per stay 1.0; no research vs research in Standard 31.1%; the three A2.14 duels (drop 1's too). Now passing: Mono Anti-heavy vs mono Heavy in Gunpowder 75.0% [70.5, 79.0] (round 1 22.1%; the lane batch, corrected 2026-12-25: an earlier version of this row called it unmeasured). Not played: the Short B12 rows and `sigrows` |
| G8 (part) | PASS, 22 of 22 | 22 of 22 | Cuirassier vs Corsair holds |

**The raider hold-back beside the drop** (`reports/f2r2/reports/sig2-holdback`; the Powder Monkey and the Dispatch
Rider on today's rules under their Raider chip, the rush spamming the same two cards):

| Row | The drop (raids) | Hold-back on the drop's matrix (cloud) | Hold-back with drop 1's rows for the two cards (local) |
|---|---|---|---|
| Powder Monkey, G1 against drop 1 (-11.0) | -5.3 (+5.7) FAIL | -3.9 (+7.1) FAIL | -15.3 (-4.3 [-6.9, -1.7]) FAIL |
| Dispatch Rider, G1 against drop 1 (-1.4) | +4.2 (+5.6) FAIL | +12.6 (+14.0) FAIL | -3.7 (-2.4 [-5.3, 0.6]) PASS |
| `raider_rush`, `short.medieval` (≤ 25%) | 24.5% PASS | 72.5% [67.9, 76.6] FAIL | 13.5% [10.5, 17.2] PASS |

The hold-back keeps drop 2's matrix, which was built with the raids. The bots read the two cards as raiders that only
melee stops, and a raid guard keyed on the raid ability never fires. So the cloud column measures the stale matrix as
much as the hold-back. The local column (`reports/f2r2/diag`, same sizes, 3 workers) gives the two cards drop 1's rows
and columns of the matrix: today's rules as drop 1's bots read them. A real hold-back regenerates the matrix and lands
somewhere near it, but drop 2's other cards make it differ. One more reading: spamming today's two cards in drop 1's
own game (the chip patched on so the rush fields them) wins 34.3% [29.8, 39.0]. Drop 1's 16% rush played random
cards in those ages.

## Drop 2, F2 cloud round 1 (2026-12-25, 3eabfd9, against drop 1)

Drop 2 content `f3b63269` (f2-lead db310fb: round 1's numbers, the raid guard, the Spotting rule), matrix
`sig2-1ae4952b` (drop 2's own, so G2-G4 read drop 2 for the first time), against drop 1 `d20a3fe7` (F1e). Five cloud
machines (`gates-f2r1-1` to `-5`, the `shards_5` layout, 4 workers), all nine reference batches played; no bench (it
passed in run 1; G9 reads pending). The whole table: `reports/f2r1/reports/sig2-release/gates.md` (force-added).

| Gate | Round 1 | Run 1 | The rows that fail, and what moved |
|---|---|---|---|
| G1 (2,000, against drop 1) | FAIL, 9 of 16 | 6 of 16 | Iron Mantlet +10.2 (drop 1 +3.0; +7.1); Voltigeurs +7.9 (-1.3; +9.2); Highlander +6.5 (+1.0; +5.5; the lead: today's card already reads about 3 over drop 1 on drop 2's content); Dispatch Rider +3.9 [1.7, 6.1] (-1.4; +5.3; run 1 -20.4); Grand Marshal -5.4 (-1.0; -4.5; run 1 passed); Bronze Cannon -12.0 (-15.5; +3.5 [0.8, 6.2]); Powder Monkey -7.1 (-11.0; +4.0 [0.9, 7.0]; run 1 -39.2). Now passing: Steam Driller -0.8 (run 1 +15.7), Dragoon -4.7 against drop 1's -3.5 (-1.3), Lindworm +2.0, Steam Tractor -2.9. Still passing: Armoured Car (+2.2 against drop 1), Sapper, Wall Gunner, Hydra, Mammoth Matriarch |
| G1P (the lead's six) | FAIL, 3 of 5, one reported | 1 of 3 | Coal Miners for the Riveter +3.5 [0.7, 6.4] (run 1 +8.5); today's Steam Tractor for the Steam Golem -6.4 [-9.3, -3.5]. Pass: the Carbineer's self probe (today − drop -0.7 [-2.7, 1.3]), the Blunderbuss -0.0, today's Dragoon for the Cuirassier -0.5. Reported: the Bomb Bowler for the Carbineer +4.6 |
| G2 (drop 2's matrix) | FAIL, 240 of 267 | 241 of 265 (stale matrix) | the Square still loses to its charger and leaper (Fusilier vs Cuirassier 22.1%, Carbineer vs Steam Golem 20.7%; run 1 8.7 and 7.0), the Firing Line to its lob (2.0%, 29.2%); the Riveter and the Coal Miners against the Sapper read 50.0% in the matrix (run 1 72-77%) and the tunnel scenario keeps the raid; the Medieval Spotting marker +0.0; Overrun takes nothing from the Matriarch's answers, the pairs keep the matrix's 29.5% and 41.5% |
| G3 | FAIL, 35 of 40 | 36 of 40 | Powder Monkey, Hussar (none ≥ 55), Sapper (none ≥ 55), Land Dreadnought, Dispatch Rider |
| G4 | FAIL, 4 pairs ≥ 0.92 | 6 | Coal Miners and Iron Mantlet 0.982, Coehorn Crew and Rocket Cart 0.980, Riveter and Iron Mantlet 0.950, Steam Golem and Steam Tractor 0.948 |
| SIG | PASS | PASS | |
| G5 | FAIL, 47 of 52 | 40 of 52 | `siege_turtle` 0% in all four formats; `line_ball` Short against its control (26.3% against `formation_ball`'s 20.5% + 5; Short War plays only drop 1's ages, so this is drop 1's row). Now passing: `raider_rush` in `short.medieval` 23.3% [19.4, 27.6] (run 1 44.3%; ceiling 25%), `line_ball` under its 45% ceiling everywhere. `cover_ball` against drop 1's rules -7.7 to +0.0 |
| LEG | PASS, 9 of 9 | same | |
| G6 member rows | FAIL, 0 of 8 | 1 of 8 | forced rows: the Wedge in threes +0.5 (Cuirassier) and +0.3 (Steam Golem), the Steam Drillers' Phalanx behind Iron Mantlets +0.8; the Square +0.5 (Fusilier) and +1.4 (Carbineer); the Firing Line -1.1 (Fusilier) and -1.7 (Carbineer; run 1 +3.0, passed); the Iron Mantlet's Shield Wall -1.4 |
| G6 breakers | FAIL, 15 of 24 | 18 of 24 | the Square's breakers now read the Square ahead (the Grenadier's lob: value 10.6, cut -10.6; the Trench Mortar, the Bomb Bowler and the Harpoon Gunner in Industrial); the leapers against the Firing Line and the Phalanx, the Steam Golem against the Firing Line, the Steam Tractor's shove. Now passing: the Grenadier's brace against the Gunpowder Wedge |
| G7 | FAIL, 219 pass, 8 fail | 218 pass, 7 fail | `shield_ball` Standard 43.0% against drop 1's 24.9% (+18.1; run 1 +12.7 against 33.8%; the lead's 100-match read was 25.0%); Mono Anti-heavy vs mono Heavy in Gunpowder 22.1% (drop 1 84.8%); the Industrial camp's Bell -14.0 (drop 1 -4.7); Full War casts per stay 1.0 (drop 1 2.0); no research vs research in Standard 30.9% (≤ 30%; drop 1 29.5%); the three A2.14 duels, as on drop 1 |
| G8 | PASS, 22 of 22 | 20 of 22 | Cuirassier vs Corsair 70.6% (run 1 34.9%); mono Heavy in Gunpowder 25.5% (run 1 51.3%) |
| G9 | pending (not run) | PASS | run 1: +7.2% per unit-tick |
| WP, RAID (reported) | | | identical to drop 1 (the kit plays drop 1's ages) |

## Release-size gate table, run 3 (2026-12-25, 4b84628, after F1e)

Drop content `d20a3fe7` (F1e: Hunting Wolves 11 damage on a 1,050 ms bite, the Brigand 209 HP on a 1,050 ms swing,
the de-phase), matrix `sig1-b0c59377`, five cloud machines (`gates-rel3-1` to `-5`, 4 workers; every batch has its
report): every drop batch and the bench; run 2's paired live mirrors and line-ball rows and run 1's other six live
baselines carried over (the tiny check on 4b84628 matched its 11 live batches field for field with the earlier tiny
runs, and every G1 live row here is identical to run 2's). The whole table with every row:
`reports/rel3/reports/sig1-release/gates.md` (force-added); the batch reports stay on the shard branches.

| Gate | Run 3 | Run 2 | The rows that fail, and what moved |
|---|---|---|---|
| G1 (2,000, the lead's rule) | FAIL, 17 of 22 (the Legion pending) | 20 of 22 | Kennel Master +6.0 [3.9, 8.1] (live -2.1; drop − live +8.1; run 2 +1.7); Boulder Hurler +4.0 [2.0, 6.0] (live -0.1; +4.2; run 2 +2.3); Torch Runner -3.9 [-6.1, -1.7] (live +14.5; -18.4; run 2 +1.5); Crossbowman -3.6 [-5.8, -1.5] (live -0.4; -3.2; run 2 -2.0); Thracian Raider -3.3 [-5.5, -1.1] (live -10.3; +7.0; run 2 -1.7). Now passing: Hunting Wolves -9.4 against its live row -11.0 (+1.6; run 2 +34.3), the Brigand -2.4 (run 2 -9.3). The F1e cards land; the five that cross moved 1.5-5.4 points with the de-phase and the new matrix |
| G1P (probes) | FAIL, 3 of 5 | 2 of 5 | Pelt Rager for the Bonker +7.7 (drop 9.6, live 1.9; run 2 +6.6); today's Shield Bearer for the Hoplite +4.4 (drop 0.1, live -4.3; run 2 +1.6). Now passing: the Squire Pair -2.4 (run 2 -3.5), the Yeoman Archer +0.6 (+4.1); the Greatsword Knight -0.5 |
| G2 | FAIL, 160 of 162 | same | Spear Hunter vs Mammoth Matriarch 27.3%; Boulder Hurler vs Mammoth Matriarch 43.7% (scenario 38.8%) |
| G3 | FAIL, 48 of 61 | 48 of 61 | the same thirteen (the Commons and Legendaries answered only by dearer cards, the Matriarch with none ≥ 55) |
| G4 | FAIL, 30 of 393 pairs ≥ 0.92 | 29 | as run 2, one pair more |
| SIG | PASS | PASS | |
| G5 | FAIL, 20 of 24 | 20 of 24 | `siege_turtle` 0% in all three formats (band 35-45%); `cover_ball`'s Final Bell in Standard 3% (slack +2). `cover_ball` against the live rules: Short 22.0% (37.5%), Standard 44.0% (47.8%), Full 46.0% (52.8%); `raider_rush` ≤ 2.0%, `formation_ball` 20.5 / 1.0 / 6.3%, the monos ≤ 1.8% |
| LEG | PASS, 9 of 9 | same | Hoplite vs Legion 56.3% |
| G6 member rows | FAIL, 2 of 13 | 2 of 13 | pass: the Pikeman's Phalanx +4.4, Hunting Wolves' Pack +4.5. Under +2 as in run 2: Shield Wall (Hide Shield +0.8, Shield Bearer -1.4, Footman +1.9), Phalanx (Spear Hunter +0.7, Phalangite -0.4), Wedge (Tuskback +0.4, War Chariot +0.2, Destrier -0.1), Pack (Kennel Master +1.0; forced Sabertooth 0.0, Beast Caller +0.3) |
| G6 breakers | FAIL, 13 of 22 | 16 of 22 | **new: the Wedge's breakers stop cutting** in Stone (Spear Hunter's brace: cut -1.4, run 2 +9.2; the Bolas Thrower's slow: 4.0, run 2 14.9) and Bronze (the Phalangite's brace: -0.9, run 2 +9.3), the Wedge's value unchanged (5.3-5.7). Still failing: the leaper and the shove against the Phalanx (Stone, Bronze), the Pikeman's brace and the Longbowman's slow against the Medieval Wedge |
| G7 | FAIL, 224 pass, 6 fail | 221 pass, 8 fail | `line_ball` Short 26.3% against 17.8% live (+8.5, slack +5; run 2 +5.7). Drop only (live passes): Full War median 14:13 (15:00 ± 45 s; live 14:23; run 2 13:13); Short War casts per age stay 1.0 (1.5-3.5; live 2.0); the three A2.14 duels at 85.8-87.0% (65-85), as in runs 1 and 2. Now passing: Full War first-mover 49.8% [47.6, 52.0] (run 2 46.5%), Full War casts per stay 2.0 |
| G8 | PASS | PASS | mono Heavy ≤ 3.8% per age; Heavy share 30.4% (Short), 30.5% (Standard) |
| G9 | PASS | PASS (run 1's bench) | +5.9% per unit-tick (0.89 against 0.84 µs); 641 ms, 684 ms with the Legion; raw +23.4% |
| G10 | pending | pending | SIG-VIEW's captures and the owner's video |
| WP (reported) | | | Kettle's Bronze l02 fixed: 66.5% against 64.0% live (+2.5; run 2 -11.9). Ledger's Medieval l02 -12.5 (run 2 -11.1); Moss's Bronze l03 -7.8, Medieval l03 -2.1; the l01s within 3 points |
| RAID (reported) | | | raids > 30% of the loser's base damage: 1.1% (tier II), 0.8% (III), 1.1% (IV); War Path 3.0% (Stone), 3.0% (Bronze) |

**The Full War length ablation** (shard 4: paired Full mirrors, 400 matches each on the same seeds, the G7 mirror form,
`reports/rel3/reports/sig1-abl`):

| Variant | Median | Against the row without a variant |
|---|---|---|
| none | 13:14 | |
| `links.off` | 12:55 | -0:19 |
| `cover.off` | 13:19 | +0:05 |
| `revert.tuskback` | 12:47 | -0:27 |
| `revert.destrier_knight` | 13:19 | +0:05 |
| `revert.bonker` | 14:42 | **+1:28** |
| `revert.hoplite` | 12:52 | -0:22 |

Only today's Bonker moves the length beyond the spread: with it the median is 14:42, inside 15:00 ± 45 s. The links
and Cover do not shorten Full War. The spread is wide because the lengths are bimodal (about half the matches fall
between 12:00 and 17:00): the 400-match row without a variant reads 13:14 against the 2,000-match mirror's 14:13 on
the same tree, so a shift under half a minute at 400 matches is noise.

## Drop 2's release-size table, run 1 (2026-12-24, 8e45d24, against drop 1)

Drop 2 content `36bf1238` against drop 1 `8222bb3c`, five cloud machines (`gates-d2-1` to `-5`, 4 workers), drop 1
release run 2's eight reference batches, G9 on 8783233. The matrix is drop 1's file (`sig1-f8f8393c`, stale against
drop 2's inputs `sig2-06563528` until X2), so G2-G4 are not drop 2's yet. The whole table:
`reports/d2rel1/reports/sig2-release/gates.md` (force-added).

| Gate | Verdict | The rows that fail, and the numbers that matter |
|---|---|---|
| G1 (2,000, against drop 1) | FAIL, 6 of 16 | Powder Monkey -39.2 (drop 1 -9.8; -29.4), Dispatch Rider -20.4 (+3.6; -24.0), Steam Driller +15.7 (-3.9; +19.7), Voltigeurs +4.2 (-6.2; +10.5), Dragoon +5.5 (-3.9; +9.5), Lindworm +9.6 (+0.8; +8.8), Steam Tractor -8.9 (+0.3; -9.2), Highlander -4.4 (+3.5; -8.0), Iron Mantlet +8.9 (+3.7; +5.2), Bronze Cannon -10.9 (-14.9; +3.9). Pass: Grand Marshal, Wall Gunner (+0.4 against drop 1), Armoured Car, Hydra, Sapper, Mammoth Matriarch (+0.8 against drop 1) |
| G1P (the tool's probes) | FAIL, 1 of 3 | Coal Miners for the Riveter +8.5 [5.5, 11.4], Bomb Bowler for the Carbineer -9.2 [-12.2, -6.1]; pass: Blunderbuss for the Fusilier -1.1. No probe: the Corsair, the Cuirassier, the Steam Golem (`G1_PROBES[2]` is the lead's) |
| G2 (stale matrix) | FAIL, 241 of 265 | among the family scenarios: the Firing Line against lobs 0.0% and 29.2%, the Square against a charger 8.7% and a leaper 23.5%, Backstep against fast melee 50.5%. Not judged: both Spotting rows fired no shot, Overrun's two answer rows no trample, Focus against a summoner no step |
| G3 (stale matrix) | FAIL, 36 of 40 | Powder Monkey, Riveter, Dispatch Rider (dearer answers only), Hussar (none ≥ 55) |
| G4 (stale matrix) | FAIL, 6 pairs ≥ 0.92 | Coehorn Crew and Rocket Cart 0.982, Steam Golem and Steam Tractor 0.967, ... |
| SIG | PASS | two ages, ≥ 20 families each |
| G5 | FAIL, 40 pass, 12 fail | `siege_turtle` 0% in all four formats; `line_ball` under the turtle band (35-45%) in every format (23.5% Short, 1.5% Standard, 10.0% Full, 14.8% `short.medieval`); `raider_rush` 44.3% in `short.medieval`. Pass: `tunnel_rush` ≤ 6.8%, `focus_wall` 6.0-27.8%, `cover_ball` against drop 1's rules (-0.0 to -7.0) |
| LEG | PASS, 9 of 9 | |
| G6 | FAIL, 28 pass, 13 fail | the Square adds nothing (Fusilier -0.2, Carbineer -0.1); the Firing Line +1.9 for the Fusilier; the Wedge ~0 (Cuirassier, Steam Golem); the Steam Driller's forced Phalanx 0.0; the Iron Mantlet's Shield Wall -1.7. Breakers that do not cut: the leapers against the Firing Line and the Phalanx, the Steam Golem against the Firing Line, the Grenadier against the Wedge, the Steam Tractor's shove against the Phalanx |
| G7 | FAIL, 218 pass, 7 fail | `shield_ball` Standard 46.5% against 33.8% on drop 1 (+12.7, slack +5); Mono Anti-heavy vs mono Heavy (Gunpowder) 50.0%; the Gunpowder camp's Bell -6.0; the A2.14 duels (drop 1's three and Harpoon Gunner vs Steam Tractor 86.0%) |
| G8 | FAIL, 20 of 22 | mono Heavy vs tier VII in Gunpowder 51.3% (≤ 35%); Cuirassier vs Corsair 34.9% (≥ 65) |
| G9 | PASS | +7.2% per unit-tick (drop 2 over drop 1); 756 ms, 658 ms with the Legion; raw +7.0% |
| WP, RAID (reported) | | identical to drop 1: the kit's rows play Bronze and Medieval levels and Short War, which drop 2 leaves alone (drop 2's own regions are not in the kit yet) |

## Release-size gate table, run 2 (2026-12-24, 8c9145f, after F1d)

Drop content `8222bb3c`, matrix `sig1-f8f8393c` (fresh), five dedicated 4-core machines (`gates-rel2-1` to `-5`, one
shard each, 4 workers): every drop batch again, at run 1's sizes, the mirrors paired at 2,000 a format; run 1's six
live baselines and its bench kept (the live game has not moved: the line ball's live rows, played again, read
exactly 17.8% and 8.8%). The whole table with every row: `reports/rel2/reports/sig1-release/gates.md` (force-added);
the batch reports stay on the ten shard branches.

| Gate | Run 2 | Run 1 | The rows that fail, and what moved |
|---|---|---|---|
| G1 (2,000, the lead's rule) | FAIL, 20 of 22 (the Legion pending) | 18 of 22 | Hunting Wolves +23.4 [21.4, 25.3] (live -11.0; drop − live +34.3; run 1 -16.9): today's numbers with the drop's rules overshoot; the Brigand -9.3 [-11.4, -7.2] (live -0.6; -8.8; run 1 +3.9): HP 205 overshoots. Now passing: the Kennel Master +1.7 [-0.3, 3.7], the Flailman +1.8 [-0.3, 3.9]. No kept card crossed the bound at full size: Scorpion +0.9, Ursa Paladin -0.6 against live, Boulder Hurler +2.3, Shield Bearer -2.9 and War Elephant -2.3 the closest |
| G1P (probes) | FAIL, 2 of 5 | 2 of 5 | Pelt Rager for the Bonker +6.6 [3.7, 9.5]; Yeoman Archer for the Longbowman +4.1 [1.1, 7.1]; Squire Pair for the Footman -3.5 [-6.4, -0.7]. Pass: the Greatsword Knight, today's Shield Bearer |
| G2 | FAIL, 160 of 162 | same | Spear Hunter vs Mammoth Matriarch 27.7%; Boulder Hurler vs Mammoth Matriarch 44.9% |
| G3 | FAIL, 48 of 61 | 49 of 61 | run 1's thirteen less none, plus Hunting Wolves (answered only by dearer cards) |
| G4 | FAIL, 29 of 393 pairs ≥ 0.92 | 30 | Footman and Flailman 0.995, Bonker and Pelt Rager 0.994, Tuskback and Woolly Rhino 0.992 ...; Sabertooth and Hunting Wolves 0.982 (0.963) |
| SIG | PASS | PASS | 20 / 21 / 20 families |
| G5 | FAIL, 20 of 24 | 20 of 24 | `siege_turtle` 0% in all three formats (band 35-45%); `cover_ball`'s Final Bell vs the Balanced script in Standard 3% against 0% on the live rules (slack +2). Now passing: `cover_ball` vs tier VII Short 22.1% against 37.5% on the live rules (-15.4; run 1 +2.8), Standard 41.3% (-6.5), Full 45.8% (-7.0); `raider_rush` ≤ 2.0%, `formation_ball` 18.3/3.3/7.3%, the monos ≤ 2.0% |
| LEG | PASS, 9 of 9 | same | Hoplite vs Legion 56.0% |
| G6 member rows | FAIL, 2 of 13 | 1 of 13 | new: Hunting Wolves' Pack +3.0 [0.3, 5.7]; the Pikeman's Phalanx +3.2 still passes. Under +2: Shield Wall (Hide Shield +0.8, Shield Bearer -2.8, Footman +1.8), Phalanx (Spear Hunter +0.2, Phalangite -0.1), Wedge (Tuskback +0.5, War Chariot +0.4, Destrier -0.1), Pack (Kennel Master +1.3; forced rows Sabertooth -0.1, Beast Caller +0.2) |
| G6 breakers | FAIL, 16 of 22 | 15 of 22 | new: the Cave Bear's daze cuts the Stone Pack 6.3. Still failing: the leaper and the shove against the Phalanx (Stone: Sabertooth, Bonker; Bronze: Amazon Rider, Hoplite), the Pikeman's brace and the Longbowman's slow against the Medieval Wedge |
| G7 | FAIL, 221 pass, 8 fail | 218 pass, 13 fail | Held balls (decision 4): only `line_ball` Short fails, 23.5% against 17.8% live (+5.7, slack +5; run 1 +32.7); passing now: `flag_ball` -9.3 / +1.0, `shield_ball` -7.5 / -5.2, `longrange_ball` -6.2 / -0.5, `line_ball` Standard +0.0 (Short / Standard, drop − live). Drop only (live passes): Full War median 13:13 (15:00 ± 45 s; live 14:23); Full War first-mover 46.5% [44.4, 48.7] (47-53, paired; live 51.5%; Standard now passes, 48.6%); casts per age stay 1.0 in Full and Short (1.5-3.5; live 2.0); the A2.14 duels Spear Hunter vs Woolly Rhino 86.7%, Phalangite vs War Elephant 86.3%, Pikeman vs Destrier 85.8% (65-85), as in run 1 |
| G8 | PASS | PASS | mono Heavy ≤ 5% per age; Heavy share 30.4% (Short), 30.5% (Standard) |
| G9 | PASS (run 1's bench, 8b1e041) | PASS | +3.7% per unit-tick; 728 / 789 ms |
| G10 | pending | pending | SIG-VIEW's captures and the owner's video |
| WP (reported) | | | Moss's levels fixed: Bronze l03 39.9% against 48.4% live (-8.5; run 1 -24.0), Medieval l03 42.3% against 46.0% (-3.8; run 1 -19.4). New: Bronze l02 (Kettle, tier I) 52.1% against 64.0% (-11.9; run 1 -1.0; cause not traced). Medieval l02 (Ledger) -11.1 (run 1 -11.9); l01s within 3 points |
| RAID (reported) | | | raids > 30% of the loser's base damage: 1.1% (tier II), 1.4% (III), 0.6% (IV); War Path 2.0% (Stone), 3.5% (Bronze); run 1 7.5 / 3.3 / 2.2% and 5.0 / 3.5% |

## Release-size gate table, run 1 (2026-12-24, `main-ipy06f` 8b1e041)

Drop content `01fd449e`, matrix `sig1-8c84e76a` (fresh), five dedicated 4-core machines (one shard each, 4
workers), 2,000 matches a G1 row and probe (±3, the CI within ±6), 400 a proxy row (Short, Standard and Full for
G5), 1,000 pairs a G6 row, the Legion's rows left out (held back, its own job). The whole table with every row:
`reports/rel1/reports/sig1-release/gates.md` (force-added); the batch reports stay on `gates-rel-1` to `-5`.

| Gate | Verdict | The rows that fail, and the numbers that matter |
|---|---|---|
| G1 (2,000, the lead's rule) | FAIL, 18 of 22 (the Legion pending, held back) | Kennel Master +5.0 [3.0, 7.0] (live -2.1; drop − live +7.0); Hunting Wolves -16.9 (live -11.0; -5.9); Brigand +3.9 (live -0.6; +4.5); Flailman +4.7 (live -9.6; +14.3). Passing against their live rows: Ursa Paladin +25.8 (+26.4 live), Bolas Thrower +8.1 (+6.1 live) |
| G1P (probes) | FAIL, 2 of 5 | Pelt Rager for the Bonker drop − live +7.0 [4.1, 9.8]; Yeoman Archer for the Longbowman +4.5 [1.5, 7.5]; Squire Pair for the Footman -3.6 [-6.4, -0.8]. Pass: the Greatsword Knight for the Destrier +0.5 [-2.4, 3.4] (the Destrier is fixed), today's Shield Bearer for the Hoplite +1.8 |
| G2 | FAIL, 160 of 162 (1 not judged: the War Hound, a summon) | Spear Hunter vs Mammoth Matriarch 27.7%; Boulder Hurler vs Mammoth Matriarch 44.9% (front scenario 38.2%) |
| G3 | FAIL, 49 of 61 | the cheap Infantry Commons (Bonker, Torch Runner, Pelt Rager, Hoplite, Thracian Raider, Footman, Flailman) answered only by dearer cards; Mammoth Matriarch none; Bronze Colossus, Wooden Horse, Kennel Master, Siege Belfry one each |
| G4 | FAIL, 30 of 393 pairs ≥ 0.92 | Bonker and Pelt Rager 0.995, Footman and Flailman 0.994, Tuskback and Woolly Rhino 0.991, War Chariot and War Elephant 0.989, Longbowman and Crossbowman 0.988 ... |
| SIG | PASS | 20 / 21 / 20 families |
| G5 | FAIL, 20 of 24 | `siege_turtle` 0% in all three formats (turtle band 35-45%; the live turtles are at 0% too); `cover_ball` Short 40.3% against 37.5% on the live rules, +2.8 (slack +2; CIs ±5). Pass: `cover_ball` Standard 49.3% (+1.5 on the live rules) and Full 52.3% (-0.5), both over 45% alone; `raider_rush` 1.8%, `formation_ball` 17.0/2.5/6.3%, `mono_momentum` and `mono_hardened` ≤ 0.5%; Bells ≤ 1% |
| LEG | PASS, 9 of 9 | Hoplite vs Legion 56.0% |
| G6 member rows | FAIL, 1 of 13 (the testudo left out) | only the Pikeman's Phalanx +3.6 [1.7, 5.5] passes. Shield Wall: Hide Shield +1.0, Shield Bearer -3.0, Footman +1.6; Phalanx: Spear Hunter +0.5, Phalangite -0.2; Wedge: Tuskback +0.5, War Chariot +0.5, Destrier -0.2; Pack: Hunting Wolves 0.0, Kennel Master +1.2, forced rows Sabertooth -0.1 and Beast Caller +0.2 |
| G6 breakers | FAIL, 15 of 22 | the leaper and the shove do not cut the Phalanx (Stone: Sabertooth 7.0, Bonker 0.5 against 2.2; Bronze: Amazon Rider 1.4, Hoplite 1.0 against 0.0); the Pikeman's brace and the Longbowman's slow the Medieval Wedge (5.3 and 1.6 against -0.5); the Cave Bear's daze the Stone Pack (2.1, cut 2.3) |
| G7 | FAIL, 218 pass, 13 fail | the held balls (decision 4): `flag_ball` Short 37.8% against 19.8% live (+18.0), Standard 18.0% against 8.8% (+9.2); `shield_ball` Short 40.0% against 31.3% (+8.7); `line_ball` Short 50.5% against 17.8% (+32.7, over 45%), Standard 14.8% against 8.8% (+6.0). Pass: `shield_ball` Standard 36.3% (-2.7), `longrange_ball` 35.8% (+1.8) and 42.3% (+0.8). Drop only, besides: first-mover 46.1% Full and 44.9% Standard (live 52.5%, 50.5%), Full War median 13:42 (live 14:17), casts per age stay 1.0 in Full and Short (live 2.0), the A2.14 duels Spear Hunter vs Woolly Rhino 86.7%, Phalangite vs War Elephant 86.3%, Pikeman vs Destrier 85.8% (65-85) |
| G8 | PASS | mono Heavy 0-5% per age; Heavy beats Infantry 6 of 6; Heavy share 27.9% (Short), 30.4% (Standard) |
| G9 | PASS | per unit-tick +3.7%; 728 ms on the drop, 789 ms with the Legion (≤ 850); raw +18.0% |
| G10 | pending | SIG-VIEW's captures and the owner's video |
| WP (reported) | the early War Path levels are harder on drop content | Bronze l03 (Moss, tier I) 24.4% against 48.4% live (-24.0 [-30.4, -17.6]); Medieval l03 (Moss, tier II) 26.6% against 46.0% (-19.4); Medieval l02 (Ledger) 77.0% against 88.9% (-11.9); Bronze l01, l02 and Medieval l01 within 3 points |
| RAID (reported) | | raids > 30% of the loser's base damage: 7.5% (tier II), 3.3% (III), 2.2% (IV); War Path 5.0% (Stone), 3.5% (Bronze) |

## Smoke gate table (2026-12-22, `main-ipy06f` e00c89b)

The full table at smoke size on **`main-ipy06f` e00c89b** (the lead's T: drop 1 tuned on its own matrix
`sig1-4896cdb9`, the stagger-only shove; SIG-AI's job 3; my 0de537a), drop content `8f3e9d68`, live `7261ed9b`,
measured 2026-12-22 20:09 to 23:50 through `heavy.sh`. Every row with its
hash, date, source and note: `reports/sig1/gates.md` in the worktree; the live baselines in `reports/sig1-live/`; the
ec1f521 run archived in `reports/sig1-ec1f521(-live)/`. Smoke size: 400 matches a G1 row and as many for its live row,
100 a G5 or G7 proxy row (CIs about ±10), 100 pairs a G6 row.

| Gate | Target | Latest (e00c89b) | Verdict |
|---|---|---|---|
| G1 per-card rows | the 95% CI within ±6 of 0, or of the card's own live row (paired); the Legion against 0 | 9 of 23 pass: Woolly Rhino -0.9, Boulder Hurler +1.0, Beast Caller +0.1, Thracian Raider -0.5 (live -13.1), Aulos Piper -0.8, Flailman +1.1 (live -12.0), Brigand 0.0, Kennel Master +0.2, Mangonel Cart -0.9. **No card is outside ±6 of both**; the other 14 are inconclusive at smoke size (the point inside, the CI wider). Inside their live rows: Hunting Wolves -14.9 (live -14.1), Ursa Paladin +24.6 (+28.5), Hide Shield +5.9 (+5.9), Bolas Thrower +7.0 (+6.4), Belly Bowman +3.5 (+4.0), War Elephant -2.8 (-1.3), Scorpion +2.0, Minotaur +2.7, Crossbowman -5.6 (-0.1). Inside 0 only: Sabertooth +2.1, Torch Runner -3.0 (live +15.7), Elk Chieftain +2.4 (+13.6), Shield Bearer +2.5 (-3.6), the Legion +2.1 [-2.3, +6.6] | FAIL (14 inconclusive; release size decides) |
| G1's probes (G1P) | an unchanged card in a changed baseline card's slot: drop row within ±6 (release ±3) of its live row | Pelt Rager for the Bonker -0.3 [-6.6, +6.1]; today's Shield Bearer for the Hoplite +1.8 [-4.8, +8.3]; Squire Pair for the Footman -2.6 [-9.0, +3.8]; Yeoman Archer for the Longbowman **+6.1 [-0.4, +12.7]**; Greatsword Knight for the Destrier Knight at release size (2,000 matches) **-8.2 [-11.0, -5.4]** (drop -5.6, live +2.5). The shovers' and the Footman's changes do not show through; the Longbowman's does, at the edge, and **the Destrier's charge makes it about 8 points stronger than today against an unchanged Heavy** | FAIL (the Destrier; the Longbowman at the edge) |
| G2 named counter | ≥ 60 in the matrix, else the scenario | 143 of 164 pass, 1 not judged (the `sig1-4896cdb9` matrix, fresh) | FAIL |
| G3 two answers | 2 answers ≥ 55, one costing no more | 49 of 61 | FAIL |
| G4 distinctness | no fighting pair r ≥ 0.92 | 31 of 393 pairs | FAIL |
| Signatures per age | one per card, distinct, ≥ 20 | Stone 20, Bronze 21, Medieval 20 | PASS |
| G5 exploit proxies | the A18.17.14 ceilings; `legion_screen` against its live row and `cover_ball` against the same cards on the live rules (+2 points) | **`legion_screen` Short: drop 50.0% against live 39.0%, +11.0 (FAIL)**; Standard 55.0% against 53.0%, +2.0 (pass at the edge); against the 45% ceiling alone it fails both. `cover_ball` 25.0%/33.0%, under the ceiling, and against the live rules 23.0%/49.0% (+2.0, -16.0): pass. `siege_turtle` 0%/0% (turtle band 35-45%; the live turtles are at 0% too). The cover ball's Short Bell 4% (≤ 0% + 2; the same 4% on the live rules). Pass: `raider_rush` 1/1, `formation_ball` 25/4, `mono_momentum` 0/0, `mono_hardened` 2/0, `mono_legion` 17/15, `legion_push` 2/1, the Legion screen's Bells 0%/2%. The ablation (Short): drop 25.0 against live rules 23.0, +2.0 [-8.8, +12.8]: no drop gain left | FAIL (`legion_screen` Short, `siege_turtle`, a Bell) |
| Legion duels (item 45) | vs Ranged ≥ 65, Heavies vs it ≥ 65, Hoplite 40-60 | 9 of 9; Hoplite vs Legion 48.1% | PASS |
| G6 formations, member rows | +2 to +8 per card | 4 of 14: Spear Hunter +7.5, Shield Bearer +2.5, Pikeman +4.5, Kennel Master +2.8. Fail: **the Wedge adds nothing in any age** (Tuskback 0.0, War Chariot +0.5, Destrier -0.5; CIs ±1-2), **the testudo 0.0 [-1.4, +1.4]**, Hide Shield -2.8, Hunting Wolves -2.3, Footman -1.5, Phalangite -1.0 (CIs ±5-8), forced rows Sabertooth 0.0 (not exercised even in threes) and Beast Caller -0.8 | FAIL |
| G6 formations, breakers | the value to ≤ 0, or a cut ≥ 5 | 21 of 25. Fail: the Sabertooth's leap and the Bonker's shove do not cut the Stone Phalanx (7.0 and 0.5 against a 2.2 neutral), the Amazon Rider the Bronze Phalanx (1.1 against 0.0), the Pikeman's brace the Medieval Wedge (2.7 against -0.5) | FAIL |
| G7 unchanged rows | A18.12, A2.14, A2.9.12 and the fort rows on drop content | 182 pass, 6 fail, 102 reported. **Drop only: the held balls win more on drop content: `flag_ball` 47.0% Short (live 29.0%), `shield_ball` 48.0% Short (live 29.0%), `longrange_ball` 54.5% Standard (live 41.0%)**; the Bronze camp's Bell Δ -6.0 (live 0.0, CIs ±7); the A2.14 duels Spear Hunter vs Woolly Rhino 86.7% and Phalangite vs War Elephant 86.3% (65-85). Failing on the live content too (reported, not the drop's): the five 4-turret turtles at 0%, the base time to kill 62-111 s, Standard War's band 61.5% and stays, first-mover 45.5%, the power rows, `no_research` and `few_then_evolve`, the Stone camp +5.0 (live -4.4) and the Medieval camp's Bell -5.5 (live -6.5) | FAIL (the held balls) |
| G8 item 13 | mono Heavy ≤ 35%; Heavy beats Infantry ≥ 65 | mono Heavy 0% (Short and Standard), 0-5% per age; Heavy vs Infantry 6 of 6 (76-84%); the Heavy share of winning armies 29.7% (Short) and 31.6% (Standard), 28.5-31.2% before: not fallen | PASS |
| G9 performance | per unit-tick within +15%, ≤ 850 ms | not measured on e00c89b: the bench took the quiet lock at 23:50 and waited for FACES's Blender render (the `blender-1` slot, about 4.5 hours from 21:02); I released the lock at 00:12 so it would not hold up the machine's heavy jobs. Last measured: the lead's run on 499a680, +7.1% per unit-tick (raw +20.8%), the budget held. Run `tools/gates/run.sh bench` alone on the release machine, or here once the render ends | pending |
| G10 readability | captures and the owner's check | SIG-VIEW's | pending |
| Raid report (A18.17.12) | reported | Short Wars with raids > 30% of the loser's base damage: 14.1% (tier II), 11.1% (III), 9.7% (IV); War Path Normal: Stone 10.0%, Bronze 10.0% | reported |

**The camps (the lead's ask 3).** Each drop age's camp against its wall in the one-age window, 400 matches a row:
camp minus wall +5.0 Stone (live -4.4), +3.0 Bronze (live -0.4), -2.3 Medieval (live -2.6); the Bell Δ +2.3 (live
-5.0), -6.0 (live 0.0), -5.5 (live -6.5). The weaker levies (5 and 6 instead of 7 and 8) do not make the camps
weaker against their walls; the Stone camp reads 9 points better than live, inside the noise of 400 matches (CIs
±6). Release size (1,000 a row) settles it.

The ec1f521 table (2026-12-21) is in git history (f1b95cc) and its reports in `reports/sig1-ec1f521/`.

## G5's held balls, diagnosed (2026-12-21, ec1f521, Short, against tier VII)

| Run | Cover ball | Legion screen | Flag ball |
|---|---|---|---|
| drop content (G5) | 82.0% | 77.0% | 34.0% |
| drop content, Cover off for every card (`--variant cover.off`) | 82.0% | - | - |
| drop content, the testudo off (`--variant testudo.off`) | - | 77.0% | 34.0% |
| drop content, the bot on a 7-troop baseline (50 matches each) | 76% | 78% | 28% |
| live content, each proxy's plan built there (the Cover slot falls back to the Bonker and the Hoplite) | 41.0% | 78.0% | 43.0% |
| live content's rules, the drop's plan (the ablation's `live` entry) | 83.0% | - | - |

The Legion screen's win comes from its composition (Long range and Ranged held at 800 with the aura), which wins
as much on the live content, where it has no Legion: a held long-range ball the B12 set does not cover, so a
finding about the live game (the lead: SIG-AI fixes it; until then G5 reads the Legion screen against the same
proxy on the live content, +2 points at most, `LIVE_READ_PROXIES`). My proxies field 7 troops where the A2.14 bot
fields 5; with the bot on 7 the numbers barely move, so that is not it either.

**The ablation** (`sim-cli ablation`, the lead's request; 44be3d1; Short, 100 matches per entry on paired seeds, the
drop's plan in every entry): the cover ball wins 82.0% on the drop's content and **83.0% with the same cards on the
live content's rules**; no single revert (the 14 drop-changed cards of either plan, the formation links, the AI's
drop-1 rules) moves it beyond its noise (-3 to +4 points). The "41% on live" above was my plan's artifact: the cover
ball's infantry slot takes the content's Cover card, so on the live content (no Cover anywhere) it kept the Bonker
and the Hoplite; with the Hide Shield and the Shield Bearer there (their live resists, no Cover) the same held
shooter ball wins 83% on live rules. So the cover ball is a live finding too, like the Legion screen, not the
drop's. Reports: `reports/sig1/g5.ablation.short`, `reports/sig1/g5.coveroff.short`,
`reports/sig1/g5.testudooff.short`, `S/sig-gates/diag/live-heldballs/`, `S/sig-gates/logs/probe-deck.log`.

## Findings on SIM M2 and M3 (2026-12-15)

1. **G9's bench read the JIT's history** (fixed in the tool, 21cee75). Timed one after another in one process, the
   drop's battle ran in two modes on one deterministic replay (962, 979, 968, 603 and 986 ms) while the Legion's
   battle on the same content read 613. Each battle is now recorded and timed in its own worker thread (a fresh
   isolate, as a browser plays one content). The drop's own time is where M1 left it (585 against 584 ms); the ratio
   grew because the live battle reads faster in its own isolate, so the M1-era +28% (+13.8% per unit-tick) likely
   understated it. Sent to the lead through the orchestrator.
2. **G6's off rows crashed the AI** (fixed, 9e3c7fc): my variant wrote `null` for an off formation, and the AI reads
   `links.shieldWall.min` once the entry is not `undefined`. An off formation is now an absent key, as the schema
   has it; a test plays every off variant with the AI seated. The batches were re-run (0 crashes).
3. **The Shield Wall's breaker scenario** held its wall at a flag, where its shooters stand out of range, so the
   wall's bonus never showed (on and off 14.2%). It now plays G2's cover set-up (both sides on Charge behind a
   screen): the wall is worth +5.4 (Stone), +7.5 (Bronze) and +4.7 (Medieval) against straight shooters, and arcs,
   Shatter and call-ins take it to 0 (the Stone call-in to +1.0).
4. **Rows the bots never exercise:** the Sabertooth's and Beast Caller's Pack rows and the Destrier Knight's Wedge row
   read 0.0 [0.0, 0.0]: on and off identical in every seed, so tier V Balanced never fields a linked Pack of 3 with
   them, or two charging Destriers together. A forced-formation row (the card trained in threes) would show the
   bonus; the gate as written reads the bots' play.

Questions for the lead:
1. **G6's breaker line** ("cuts the formation's win share by ≥ 5 points in a scenario") cannot pass where the
   formation itself adds less than 5 in that scenario, even when the breaker takes it to 0 (Medieval wall: +4.7,
   every breaker to 0.0). Keep ≥ 5, or read it as "takes the value to ≤ 0, or cuts ≥ 5"?
2. **G6's member rows** read the tier V bots' own play; where they rarely link members (point 4), should the row
   force the formation (the card in threes), or report "not exercised" and leave the gate to the scenario?

## The lead's readings of 2026-12-21, built (782a291)

DESIGN A18.17.14 and `docs/decisions.md` (SIG-LEAD, 2026-12-21) decided CONTENT's questions 5-10 and mine:

1. **Summons count with their summoner** in the scenarios (`runLane`): a summon of a counted unit joins the counted
   units at its spawn (its HP joins the HP fielded), and a side is down only when its summoners and summons all
   are. Kennel Master vs Yeoman Archer (artillery set-up) now reads 13.7% (4% before): 23 hounds fought, and the
   masters and hounds fell at 38 s with the archers on 72.7% HP.
2. **`front`** (a shooter that wins from behind a front): both sides behind two of the age's Infantry Commons at
   equal gold, both on Charge; counted: the counter and the threat; ≥ 60. Routed for a shooter named against a
   ground melee troop. On 2e10a86: 1 of the 13 pairs the matrix fails passes (Atlatl Thrower vs Pelt Rager 68.8%);
   the rest read close to their duels (Pebbler vs Bonker 31%, Javelineer vs Hoplite 32%, Crossbowman vs Greatsword
   Knight 23%). With the counter holding at its flag instead, Pebbler vs Bonker reads 76% and Javelineer vs Hoplite
   79%: the threat walks the whole approach under fire, which is the stance, not the front (left as decided).
3. **`charge`** (a slow or chaff against a charger): the charger starts at full run-up at p 250 and charges in, the
   counter holds at its flag (450); ≥ 60. The chaff passes (Hunting Wolves vs Tuskback 92.6%, Squires vs Destrier
   Knight 87.0%), the slows do not at equal gold (Bolas Thrower vs Tuskback 11.1%, Longbowman vs Destrier Knight
   21.0%, Tragic Chorus vs War Chariot 9.1% with no charge landing at all).
4. **G2 routing:** a raider's counters are judged by the raider scenario only (a duel has no base to raid); a breaker
   of Cover, the Shield Wall or the testudo (arcs and lobs, Shatter, call-ins, siege bolts) that the matrix does not
   pass passes by G6's cut on the threat's own scenario (a wall of the Cover card with shooters behind it, the card's
   Cover switched off with the new variant `cover.off.<card>`; the Legion's shell with `testudo.off`), its equal-gold
   share reported. On 2e10a86 the Cover is worth +13.1 (Hide Shield), +16.3 (Shield Bearer) and +13.4 (Footman)
   against straight shooters, and every named breaker takes it to 0.0-1.8: all ten pass (equal gold 8-100%); the
   Scorpion takes the testudo's +3.4 to 0.0 and passes. **G2: 137 of 171 pass**, 1 not judged (before CONTENT's
   renames of the raider counters).
5. **G6:** a breaker passes when it takes the formation's value to ≤ 0 or cuts it by ≥ 5. A row whose on and off
   matches all end identically (the same final state hash) gets a forced row: the scripted Balanced proxy trains
   the card in threes (a group every 4 other trains, saved for, no research while one is pending), on and off on
   the same seeds against tier V; the forced row judges and the bots' row is reported.
6. **G9** gates the replay time per unit-tick against +15%; the raw ratio and the battle sizes are reported; the
   850 ms budget stays gated for the drop's and the Legion's battles.

## The lead's readings of 2026-12-21 and 2026-12-22, built (95881d1)

1. **G1** (A18.17.14, `docs/decisions.md`): `balance --signatures 1 --live-rows` plays each changed card's row a
   second time on the live content's rules (the `live` variant), in the same one-age window, on the same seeds and
   with the same plans. A card passes when its row's 95% CI lies within ±6 of 0, or when the paired difference from
   its live row (drop minus live, per seed) does. The card table shows the drop row, the live row and the difference.
   A unit the live content lacks is held to 0: the Legion. (A situational power row would be too; drop 1 changes
   none.)
2. **The cover ball** (2026-12-22): read like the Legion screen, but against the same cards on the live rules (+2
   points at most), not against the live batch's own plan: `exploits --signatures 1 --proxies cover_ball
   --variant live` on the G5 row's own seeds is the ablation's live entry (83.0% on ec1f521, Short). The live
   exploit itself is SIG-AI's job 3 (`shield_ball`, a live B12 proxy). `LIVE_READ_PROXIES` now names what each row
   is read against: `legion_screen` the live batch (`reports/sig1-live/`), `cover_ball` the live rules.

## Evidence

- Probe logs: `S/sig-gates/probe*.mts` (scripts), outputs in this report's notes above.
