# Signature gate runs (DESIGN A18.17.14)

`tools/gates/run.sh` plays every match batch behind a signature drop's gate table (G1, G1's probes, G5 with its
live reads, G6, G7 with its live baselines, G8, the raid report and G9's bench), one report folder per batch, and
rebuilds the table (`npx tsx tools/sim-cli.ts gates`). `tools/gates/lists.ts` gives it the cards, proxies and
formations from the tree, so a card CONTENT changes or a proxy SIG-AI adds is measured without editing the script.
The static gates (G2, G3, G4, one signature per card) need no batch: `gates` reads them from the drop's matrix.

## Run

From a fresh clone: `npm install` (Node 22), then from the repository root:

```sh
tools/gates/run.sh list                       # the batches, in order
tools/gates/run.sh                            # smoke size: every batch, then the gate table
tools/gates/run.sh g1.stone g5.short          # some batches (a batch with a report is skipped; FORCE=1 re-runs)
GATES_SIZE=release tools/gates/run.sh         # release size (see the plan below before starting it)
```

Settings are environment variables (the script's header lists them all): `GATES_SIZE` (smoke or release),
`GATES_DROP` (1), `GATES_OUT`, `GATES_WORKERS`, `GATES_TIMEOUT` (minutes per batch: 40 smoke, 240 release),
`GATES_EXCEPT` (cards, proxies, formations and batch names to leave out), `GATES_ONLY` (only these cards, proxies and
formations), `GATES_TAG` (a suffix for one run's folders, so a later partial run neither skips nor replaces an earlier
one), and on the shared machine `GATES_HEAVY="S/bin/heavy.sh SIGG"` and `GATES_QUIET="S/bin/quiet.sh SIGG"`. On a
machine of its own leave both unset, but start the bench only when nothing else runs: it is a timing.

**Outputs.** `reports/sig<drop>/` at smoke size, `reports/sig<drop>-release/` at release size: one folder per batch
(`<tool>.md` to read, `<tool>.json`), the live baselines in `<dir>-live/`, the logs in `<dir>/logs/`, and the gate
table in `<dir>/gates.md` and `gates.json`. The table reads every report under `<dir>` at any depth, the newest per
check, so batches from several machines can be copied into one folder before `npx tsx tools/sim-cli.ts gates
--signatures 1 --from <dir> --out <dir>`. `reports/` is git-ignored.

## Batches and sizes

| Batch | Gate | Plays | Smoke n | Release n |
|---|---|---|---|---|
| `g1.<age>` (release: `g1.<age>.<card>`) | G1 | each changed card's test plan against the baseline in its one-age window, tier V Balanced, L7, and the same row on the live content (`--live-rows`); a new card (the Legion) has no live row and is held to 0 | 400 matches a row (200 seeds, both sides) and 400 for its live row; 95% CI within ±6 | 2,000 and 2,000; ±3 |
| `g1p.<card>` | G1P | the probes of A18.17.14's G1 note: an unchanged card in a changed baseline card's slot, drop row against live row (today's Shield Bearer through `--variant revert.shield_bearer`) | as G1 | as G1 |
| `g5.<format>` | G5 | the drop's exploit proxies (and their controls) against tier VII | 100 a proxy, Short and Standard | 400 a proxy, Short, Standard and Full |
| `g5.liverules.<format>` | G5 | the cover ball's reference: the same cards on the live rules (`--variant live`) | as G5 | as G5 |
| `live.g5.<format>` | G5 | the Legion screen's reference: the same proxy on the live content | as G5 | as G5 |
| `g6.<age>` (release: `g6.<age>.<formation>`) | G6 | each formation's member cards with it on and off on paired seeds, forced rows in threes, the breaker scenarios | 100 pairs a card, on and off; breakers 5 seeds | 1,000 pairs |
| `g7.mirror.<format>` | G7 | the Balanced mirror and the A2.14 scenarios | 200 a format, Short and Standard | 1,000 a format, Short, Standard and Full |
| `g7.exploits.<format>.a`, `.b` | G7 | the live B12 proxies (`.a`, the tree's `EXPLOIT_PROXIES`); the A18 and power rows (`.b`) | 100 a proxy and format | 400 |
| `g7.lane` | G7, G8 | the per-age lane rows (mono Heavy) | 40 a row and age | 80 |
| `g7.forts.camp` | G7 | each drop age's camp against its wall in the one-age window (a levy copies 35% of the age's Infantry Common) | 400 a window and row | 1,000 |
| `live.g7.*` | G7 | the same batches on the live content: a row that fails there too predates the drop | as above | as above |
| `sigrows` | G8, RAID | the new-player raid report and the Heavy share of winning armies | 4 Short seeds a tier, 2 a War Path level, 60 mirror matches | 20, 10, 400 |
| `duels` | LEG, G8 | the Legion's item 45 duels and each age's triangle (equal gold, no AI) | fixed | fixed |
| `ablation.<proxy>.<format>` | G5 (a diagnosis) | a proxy's drop gain undone one change at a time (smoke only) | 100 an entry | - |
| `bench` | G9 | the worst-case Full War, live and drop and with the Legion, timed per unit-tick | 3 rounds of 3 runs | the same, on a quiet machine |

**Reading G1 against the live row.** The paired drop − live difference has about √2 the spread of one row: the two
games part within seconds, so the shared seed barely correlates them. Its 95% CI is about ±6-7 at 400 matches and
about ±2.9 at 2,000, so the live reading passes a card only when its difference is near 0. The table shows the drop
row, the live row and the difference side by side.

**Run times on 4 cores** (3 workers, the tools' default; measured at smoke size on the shared machine under light
load, scaled for release; a dedicated machine is likely somewhat faster): smoke about 2 hours (G1 with live rows 17
minutes, the probes 4, G5 with its reads 14, G6 31, G7 with its baselines 38, the ablation 8, the bench 15). Release
about 12 hours, below.

## Drop 2 and later

`GATES_DROP=2 tools/gates/run.sh` measures drop 2 against drop 1, not against the live game (`referenceContent`):
G1 plays the cards drop 2 changed (in every age, so the Legendary showpieces of Stone, Bronze and Medieval too), G6
and the camps play drop 2's own ages, and the live baselines play `--signatures 1` while drop 1 is not live (set
`LIVE_DROP=1` once it is). Drop 2 adds the `kinds` batch (G2's family scenarios, each kind on and off) and G5 on
`short.medieval`, since Short War has no drop-2 age. Without a hand list in `G1_PROBES` the probes are the tool's
picks (`npx tsx tools/sim-cli.ts probes --signatures 2`). The cover ball's ablation stays a drop-1 batch.

## The release-size plan for drop 1

DESIGN A18.17.14 gates every drop at smoke size on every run and at full size at the release. At release size:

| Gate | What | Matches | Time on 4 cores |
|---|---|---|---|
| G1 | the 23 changed cards with their live rows (22; the Legion against 0), one batch a card | 90,000 | 80-85 min (about 3.5 a card) |
| G1P | the 5 probes (Pelt Rager, today's Shield Bearer, Squire Pair, Yeoman Archer, Greatsword Knight) with their live rows | 20,000 | 18 min |
| G5 | the 9 proxies and their controls in Short, Standard and Full, the cover ball's live-rules runs and the Legion screen's live runs | 18,000 | about 2 hours |
| G6 | every formation per age (12 batches), on and off at 1,000 pairs, forced rows, breakers | 56,000 | about 5 hours |
| G7 | the mirror in three formats, the B12, A18 and power rows, the lane rows, the camps, each with its live baseline | 2 × 41,000 | about 3 hours |
| G8, RAID | `sigrows` at full size (the lane rows and the duels come with G7 and `duels`) | about 2,300 | 5 min |
| G9 | the bench, as at smoke size, alone on the machine | - | 15-20 min |
| G2-G4, SIG, LEG | static from the matrix, and the duels: no size | - | - |

That is about 12 hours on one machine. Split it across machines by batch name (each writes its own folders; copy
them into one `reports/sig1-release/` and run `gates` there): for example G1, G1P, G5 and `sigrows` (about 4 hours),
G6 by age (about 5 hours), G7 with its baselines (about 3 hours), then the bench.

**What runs now on e00c89b, and what waits for the lead's `legion_screen` call.** The call may give SIG-AI a small
change to the bot's shield-ball read (the Legion's testudo is not a Shield Wall troop to it today). That moves only
rows where a bot faces or fields the Legion, so those wait:

- **Waits:** G1's Legion row, G5's `mono_legion`, `legion_screen` (and its live row) and `legion_push`, G6's
  testudo (Bronze), and the bench (its Legion battle is played by the bots).
- **Runs now:** everything else: G1's 22 other rows and the 5 probes, G5's `raider_rush`, `cover_ball` (and its
  live-rules runs), `formation_ball`, `mono_momentum`, `mono_hardened` and `siege_turtle`, G6's Shield Wall,
  Phalanx, Wedge and Pack, all of G7 with its baselines (the B12 list includes `longrange_ball` and `shield_ball`),
  `sigrows` and the duels (equal-gold fights without an AI).

```sh
# now, on e00c89b
GATES_SIZE=release GATES_EXCEPT=legion,mono_legion,legion_screen,legion_push,testudo,bench tools/gates/run.sh
# after the call (and SIG-AI's change, if any): the Legion's rows in their own folders, then the bench
GATES_SIZE=release GATES_ONLY=legion,mono_legion,legion_screen,legion_push,testudo GATES_TAG=after-call tools/gates/run.sh
GATES_SIZE=release tools/gates/run.sh bench
```

If the change reaches beyond the Legion (for example the bot's read of any held ball), re-run G5 and G7 after it
as well: `FORCE=1` with their batch names, or a new `GATES_TAG`.
