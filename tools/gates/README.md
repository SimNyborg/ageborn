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
| `g7.exploits.<format>.a`, `.b` | G7 | the live B12 proxies (`.a`, the tree's `EXPLOIT_PROXIES`, and the drop's extra held balls `DROP_G7_PROXIES`: drop 1's `line_ball` with its control); the A18 and power rows (`.b`) | 100 a proxy and format | 400 |
| `g7.lane` | G7, G8 | the per-age lane rows (mono Heavy) | 40 a row and age | 80 |
| `g7.forts.camp` | G7 | each drop age's camp against its wall in the one-age window (a levy copies 35% of the age's Infantry Common) | 400 a window and row | 1,000 |
| `live.g7.*` | G7 | the same batches on the live content: a row that fails there too predates the drop | as above | as above |
| `sigrows` | G8, RAID, WP | the new-player raid report, the Heavy share of winning armies, and the new player's win rate on the War Path's Bronze and Medieval levels 1-3 on the drop and on live (paired seeds, review 9b) | 4 Short seeds a tier, 2 a War Path level, 60 mirror matches, 50 seeds a win-rate level and content | 20, 10, 400, 200 |
| `duels` | LEG, G8 | the Legion's item 45 duels and each age's triangle (equal gold, no AI) | fixed | fixed |
| `ablation.<proxy>.<format>` | G5 (a diagnosis) | a proxy's drop gain undone one change at a time (smoke only) | 100 an entry | - |
| `bench` | G9 | the worst-case Full War, live and drop and with the Legion, timed per unit-tick | 3 rounds of 3 runs | the same, on a quiet machine |

**The held balls in G7** (PLAN 10.1, decision 4): `flag_ball`, `shield_ball`, `longrange_ball` and, for drop 1, the
held line ball (`line_ball`, drop 2's G5 proxy; before drop 2 it fields the baseline held at 800 with the Ranged slot
weighted up) pass under their ceiling (45%) and within +5 points of their live row; the gate table reads them so
(`HELD_BALLS`). Release run 1's commit predates `line_ball` in the B12 list; it was measured on its own at release
size on 459fd75 (`docs/signatures/reports/gates.md`, 2026-12-24).

**Reading G1 against the live row.** The paired drop − live difference has about √2 the spread of one row: the two
games part within seconds, so the shared seed barely correlates them. Its 95% CI is about ±6-7 at 400 matches and
about ±2.9 at 2,000, so the live reading passes a card only when its difference is near 0. The table shows the drop
row, the live row and the difference side by side.

**Run times on 4 cores** (3 workers, the tools' default; measured at smoke size on the shared machine under light
load, scaled for release; a dedicated machine is likely somewhat faster): smoke about 2 hours (G1 with live rows 17
minutes, the probes 4, G5 with its reads 14, G6 31, G7 with its baselines 38, the ablation 8, the bench 15). Release
about 7 hours on one dedicated machine, below.

## Drop 2 and later

`GATES_DROP=2 tools/gates/run.sh` measures drop 2 against drop 1, not against the live game (`referenceContent`):
G1 plays the cards drop 2 changed (in every age, so the Legendary showpieces of Stone, Bronze and Medieval too), G6
and the camps play drop 2's own ages, and the live baselines play `--signatures 1` while drop 1 is not live (set
`LIVE_DROP=1` once it is). Drop 2 adds the `kinds` batch (G2's family scenarios, each kind on and off) and G5 on
`short.medieval`, since Short War has no drop-2 age. Without a hand list in `G1_PROBES` the probes are the tool's
picks (`npx tsx tools/sim-cli.ts probes --signatures 2`). The cover ball's ablation stays a drop-1 batch.

## The release-size plan for drop 1

DESIGN A18.17.14 gates every drop at smoke size on every run and at full size at the release; PLAN 10.2 lists what
the release-size table must hold before the switch-on. The Legion is held back at the switch-on (PLAN 10.1,
decisions 1 and 2), so its rows stay out of the release run and are read in its own job:
`GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push` (G1's Legion row, G6's testudo, G5's three
Legion proxies and the Legion screen's live row). With it, `GATES_SIZE=release tools/gates/run.sh list` names 65
batches. Matches per batch, counted with the tools' own job builders (`--mode full`):

| Gate | What | Matches |
|---|---|---|
| G1 | 22 changed cards, each with its live row, one batch a card | 88,000 (one-age) |
| G1P | the 5 probes with their live rows (today's Shield Bearer through `--variant revert.shield_bearer`) | 20,000 (one-age) |
| G5 | 6 proxies and the cover ball's control in Short, Standard and Full (2,800 a format); the cover ball on the live rules (800 a format) | 10,800 |
| G6 | 11 batches (an age and a formation each) at 1,000 pairs a member card, forced rows where the bots never link (about 8,000), breakers | about 60,000 (one-age) |
| G7 | the mirror in three formats (1,000 each), the B12 rows (25 proxies and a control, 400 each, Short and Standard), the A18 and power rows, the lane rows, the camps (1,000 a window and row); and the same again on the live content | 2 × 41,080 |
| G8, RAID, WP | `sigrows` at full size: the raid report (2,280), the War Path's Bronze and Medieval levels 1-3 drop against live (6 levels × 400 × 2: 4,800) | 7,080 |
| G9 | the bench (3 rounds of 3 runs), alone on its machine | - |
| G2-G4, SIG, LEG | static from the drop's matrix (after CONTENT's renames), and the duels | - |

About 268,000 matches. Rates measured on the shared machine (3 workers): about 800 one-age matches a minute in
Stone and Bronze and 450 in Medieval under light load (the lead's release-size probe: 4,000 Medieval matches in 10
minutes at load 5, 23-28 minutes at load 15-27), 200-300 Short and Standard proxy matches, 380-900 B12 matches,
230-560 mirror matches; Full War estimated at 1.45 times Standard. A dedicated 4-core machine at `GATES_WORKERS=4`
plays about 1.3 times that. So: **one dedicated machine about 7 hours (9 at 3 workers); five machines about 2 hours
of wall time; this shared machine 14-20 hours** (it runs 1 to 4.5 times slower than a dedicated one with the load,
`heavy.sh` waits out every other track's quiet window, and the bench needs a night with no Blender render).

### Release run 1: five machines

Each machine checks out the measured commit, sets the environment, takes its shard's batches from the list, checks
them at tiny size, runs them at release size and pushes its two folders. The five regular expressions cover every
batch of the list exactly once; shard 5 adds the bench and runs it last, alone.

| Shard | `grep -E` on `run.sh list` | Batches | Minutes at 4 workers |
|---|---|---|---|
| 1 | `^(g1\.(stone\|bronze)\.\|g7\.exploits\.short\.a$)` | G1 Stone and Bronze (16), G7's B12 Short | about 85 |
| 2 | `^(duels$\|g1\.medieval\.\|g1p\.)` | the duels, G1 Medieval (6), the probes (5) | about 70 |
| 3 | `^(g6\.\|sigrows$)` | G6 (11), `sigrows` (its War Path rows about 15 minutes) | about 90 |
| 4 | `^(g5\.\|g7\.mirror\.\|g7\.exploits\.[a-z]+\.b$\|g7\.lane$\|g7\.forts\.)` | G5 and its live rules (6), G7's mirrors, A18 and power rows, lane, camps (7) | about 80 |
| 5 | `^(g7\.exploits\.standard\.a$\|live\.)`, then `bench` | G7's B12 Standard, G7's live baselines (9), the bench | about 80, the bench 15-20 more |

(The `\|` in the table is markdown's escaped pipe; the expressions themselves use a plain `|`.)

```sh
# on shard machine N, from the repository root, at the measured commit
export GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push
RX='<shard N regular expression>'
B="$(GATES_SIZE=release tools/gates/run.sh list | grep -E "$RX")"      # shard 5: B="$B bench"
GATES_SIZE=tiny tools/gates/run.sh $B                                   # a plumbing check, into reports/sig1-tiny
GATES_SIZE=release GATES_WORKERS=4 tools/gates/run.sh $B
mkdir -p reports/sig1-release reports/sig1-release-live                 # git add fails on a missing folder
git add -f reports/sig1-release reports/sig1-release-live
```

The environment applies to the list, the tiny check and the run alike. The tiny check took 15-130 seconds a batch on
the shared machine at load 25-30 (every batch of the kit, 36 of them and the bench, on b1349a3 with f1-gates), so a
shard's check is a few minutes on a machine of its own. Nothing else is needed on a machine of its
own: no `GATES_HEAVY` or `GATES_QUIET`, no `GATES_TAG`, the default timeout (240 minutes a batch; the longest batch
is about 25 minutes) and the default folders.

**The merge** (on a checkout of the measured commit: the static gates read its content and matrix):

```sh
M=reports/rel1
rm -rf "$M" && mkdir -p "$M"
git fetch origin gates-rel-1 gates-rel-2 gates-rel-3 gates-rel-4 gates-rel-5
for n in 1 2 3 4 5; do git archive "origin/gates-rel-$n" reports | tar -x -C "$M"; done
# every batch has its report (prints nothing when complete)
GATES_SIZE=release GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push tools/gates/run.sh list |
  while read -r b; do
    case "$b" in live.*) d="$M/reports/sig1-release-live/${b#live.}" ;; *) d="$M/reports/sig1-release/$b" ;; esac
    ls "$d"/*.json > /dev/null 2>&1 || echo "missing $b"
  done
npx tsx tools/sim-cli.ts gates --signatures 1 --from "$M/reports/sig1-release" --out "$M/reports/sig1-release" --no-gate
```

The table is `reports/rel1/reports/sig1-release/gates.md` (each shard's own partial table is overwritten by the
merge; `gates` reads the batch reports, never another table). The Legion's rows run later in its own job, at the
same size: `GATES_ONLY=legion,testudo,mono_legion,legion_screen,legion_push GATES_TAG=legion`.

### Release run 2: three machines

Run 2 measures drop 1 again after F1d (2026-12-24): four G1 cards retuned (Hunting Wolves back to today's numbers,
the Flailman, the Brigand, the Kennel Master), the mirrors' seeds paired (each seed played twice, the second time with
the bots' random streams swapped: 2,000 matches a format), the bot's answer to held line balls and Mama Moss's walls
from tier III. It plays only the batches the lead listed, in three shards, and every other batch keeps run 1's report
in the merge. The go file is `tools/gates/release-run-2.json`, committed on top of the measured commit as in run 1.

| Shard | `grep -E` on `run.sh list` | Batches | Minutes at 4 workers |
|---|---|---|---|
| 1 | `^g7\.exploits\.(short\|standard)\.[ab]$`, then `line_ball`'s live rows | G7's B12, A18 and power rows (4, `line_ball` among the B12 proxies), `line_ball` on the live content (2) | about 47 |
| 2 | `^(g5\.\|g7\.mirror\.\|live\.g7\.mirror\.)` | G5 and its live rules (6), the paired mirrors and their live baselines (6) | about 52 |
| 3 | `^(g1\.stone\.hunting_wolves\|g1\.medieval\.(flailman\|brigand\|kennel_master)\|sigrows\|g6\.stone\.pack\|g6\.medieval\.(pack\|shieldWall)\|duels)$` | G1's four retuned cards, `sigrows` (G8, RAID, WP); reported only: G6's two packs and the Medieval shield wall, the duels | about 50 (22 without the four reported-only batches) |

The shard commands are run 1's, with the shard's expression. The three expressions cover the 25 batches exactly once.
Shard 1 then plays `line_ball`'s live rows, which run 1's live batches predate (`DROP_G7_PROXIES`, 6ddad3c), into
`reports/sig1-release-live/g7.exploits.<format>.a.lineball`, before its `git add`:

```sh
GATES_ONLY=line_ball GATES_TAG=lineball GATES_SIZE=tiny tools/gates/run.sh live.g7.exploits.short.a live.g7.exploits.standard.a
GATES_ONLY=line_ball GATES_TAG=lineball GATES_SIZE=release GATES_WORKERS=4 tools/gates/run.sh live.g7.exploits.short.a live.g7.exploits.standard.a
```

The other live rows stand: the live game plays as it did. On 8c9145f the tiny live B12 batches matched the 2026-12-23
tiny run field for field (52 of 52 proxy rows: win rate, Final Bell, match length, age times, power shares), so
`line_ball`'s live rows come out as on 459fd75 (17.8% in Short, 8.8% in Standard, 400 a row), and a different number
there means the live game moved.

**The merge** (on a checkout of run 2's measured commit: the static gates read its content and its matrix,
sig1-f8f8393c). Run 2's batches replace run 1's folders of the same name; every other folder is run 1's:

```sh
M=reports/rel2
rm -rf "$M" && mkdir -p "$M/run2"
git fetch origin gates-rel-1 gates-rel-2 gates-rel-3 gates-rel-4 gates-rel-5 gates-rel2-1 gates-rel2-2 gates-rel2-3
for n in 1 2 3 4 5; do git archive "origin/gates-rel-$n" reports | tar -x -C "$M"; done
for n in 1 2 3; do git archive "origin/gates-rel2-$n" reports | tar -x -C "$M/run2"; done
export GATES_SIZE=release GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push
RX='^g7\.exploits\.(short|standard)\.[ab]$|^(g5\.|g7\.mirror\.|live\.g7\.mirror\.)|^(g1\.stone\.hunting_wolves|g1\.medieval\.(flailman|brigand|kennel_master)|sigrows|g6\.stone\.pack|g6\.medieval\.(pack|shieldWall)|duels)$'
# run 2 is complete (prints nothing when it is; a reported-only batch left out of run 2 shows here and keeps run 1's)
{ tools/gates/run.sh list | grep -E "$RX"; echo live.g7.exploits.short.a.lineball; echo live.g7.exploits.standard.a.lineball; } |
  while read -r b; do
    case "$b" in live.*) d="$M/run2/reports/sig1-release-live/${b#live.}" ;; *) d="$M/run2/reports/sig1-release/$b" ;; esac
    ls "$d"/*.json > /dev/null 2>&1 || echo "run 2 missing $b"
  done
# run 2's batches replace run 1's folders of the same name; its logs join run 1's
for s in sig1-release sig1-release-live; do
  for d in "$M/run2/reports/$s"/*/; do
    b="$(basename "$d")"
    if [ "$b" = logs ]; then cp "$d"* "$M/reports/$s/logs/"; else rm -rf "${M:?}/reports/$s/$b" && cp -r "$d" "$M/reports/$s/$b"; fi
  done
done
rm -rf "$M/run2"
# every batch has its report (run 1's check; prints nothing when complete)
tools/gates/run.sh list | while read -r b; do
  case "$b" in live.*) d="$M/reports/sig1-release-live/${b#live.}" ;; *) d="$M/reports/sig1-release/$b" ;; esac
  ls "$d"/*.json > /dev/null 2>&1 || echo "missing $b"
done
npx tsx tools/sim-cli.ts gates --signatures 1 --from "$M/reports/sig1-release" --out "$M/reports/sig1-release" --no-gate
```

The table is `reports/rel2/reports/sig1-release/gates.md`. Each row names its report, so a kept row shows run 1's
folder and date. The static gates (G2-G4) read run 2's matrix, and G9 keeps run 1's bench (run 2 plays no bench).

Kept drop rows are run 1's measurements on 8b1e041, not this tree's: F1d changed the matrix the bot reads and the bot
itself, so the same seeds play differently here. An A/B of both commits on the same seeds (2026-12-24, 200 matches a G1
row, no live rows): Sabertooth 0.0 → +1.0 points, Scorpion +1.2 → +3.2, Ursa Paladin +25.7 → +29.5, the Squire Pair's
probe −15.3 → −15.7; the Bronze phalanx −1.5 → 0.0 (50 pairs); the lane's checks hold but its detail moves, and the
camps move (40 a row). The live rows do not move. Run 1's kept G1 rows closest to the bound (Boulder Hurler +2.4 and
+2.5 against live, Torch Runner +2.1, Bolas Thrower +2.0 against live) can cross it on this tree. Every drop batch on
this tree is 58 batches (the list without the six unchanged live baselines and the bench), about 250 minutes: five
machines about 50 minutes each.

### On this shared machine

`tools/gates/release-here.sh` runs the same 65 batches here: niced, 3 workers, every match batch through
`heavy.sh GATES` (which waits out other tracks' quiet windows) and the bench through `quiet.sh GATES`, detached, in
the shards' order. A batch that a container restart cuts off has no report and is played again; the finished ones are
skipped, so starting the script again resumes the run.
