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
GATES_SIZE=tiny tools/gates/run.sh            # a plumbing check: every batch with a few matches a row (no gate reads)
GATES_SIZE=release tools/gates/run.sh         # release size (see the plan below before starting it)
```

Settings are environment variables (the script's header lists them all): `GATES_SIZE` (smoke, release or tiny),
`GATES_DROP` (1), `GATES_OUT`, `GATES_WORKERS`, `GATES_TIMEOUT` (minutes per batch: 40 smoke, 240 release),
`GATES_EXCEPT` (cards, proxies, formations and batch names to leave out), `GATES_ONLY` (only these cards, proxies and
formations), `GATES_TAG` (a suffix for one run's folders, so a later partial run neither skips nor replaces an earlier
one), and on the shared machine `GATES_HEAVY="S/bin/heavy.sh GATES"` and `GATES_QUIET="S/bin/quiet.sh GATES"`. On a
machine of its own leave both unset, but start the bench only when nothing else runs: it is a timing.

**Tiny** (`GATES_SIZE=tiny`, into `reports/sig<drop>-tiny/`) plays every batch with 8 matches a G1 row, 4 a proxy,
4 pairs a G6 row, 4 a camp row, one seed a scenario and one bench run: a check that every batch starts, plays and
writes its report on the tree, before a long run. Its gate table means nothing (too few samples).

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

DESIGN A18.17.14 gates every drop at smoke size on every run and at full size at the release; PLAN 10.2 lists what
the release-size table must hold before the switch-on. Matches per batch, counted with the tools' own job builders
on b1349a3 (`--mode full`):

| Gate | What | Matches | Minutes, 4 cores, 3 workers, light load |
|---|---|---|---|
| G1 | the 23 changed cards, each with its live row (the Legion against 0), one batch a card | 90,000 (w1) | about 86 |
| G1P | the 5 probes with their live rows (today's Shield Bearer through `--variant revert.shield_bearer`) | 20,000 (w1) | about 19 |
| G5 | the 9 proxies and their 2 controls in Short, Standard and Full (4,400 a format), the cover ball on the live rules (800 a format), the Legion screen on the live content (800 a format) | 18,000 | about 97 |
| G6 | 12 batches (an age and a formation each), on and off at 1,000 pairs a member card (56,000), forced rows (about 8,000 more where the bots never link), breakers | about 64,000 (w1) | about 66 |
| G7 | the mirror in three formats (1,000 each), the B12 rows (25 proxies and a control, 400 each, Short and Standard), the A18 and power rows, the lane rows, the camps (1,000 a window and row) | 41,080 | about 94 |
| G7's live baselines | the same on the live content | 41,080 | about 79 |
| G8, RAID | `sigrows` at full size | 2,280 | about 5 |
| G9 | the bench (3 rounds of 3 runs), alone on its machine | - | 15-20 |
| G2-G4, SIG, LEG | static from the drop's matrix (after CONTENT's renames), and the duels | - | under 1 |

That is about 276,000 matches and 465 minutes of one dedicated 4-core machine at 3 workers (about 6 hours at
`GATES_WORKERS=4`). The
minutes come from the measured smoke rates on the shared machine under light load (e00c89b and ec1f521: about 1,050
one-age matches a minute, 200-230 G5 matches, 380-600 B12 matches, 230-340 mirror matches, Full War estimated at 1.45
times Standard); F1's grace and AI changes may move them a little. This first plan (12 hours) took its G6 minutes from
a loaded run; G6 is about an hour.

**Five machines.** Each machine clones the tree, runs `npm install`, checks its shard with `GATES_SIZE=tiny` and the
same batch names, then runs the shard at `GATES_SIZE=release GATES_WORKERS=4`. Copy every machine's
`reports/sig1-release/` and `reports/sig1-release-live/` into one machine's folders and run `npx tsx tools/sim-cli.ts
gates --signatures 1 --from reports/sig1-release --out reports/sig1-release` there.

| Shard | Batches | Matches | Minutes at 3 workers (4 workers) |
|---|---|---|---|
| 1 | `duels` and every `g1.<age>.<card>` | 90,000 | about 86 (65) |
| 2 | every `g1p.<card>`, every `g6.<age>.<formation>`, `sigrows` | about 86,000 | about 90 (68) |
| 3 | every `g5.<format>`, `g5.liverules.<format>` and `live.g5.<format>` | 18,000 | about 97 (73) |
| 4 | every `g7.*` (mirror, exploits `.a` and `.b`, lane, camps) | 41,080 | about 94 (71) |
| 5 | every `live.g7.*`, then `bench` alone | 41,080 | about 97 with the bench (75) |

```sh
shard() { GATES_SIZE=release tools/gates/run.sh list | grep -E "$1"; }
S1="$(shard '^(duels|g1\.)')"; S2="$(shard '^(g1p\.|g6\.|sigrows$)')"; S3="$(shard '^(g5\.|live\.g5\.)')"
S4="$(shard '^g7\.')"; S5="$(shard '^live\.g7\.') bench"
GATES_SIZE=tiny tools/gates/run.sh $S1                       # the shard's plumbing, a few minutes
GATES_SIZE=release GATES_WORKERS=4 tools/gates/run.sh $S1    # the shard
```

With setup (clone, `npm install`, the tiny check) and the merge, five machines take about 2 hours of wall time.

**On the shared 4-core machine** (3 workers, through `heavy.sh` and `quiet.sh`): the same 465 minutes at light load,
but the machine is rarely light. The e00c89b smoke run took 3 hours 41 minutes for about 2 hours of light-load work,
and `heavy.sh` pauses whenever another track holds the quiet or e2e lock (30-40 minutes at a time for a capture or
a review). Expect 14-20 hours of wall time, and the bench needs an idle window with no Blender render (a night).

**Not in the kit yet** (PLAN 10.2): the War Path's Bronze and Medieval levels 1-3, live against drop (review 9b):
`sigrows` plays the War Path's Stone and Bronze levels for the raid report but reads no win rate per level.

**The order** (PLAN 10.2, F1c): the release-size run starts after the lead's F1-TUNE 2 (the Hoplite's stagger, the
matrix regenerated once) and CONTENT's renames are merged, so G1 and the probes read the final numbers, G2 the final
names, and G5 and G7 the held balls after their levers. The Legion is held back at the switch-on and `legion_screen`
does not block it (PLAN 10.1, decisions 1 and 2); their rows run with the rest and are read, not gated.
