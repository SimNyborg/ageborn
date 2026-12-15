# Track SIG-GATES report: the gates of signatures drop 1 (queue items 51 and 52)

Worktree `S/wt-sig-gates`, branch `sig-gates` (from `main-ipy06f` c05a3fd). Brief: `docs/signatures/gates-1.md` and the
"SIG-AI, SIG-GATES and SIG-UI" section of `docs/signatures/jobs-2.md`. Lock tag `SIGG`, scratch `S/sig-gates/`.

## Status (kept current; newest first)

- 2026-12-15 ~10:00 UTC: tasks 2-4 and the gate report's first cut written (WIP backup commit): the nine G5 proxies,
  the G2 scenarios, the static gates G2/G3/G4 and the signatures-per-age check, `sim-cli gates`. Typecheck and lint
  green on my paths; the static, integrity and scenario tests green; the proxy play-tests wait for the quiet lock
  (REVIEW's batch until ~10:28). Smoke gates wait for CONTENT's matrix regeneration after SIM M2.
- 2026-12-15 09:29 UTC: **task 1 done** (c1b493b, merged as a16d896): `--signatures <n>` in the tools.

## Tasks

| # | Task | State | Commit |
|---|---|---|---|
| 1 | `--signatures <n>` on `sim-cli` (balance, exploits, strength, forts, lbs, match); workers inherit `AGEBORN_SIGNATURES`; reports name the drop and content hash | done | c1b493b |
| 2 | The G5 proxies in `tools/proxies.ts` (roles from content fields) and their gates in `tools/exploits.ts` | written, tests pending | WIP |
| 3 | The G2 scenarios (`tools/signatures/scenarios.ts`) | written, tests green | WIP |
| 4 | The static gates G2, G3, G4 (`tools/signatures/static.ts`) and the signatures-per-age check (`tests/integrity/signatures.test.ts`) | written, tests green | WIP |
| 5 | The match gates: G1 batches, G6 (formations on/off, breakers, the Legion's `formation.off`), G7, G8, G9 bench, the new-player raid report | next | |
| 6 | The gate report (`tools/signatures/report.ts`, `sim-cli gates`) | first cut | WIP |

## How to run the gates (smoke size, one age window per batch, through `S/bin/quiet.sh SIGG`)

All commands from the worktree root; reports go to `reports/sig1/<batch>/` (`--out`), the gate table to
`reports/sig1/gates.md`.

```sh
# G1: the changed cards of one age in their one-age window (repeat for bronze, medieval)
S/bin/quiet.sh SIGG 40 "G1 stone" npx tsx tools/sim-cli.ts balance --signatures 1 --card-format w1.stone \
  --cards <the changed Stone cards, from reports/sig1/gates.md> --no-mirror --no-scenarios --out reports/sig1/g1.w1.stone --no-gate
# G5 and G7/G8's exploit rows: one format per batch
S/bin/quiet.sh SIGG 40 "G5 short" npx tsx tools/sim-cli.ts exploits --signatures 1 --formats short --no-lane --out reports/sig1/exploits.short --no-gate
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

## The static gates, as built

- **G4 method check:** on the live matrix, supports included, my profile correlation (row and column, the pair left
  out, Pearson) finds exactly the 46 pairs at ≥ 0.95 that `item51-signatures.md` reports (and 69 at ≥ 0.92).
- **War Hound:** hidden, no matrix row: its G2 rows are reported, not judged (CONTENT's question 2); the
  signatures-per-age check counts collectable cards only (Bronze 21 with the Legion, Medieval 20).

## Gate table

Not measured yet: the drop-1 matrix in `main-ipy06f` predates SIM M1 (CONTENT's note) and is regenerated after M2.
The table goes here after the first smoke run.

## Evidence

- Probe logs: `S/sig-gates/probe*.mts` (scripts), outputs in this report's notes above.
