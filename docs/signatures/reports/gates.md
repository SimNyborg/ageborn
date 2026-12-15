# Track SIG-GATES report: the gates of signatures drop 1 (queue items 51 and 52)

Worktree `S/wt-sig-gates`, branch `sig-gates` (from `main-ipy06f` c05a3fd). Brief: `docs/signatures/gates-1.md` and the
"SIG-AI, SIG-GATES and SIG-UI" section of `docs/signatures/jobs-2.md`. Lock tag `SIGG`, scratch `S/sig-gates/`.

## Status (kept current; newest first)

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

## How to run the gates (smoke size, one age window per batch, through `S/bin/quiet.sh SIGG`)

`S/sig-gates/smoke.sh [batch ...]` runs every batch below in order (resumable: a batch with a report is skipped
unless `FORCE=1`), logs to `S/sig-gates/logs/smoke-<batch>.log` and rebuilds the gate table. Batches: `duels`,
`g1.<age>`, `g5.short`, `g5.standard`, `g6.<age>`, `g7.mirror.<format>`, `g7.exploits.<format>`, `g7.lane`,
`sigrows`, `bench`, and the reported `g1w2.<age>`. By hand:

All commands from the worktree root; reports go to `reports/sig1/<batch>/` (`--out`), the gate table to
`reports/sig1/gates.md`.

```sh
# G1: the changed cards of one age in their one-age window (repeat for bronze, medieval)
S/bin/quiet.sh SIGG 40 "G1 stone" npx tsx tools/sim-cli.ts balance --signatures 1 --card-format w1.stone \
  --cards <the changed Stone cards, from reports/sig1/gates.md> --no-mirror --no-scenarios --out reports/sig1/g1.w1.stone --no-gate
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

## Gate table

The latest numbers, drop 1, content `bf98ade1`, measured 2026-12-15 on the **M1 sim with the pre-M1 counter matrix**
(`counters.sig1.json` `sig1-2a90d572`, stale: CONTENT regenerates it after M2 and M3 merge). The full table with every
row, its content hash, date and source: `reports/sig1/gates.md` in the worktree (`sim-cli gates --signatures 1`).

| Gate | Target | Latest | Verdict | Measured |
|---|---|---|---|---|
| G1 per-card rows | ±6 at smoke in the one-age window | 23 changed cards to measure (10 more are baseline cards: the control) | pending (smoke after the regeneration) | - |
| G2 named counter | ≥ 60 in the matrix, else the scenario | 126 of 171 pairs pass (stale matrix; the War Hound not judged) | FAIL (stale) | 2026-12-15 20:07, static |
| G3 two answers | 2 answers ≥ 55, one costing no more | 53 of 61 cards pass (stale matrix) | FAIL (stale) | 2026-12-15 20:07, static |
| G4 distinctness | no fighting pair r ≥ 0.92 | 38 of 393 pairs (stale matrix) | FAIL (stale) | 2026-12-15 20:07, static |
| Signatures per age | one per card, distinct, ≥ 20 | Stone 20, Bronze 21, Medieval 20 | PASS | 2026-12-15 20:07, static |
| G5 exploit proxies | A18.17.14 ceilings | - | pending (smoke after the regeneration) | - |
| Legion duels (item 45) | vs Ranged ≥ 65, Heavies vs it ≥ 65, Hoplite 40-60 | 9 of 9 pass (fresh duels; the testudo is M3, not merged) | PASS (pre-M3) | 2026-12-15 19:47, `duels` |
| G6 formations | +2 to +8; breakers cut ≥ 5 | - | pending (needs M2's bonuses and M3) | - |
| G7 unchanged rows | A18.12 and A2.14 rows | fresh triangle duels: 7 of 9 pass; Spear Hunter vs Woolly Rhino and Phalangite vs War Elephant 86.7% (above A2.14's 85) | FAIL (2 rows) | 2026-12-15 19:47, `duels` |
| G8 item 13 | Heavy beats Infantry ≥ 65; mono Heavy ≤ 35% | Heavy vs Infantry: 9 of 9 rows pass (fresh duels and the matrix); mono Heavy pending | PASS so far | 2026-12-15 19:47 |
| G9 performance | Full War within +15%, ≤ 850 ms | +28.2% (584 against 455 ms, 5 runs; +35.4% in an earlier run); per unit-tick +13.8% (0.84 against 0.73 µs); budget holds (584, Legion 579 ms) | FAIL (the lead is fixing the sim) | 2026-12-15 20:07, `bench` |
| G10 readability | captures and the owner's check | SIG-VIEW's | pending | - |
| Raid report (A18.17.12) | reported | dry run only (tiny): 5-10% of matches | pending | - |

## Evidence

- Probe logs: `S/sig-gates/probe*.mts` (scripts), outputs in this report's notes above.
