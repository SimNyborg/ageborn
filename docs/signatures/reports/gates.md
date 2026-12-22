# Track SIG-GATES report: the gates of signatures drop 1 (queue items 51 and 52)

Worktree `S/wt-sig-gates`, branch `sig-gates` (from `main-ipy06f` c05a3fd). Brief: `docs/signatures/gates-1.md` and the
"SIG-AI, SIG-GATES and SIG-UI" section of `docs/signatures/jobs-2.md`. Lock tag `SIGG`, scratch `S/sig-gates/`.

## Status (kept current; newest first)

- 2026-12-22 ~14:45 UTC: merged `main-ipy06f` 2ae287d (b303134) and built the lead's two new readings (95881d1,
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

`S/sig-gates/smoke.sh [batch ...]` runs every batch below in order (resumable: a batch with a report is skipped
unless `FORCE=1`), logs to `S/sig-gates/logs/smoke-<batch>.log` and rebuilds the gate table. The match batches are
deterministic and go through `S/bin/heavy.sh SIGG` (the orchestrator's rule of 2026-12-21); only the G9 bench, a
timing, goes through `S/bin/quiet.sh SIGG`. Batches: `duels`, `g1.<age>` (with `--live-rows`), `g5.short`,
`g5.standard`, `g5.liverules.<format>` (the cover ball's reference: `--variant live`), `g6.<age>`,
`g7.mirror.<format>`, `g7.exploits.<format>` (the B12 list read from the tree's `EXPLOIT_PROXIES`), `g7.lane`,
`sigrows`, `g5.ablation.short`, the live baselines `live.g5.<format>` and `live.g7.*` (no `--signatures`, to
`reports/sig1-live/`), `bench`, and the reported `g1w2.<age>` (when named). By hand (shown with `quiet.sh`, as
first written; the batches now use `heavy.sh`):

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

## Gate table

The latest smoke numbers, drop 1, content `bf98ade1`, on **`main-ipy06f` ec1f521 with my commits through 99e1220**
(SIM M1-M4 and the G9 fixes; CONTENT's matrix 2e10a86, before the shove-in-reach rule 1a9a78a, the summon duel and the
renames of 9686669), measured 2026-12-21 10:48-13:29 (the batches through `heavy.sh` since 11:49, the orchestrator's
rule). The full table with every row, its content hash, date, source and note: `reports/sig1/gates.md` in the
worktree (`sim-cli gates --signatures 1`); the live baselines of G7 in `reports/sig1-live/`. Re-run on the next
`main-ipy06f` (the matrix 9686669, the shove in reach, riders counted).

| Gate | Target | Latest | Verdict |
|---|---|---|---|
| G1 per-card rows | ±6 at smoke in the one-age window (the 95% CI inside) | 4 of 23 pass (Beast Caller +0.7, Aulos Piper -1.0, Kennel Master -1.0, Mangonel Cart -0.9). Outside ±6 by the point itself: Hunting Wolves +25.1, Torch Runner +18.5, Thracian Raider +15.6, Brigand +19.1, Ursa Paladin +25.1, Flailman -28.1, Belly Bowman -12.9, War Elephant -7.5. The other 11 sit inside ±6 but the smoke CI (about ±4.5) is too wide to pass them; 10 baseline cards are the control | FAIL |
| G2 named counter | ≥ 60 in the matrix, else the scenario (raiders: the raider scenario only; breakers of Cover and the testudo: G6's cut) | 137 of 171 pass, 1 not judged (the 2e10a86 matrix with today's names; CONTENT's figure with its renames on 9686669: 134 of 169) | FAIL |
| G3 two answers | 2 answers ≥ 55, one costing no more | 54 of 61 | FAIL |
| G4 distinctness | no fighting pair r ≥ 0.92 | 31 of 393 pairs | FAIL |
| Signatures per age | one per card, distinct, ≥ 20 | Stone 20, Bronze 21, Medieval 20 | PASS |
| G5 exploit proxies | A18.17.14 ceilings; `legion_screen` read against the same proxy on the live content (+2 points at most, the lead's reading) | `legion_screen` against its live row: Short 77.0% against 78.0% (-1.0, PASS), Standard 78.0% against 74.0% (+4.0, FAIL; 100 matches each, CIs ±9). **`cover_ball` 82.0% (Short) and 77.0% (Standard)** against ≤ 45%, a live finding by the ablation (83% on live rules with the same cards) (their control `flag_ball` wins 34.0% and 8.0% on drop content); `siege_turtle` 0% (turtle band 35-45%); the cover ball's Bell share 4% (≤ 0% + 2). Pass: `raider_rush` 1.0/0.0%, `formation_ball` 12.0/4.0%, `mono_momentum` 0/0%, `mono_hardened` 0/0%, `mono_legion` 3.0/7.0%, `legion_push` 0/0%. **Not Cover and not the Legion** (diagnoses below): with Cover off the cover ball still wins 82.0%, with the testudo off the Legion screen 77.0%, and on the live content the Legion screen (no Legion there) wins 78.0% | FAIL |
| Legion duels (item 45) | vs Ranged ≥ 65, Heavies vs it ≥ 65, Hoplite 40-60 | 9 of 9; Hoplite vs Legion 41.5% | PASS |
| G6 formations, member rows | +2 to +8 per card; a forced row in threes where on and off score the same in every seed | 6 of 14: Hide Shield +6.5, Spear Hunter +2.0, Hunting Wolves +7.2, Shield Bearer +6.3, Phalangite +5.3, Pikeman +4.5. Fail: Footman -1.5, War Chariot +0.3, the Legion's testudo +1.0, Kennel Master -2.0, Destrier Knight -0.5; forced rows: Tuskback -0.8, Beast Caller -0.5, **Sabertooth 0.0 even in threes** (it leaps, so it never stands linked: its Pack never forms). Smoke CIs ±2-9 points | FAIL |
| G6 formations, breakers | the value to ≤ 0, or a cut ≥ 5 | 16 of 25 pass. Fail: the Rockfall Shaman leaves the Stone wall +1.0; the leaper and the shove do not cut the Phalanx (+5.2, +3.2 against a +2.2 neutral), braced troops do not cut the Wedge (+2.9 Stone, +2.8 Bronze, +2.7 Medieval), the Cave Bear's daze leaves the Pack +1.5, the Bronze Phalanx is worth 0 against a chariot, the testudo's breakers cut 3.4-3.5 of a +3.4 value (the slow, -0.1, and the siege bolts and melee, 0.0, pass) | FAIL |
| G7 unchanged rows | A18.12, A2.14 and A2.9.12 rows on drop content | 173 pass, 3 fail, 94 reported. Fail only on drop content: `no_power` 42.0% in Short (20-40%; live 29.0%) and the two A2.14 duels Spear Hunter vs Woolly Rhino and Phalangite vs War Elephant 86.7% (65-85). Failing on the live content too (reported, not the drop's): the five turtles at 0% (35-45%), the base time to kill (62-111 s against 40-60 s, the same on live), the power share of value killed and the bait rows, `no_research` and `few_then_evolve` | FAIL (3 rows) |
| G8 item 13 | mono Heavy ≤ 35%; Heavy beats Infantry ≥ 65 | mono Heavy 0% (Short) and 0-5% per age (8 one-age lane rows); Heavy vs Infantry 9 of 9; Heavy share of winning armies 30.8% (Short) and 29.0% (Standard), 28.5-31.2% before | PASS |
| G9 performance | per unit-tick within +15%, ≤ 850 ms | the lead's run on 499a680 with this bench: +7.1% per unit-tick (raw +20.8%), budget holds; my re-run on the next tree, through `quiet.sh` | pending (my re-run) |
| G10 readability | captures and the owner's check | SIG-VIEW's | pending |
| Raid report (A18.17.12) | reported | Short Wars with raids > 30% of the loser's base damage: 8.3% (tier II), 9.7% (III), 9.7% (IV); War Path Normal: Stone 5.0%, Bronze 15.0% | reported |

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
