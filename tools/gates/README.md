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
| `g1p.<card>` | G1P | the probes of A18.17.14's G1 note: an unchanged card in a changed baseline card's slot, drop row against live row (today's Shield Bearer through `--variant revert.shield_bearer`); a self probe (drop 2's Carbineer, `card:age:self` in `lists.ts probes`) plays today's card in its own slot against the drop's baseline (`balance --today-self`, no live row) and is judged against 0 | as G1 | as G1 |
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
`short.medieval`, since Short War has no drop-2 age, and its live-rules batch. Without a hand list in `G1_PROBES` the probes are the tool's
picks (`npx tsx tools/sim-cli.ts probes --signatures 2`). The cover ball's ablation stays a drop-1 batch.

### Drop 2 release run 1: five machines

Drop 2's first release-size table, measured against drop 1 on `main-ipy06f` 8e45d24. The go file is
`tools/gates/release-run-d2-1.json`, committed on top of the measured commit as in drop 1's runs. The run gives T2 a
head start. The matrix is still drop 1's file until X2 (PLAN-2 section 4), so G2-G4 read drop 1's numbers. The Legion
stays held back as in drop 1's runs: on drop 2 that only takes `mono_legion`, `legion_screen` and `legion_push` out of
G5 and the three `live.g5` batches out of the list, which then holds 56 batches.

Eight of drop 2's nine reference batches are drop 1 release run 2's own drop batches. Drop 2's `live.g7.mirror.*`,
`live.g7.exploits.*` and `live.g7.lane` play drop 1's content with the same commands and seeds as drop 1's
`g7.mirror.*`, `g7.exploits.*` and `g7.lane`: the mirrors' anchor is the Bonker in both, and drop 1's B12 "a" batches
also play `line_ball`, which drop 2's table does not read. Nothing that plays a match changed between 8c9145f and
8e45d24 (`src/sim`, `src/ai`, `src/content`, `src/core`, `src/contracts`, `src/meta` and the gate tools). The tiny
check matched the eight with drop 1's own tiny run field for field (the three mirrors' 297 checks and their data; the 55 proxy rows of the B12, A18, power and lane batches
and their 150 checks). So the machines skip them, and the merge
copies them from `gates-rel2-1` to `-5`. `live.g7.forts.camp` plays drop 2's ages and runs again. The five machines run
47 batches and the bench:

| Shard | `grep -E` on `run.sh list` | Batches | Minutes at 4 workers |
|---|---|---|---|
| 1 | `^(g7\.exploits\.\|sigrows$)` | G7's B12, A18 and power rows (4), `sigrows` | about 53 |
| 2 | `^(g1\.(stone\|bronze\|medieval\|gunpowder)\.\|g1p\.blunderbuss$\|g6\.gunpowder\.\|kinds$)` | G1's three showpieces and Gunpowder (7), the Gunpowder probe, G6 Gunpowder (3), the `kinds` scenarios | about 51 |
| 3 | `^(g1\.industrial\.\|g1p\.(coal_miners\|bomb_bowler)$\|g6\.industrial\.)` | G1 Industrial (6), the Industrial probes (2), G6 Industrial (5) | about 56 |
| 4 | `^(g5\.(short\|standard\|short\.medieval)$\|g5\.liverules\.\|g7\.lane$\|duels$)`, then `g5.liverules.short.medieval` | G5 in Short, Standard and `short.medieval`, its live rules (3, and `short.medieval`'s as the append), the lane rows, the duels | about 52 |
| 5 | `^(g5\.full$\|g7\.mirror\.\|g7\.forts\.\|live\.g7\.forts\.)`, then `bench` | G5 in Full, the paired mirrors (3), the camps and their reference, the bench last and alone | about 55 |

Shard 4 adds `g5.liverules.short.medieval` to its batches, as shard 5 adds the bench. On 8e45d24 the list names the
live-rules batches for Short, Standard and Full only, so without it the cover ball's `short.medieval` row reads PENDING
(the tiny table showed it). `run.sh` names it since, with drop 2's other G5 formats.

The minutes are drop 1 release run 2's cloud times for the same tools and formats, scaled by the row counts (drop 2's
G5 plays 10 rows a format, drop 1's 7). In the tiny check a Gunpowder or Industrial one-age match cost no more than a Stone,
Bronze or Medieval one. The five expressions cover the 47 exactly once, checked against `run.sh list` with the environment below.

```sh
# on shard machine N, from the repository root, at the measured commit
export GATES_DROP=2 GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push
RX='<shard N regular expression>'
B="$(GATES_SIZE=release tools/gates/run.sh list | grep -E "$RX")"
# shard 4: B="$B g5.liverules.short.medieval"; shard 5: B="$B bench"
GATES_SIZE=tiny tools/gates/run.sh $B                                   # a plumbing check, into reports/sig2-tiny
GATES_SIZE=release GATES_WORKERS=4 tools/gates/run.sh $B
mkdir -p reports/sig2-release reports/sig2-release-live                 # git add fails on a missing folder
git add -f reports/sig2-release reports/sig2-release-live
```

**The merge** (on a checkout of the measured commit):

```sh
M=reports/d2rel1
REUSE='^live\.g7\.(mirror\.(short|standard|full)|exploits\.(short|standard)\.[ab]|lane)$'   # from drop 1's run 2
rm -rf "$M" && mkdir -p "$M/d1"
git fetch origin gates-d2-1 gates-d2-2 gates-d2-3 gates-d2-4 gates-d2-5 \
  gates-rel2-1 gates-rel2-2 gates-rel2-3 gates-rel2-4 gates-rel2-5
for n in 1 2 3 4 5; do git archive "origin/gates-d2-$n" reports | tar -x -C "$M"; done
for n in 1 2 3 4 5; do git archive "origin/gates-rel2-$n" reports | tar -x -C "$M/d1"; done
export GATES_DROP=2 GATES_SIZE=release GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push
folder() { case "$2" in live.*) echo "$1/reports/sig2-release-live/${2#live.}" ;; *) echo "$1/reports/sig2-release/$2" ;; esac; }
# the five machines played every other batch (prints nothing when complete)
{ tools/gates/run.sh list | grep -Ev "$REUSE"; echo g5.liverules.short.medieval; } |
  while read -r b; do ls "$(folder "$M" "$b")"/*.json > /dev/null 2>&1 || echo "run missing $b"; done
# drop 1 run 2's drop batches become drop 2's eight reference batches (drop 1's content)
tools/gates/run.sh list | grep -E "$REUSE" | while read -r b; do
  d="$(folder "$M" "$b")"; rm -rf "$d" && mkdir -p "$(dirname "$d")" && cp -r "$M/d1/reports/sig1-release/${b#live.}" "$d"
done
rm -rf "$M/d1"
# G9: the bench measured on 8783233 (f1-gates' reports/d2-bench/bench), replacing shard 5's (see below)
rm -rf "$M/reports/sig2-release/bench" && cp -r reports/d2-bench/bench "$M/reports/sig2-release/bench"
# every batch has its report (prints nothing when complete)
tools/gates/run.sh list | while read -r b; do ls "$(folder "$M" "$b")"/*.json > /dev/null 2>&1 || echo "missing $b"; done
npx tsx tools/sim-cli.ts gates --signatures 2 --from "$M/reports/sig2-release" --out "$M/reports/sig2-release" --no-gate
```

The table is `reports/d2rel1/reports/sig2-release/gates.md`. Every report in its reference folder plays drop 1's
content (`signatures` 1), and the eight copied ones keep 8c9145f's dates.

**G9.** On 8e45d24 the isolated bench's worker built the live content for drop 2's reference battle, and the hash check
stopped it (`bench worker (live) played content 7261ed9b, not 8222bb3c`). Shard 5's bench fails there and goes into
its failure note. 52e95fe fixes the worker. Drop 2's bench is measured on 8783233 (sim code identical to 8e45d24),
under `quiet.sh`, with 3 runs and 3 rounds, and kept at `reports/d2-bench/bench`. The merge copies it in.

### Drop 2, F2 cloud round 1: three machines

The first confirmation round of fix round F2 (PLAN-2 8.2 F2b). It measures SIG-LEAD's round-1 candidate merged with
`f2-gates` (the AI-off book's `sig2Active`, the Carbineer's self probe). The candidate is `f2-lead` db310fb: 72c7088's
round-1 numbers on their own matrix (sig2-1ae4952b), with the raid guard e5b19be and the Spotting rule 6c6e8cf, plus
SIG-CONTENT's texts, which change only strings and tests (content hashes: live 7261ed9b, drop 1 d20a3fe7, drop 2
f3b63269). The go file is `tools/gates/f2-round-1.json`, committed on top of the measured commit as in the release
runs.

The batch list is the lead's: the whole drop-2 release list at release size, Legion held back as before, without the
bench (it passed on 8783233, and the code since is AI and targeting only). That is 59 batches:
- G1's 16 rows with their drop-1 rows, and the six probes. The Carbineer's probe is `g1p.carbineer`, played with
  `--today-self` and judged against 0. The Bomb Bowler's row is information.
- G6 with the forced rows: the Wedge in threes, and Steam Drillers behind Iron Mantlets.
- G5 in Short, Standard, Full and `short.medieval`, with their four live-rules batches.
- G7's paired mirrors, the B12, A18 and power rows, the lane at 400 a row, and the camps.
- The duels, `kinds` and `sigrows`.
- **All nine reference batches** (`live.g7.*`). Unlike run 1, this round plays them. Drop 1's content moved after drop 1's
  run 2 (d20a3fe7 here, 8222bb3c there; F1e's numbers and the de-phase), and the lane's reference now plays 400 a row.

| Shard | `grep -E` on `run.sh list` | Batches | Minutes at 4 workers |
|---|---|---|---|
| 1 | `^(g7\.exploits\.\|live\.g7\.exploits\.\|sigrows$)` | G7's B12, A18 and power rows and their drop-1 references (8), `sigrows` | about 95 |
| 2 | `^(g1\.\|g1p\.\|g6\.)` | G1 (16), the probes (6), G6 (8) | about 97 |
| 3 | `^(duels$\|kinds$\|g5\.\|(live\.)?g7\.(mirror\.\|lane$\|forts\.))` | G5 (4) and its live rules (4), the mirrors, lane and camps with their references (10), the duels, `kinds` | about 100 |

With five machines (`shards_5` in the go file), each runs about an hour:

| Shard | `grep -E` on `run.sh list` | Batches | Minutes at 4 workers |
|---|---|---|---|
| 1 | `^(g7\.exploits\.\|g7\.lane$\|sigrows$\|duels$)` | G7's B12, A18 and power rows (4), the lane, `sigrows`, the duels | about 58 |
| 2 | `^(live\.g7\.exploits\.\|live\.g7\.lane$\|kinds$)` | their drop-1 references (5), `kinds` | about 56 |
| 3 | `^(g1\.\|g1p\.(blunderbuss\|dragoon\|coal_miners)$)` | G1 (16), three probes | about 58 |
| 4 | `^(g1p\.(carbineer\|bomb_bowler\|steam_tractor)$\|g6\.\|g5\.liverules\.\|(live\.)?g7\.forts\.)` | three probes, G6 (8), G5's live rules (4), the camps and their reference | about 57 |
| 5 | `^(g5\.(short\|standard\|full\|short\.medieval)$\|(live\.)?g7\.mirror\.)` | G5 (4), the mirrors and their references (6) | about 64 |

The minutes come from drop 2 run 1's cloud report times, and drop 1 run 2's for the references. The lane is scaled to
400 a row and the forced G6 rows by their row counts. Each layout covers the 59 batches exactly once, checked against
`run.sh list` with the go file's environment. The shard commands are run 1's, with the shard's expression and no
append (`run.sh` now names `g5.liverules.short.medieval` itself). Results go to `gates-f2r1-<N>`. The tiny check of
all 59 on the measured commit (here, 2 workers): every batch exits 0, no match crashes, all nine reference folders
written, and the self probe's row reads as G1P's `today − drop`.

**The merge** (on a checkout of the measured commit):

```sh
M=reports/f2r1
N="1 2 3"                                  # or "1 2 3 4 5"
rm -rf "$M" && mkdir -p "$M"
for n in $N; do git fetch origin "gates-f2r1-$n" && git archive FETCH_HEAD reports | tar -x -C "$M"; done
export GATES_DROP=2 GATES_SIZE=release GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push
folder() { case "$2" in live.*) echo "$1/reports/sig2-release-live/${2#live.}" ;; *) echo "$1/reports/sig2-release/$2" ;; esac; }
# every batch but the bench has its report (prints nothing when complete)
tools/gates/run.sh list | grep -v '^bench$' | while read -r b; do ls "$(folder "$M" "$b")"/*.json > /dev/null 2>&1 || echo "missing $b"; done
npx tsx tools/sim-cli.ts gates --signatures 2 --from "$M/reports/sig2-release" --out "$M/reports/sig2-release" --no-gate
```

The table is `reports/f2r1/reports/sig2-release/gates.md`. G9 reads pending in it; drop 2's bench result is run 1's
(+7.2% per unit-tick, 756/658 ms, 8783233).

### Drop 2, F2 cloud round 2: five machines

The second confirmation round (PLAN-2 8.5). It measures SIG-LEAD's round-2 candidate, `f2-lead` 6efc1d5c, merged
with `f2-gates`, which is built on `main-ipy06f`. The candidate holds round 2's numbers on their own matrix
(sig2-08564c53) and SIG-CONTENT's texts. Its changes since round 1:
- drop 2's chargers at +25% charge pace;
- the Highlander at HP 330;
- the Voltigeurs at damage 18;
- the War Cry every 8 s;
- the Iron Mantlet's Cover at 1,500.

Content hashes: live 7261ed9b, drop 1 d20a3fe7 (as in round 1), drop 2 05253a87. The go file is
`tools/gates/f2-round-2.json`, committed on top of the measured commit.

The batch list is the lead's: 54 of the 60 listed batches. It leaves out `g7.exploits.short.*` with their references,
`sigrows` and the bench. It plays:
- every G1 row and probe, and G6;
- G5 in all four formats with their live rules;
- the lane, the Standard B12, A18 and power rows, the mirrors and the camps;
- the duels and `kinds`;
- all their drop-1 references.

Shard 2 also plays `tools/gates/holdback.sh`: **the raider hold-back measured beside the drop**. The owner decides
drop 2's two late raiders on these rows. In the `holdback.powder_monkey+dispatch_rider` variant, the Powder Monkey and
the Dispatch Rider keep today's rules (no raid, today's HP and text) under their Raider chip, as the content's
`HELD_BACK` builds them. The matrix stays the drop's, which is not regenerated for the hold-back. Three batches go into
`reports/sig2-holdback`:
- the two raiders' G1 rows with their drop-1 rows;
- the raider rush in `short.medieval` at 400 matches. It spams the same two cards in both options, through
  `isRaiderCard`.

| Shard | `grep -E` on `run.sh list` | Batches | Minutes at 4 workers |
|---|---|---|---|
| 1 | `^(duels$\|kinds$\|(live\.)?g7\.exploits\.standard\.)` | the Standard B12, A18 and power rows and their references (4), the duels, `kinds` | about 42 |
| 2 | `^(g1\.(stone\|bronze\|medieval\|gunpowder)\.\|g5\.(liverules\.)?short(\.medieval)?$)`, then `holdback.sh` | G1's showpieces and Gunpowder (10), G5 in Short and `short.medieval` with their live rules (4), the hold-back (3) | about 47 |
| 3 | `^(g1\.industrial\.\|g6\.industrial\.)` | G1 Industrial (6), G6 Industrial (5) | about 43 |
| 4 | `^(g1p\.\|g6\.gunpowder\.\|(live\.)?g7\.forts\.)` | the probes (6), G6 Gunpowder (3), the camps and their reference | about 41 |
| 5 | `^(g5\.(liverules\.)?(standard\|full)$\|(live\.)?g7\.(mirror\.\|lane$))` | G5 in Standard and Full with their live rules (4), the mirrors and the lane with their references (8) | about 45 |

The minutes are round 1's cloud report times. The five expressions cover the 54 batches exactly once and match none
of the six left out. The shard commands are run 1's, with the shard's expression. Before its `git add`, shard 2 plays
the hold-back at tiny size, then at release size, and adds its folder:

```sh
tools/gates/holdback.sh tiny       # the plumbing check, into reports/sig2-holdback-tiny
tools/gates/holdback.sh release    # into reports/sig2-holdback
mkdir -p reports/sig2-holdback && git add -f reports/sig2-holdback
```

Results go to `gates-f2r2-<N>`.

The tiny check on the measured commit (here, 2 workers) ran all 54 batches and the three hold-back batches: every one
exits 0. `main-ipy06f`'s own changes since round 1 do not move drop 1 or drop 2 play. These are item 58's tools, the
drop-3 M0 sim code and the UI. The checks:
- The 47 drop batches came out field for field identical with the same tiny run on round 1's tree (3eabfd9) merged
  with 6efc1d5c, which has no `main-ipy06f`.
- The seven reference batches came out identical with round 1's own tiny run.

**The merge** (on a checkout of the measured commit):

```sh
M=reports/f2r2
rm -rf "$M" && mkdir -p "$M"
for n in 1 2 3 4 5; do
  git fetch origin "gates-f2r2-$n"
  for d in sig2-release sig2-release-live sig2-holdback; do
    git archive FETCH_HEAD "reports/$d" 2> /dev/null | tar -x -C "$M" 2> /dev/null
  done
done
export GATES_DROP=2 GATES_SIZE=release GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push
folder() { case "$2" in live.*) echo "$1/reports/sig2-release-live/${2#live.}" ;; *) echo "$1/reports/sig2-release/$2" ;; esac; }
# the 54 batches and the three hold-back batches have their reports (prints nothing when complete)
tools/gates/run.sh list | grep -Ev '^((live\.)?g7\.exploits\.short\.|sigrows$|bench$)' |
  while read -r b; do ls "$(folder "$M" "$b")"/*.json > /dev/null 2>&1 || echo "missing $b"; done
for b in g1.gunpowder.powder_monkey g1.industrial.dispatch_rider g5.short.medieval.raider_rush; do
  ls "$M/reports/sig2-holdback/$b"/*.json > /dev/null 2>&1 || echo "missing holdback $b"; done
npx tsx tools/sim-cli.ts gates --signatures 2 --from "$M/reports/sig2-release" --out "$M/reports/sig2-release" --no-gate
```

The table is `reports/f2r2/reports/sig2-release/gates.md`. G9 and the six left-out batches' rows read pending. The
hold-back's rows are read beside the drop's own Powder Monkey, Dispatch Rider and `raider_rush` rows in
`short.medieval`.

### Drop 2, F2 cloud round 3: five machines

The third confirmation round (PLAN-2 8.7). It measures SIG-LEAD's round-3 candidate merged with `f2-gates` on
`main-ipy06f`. The candidate (`f2-lead` dd86bede: 87e4ea3b and SIG-CONTENT's texts) makes these changes:
- the Powder Monkey and the Dispatch Rider are held back (the owner's option b): today's cards under the Raider chip;
- the Steam Golem's Momentum charges at today's pace;
- the Iron Mantlet has HP 380;
- the Grand Marshal's War Cry fires every 7 s;
- the Armoured Car has Hardened 11.

Drop 2's content is 8fd22de2, with the matrix sig2-902857be. Drop 1 (d20a3fe7) and the live game (7261ed9b) are as in
round 2. The go file is `tools/gates/f2-round-3.json`, committed on top of the measured commit.

The batch list is round 2's, less what this content makes moot. It plays 52 batches:
- The held-back raiders are unchanged cards now, so `run.sh list` drops their two G1 rows by itself
  (`g1.gunpowder.powder_monkey`, `g1.industrial.dispatch_rider`).
- The hold-back column (`holdback.sh`) is gone: the content holds them back. The raider rush fields them by their
  Raider chip, as round 2's hold-back did.
- The probes' own variants stay: today's Dragoon and today's Steam Tractor.
- `tunnel_stack` and the tunnelers' Bell rows ride in the G5 batches since 5346936.

| Shard | `grep -E` on `run.sh list` | Batches | Minutes at 4 workers |
|---|---|---|---|
| 1 | `^(duels$\|kinds$\|(live\.)?g7\.exploits\.standard\.)` | the Standard B12, A18 and power rows and their references (4), the duels, `kinds` | about 42 |
| 2 | `^(g1\.(stone\|bronze\|medieval\|gunpowder)\.\|g5\.(liverules\.)?short(\.medieval)?$)` | G1's showpieces and Gunpowder (9), G5 in Short and `short.medieval` with their live rules (4) | about 39 |
| 3 | `^(g1\.industrial\.\|g6\.industrial\.)` | G1 Industrial (5), G6 Industrial (5) | about 40 |
| 4 | `^(g1p\.\|g6\.gunpowder\.\|(live\.)?g7\.forts\.)` | the probes (6), G6 Gunpowder (3), the camps and their reference | about 41 |
| 5 | `^(g5\.(liverules\.)?(standard\|full)$\|(live\.)?g7\.(mirror\.\|lane$))` | G5 in Standard and Full with their live rules (4), the mirrors and the lane with their references (8) | about 47 |

The minutes are round 2's cloud times, with G5's batches longer by `tunnel_stack`. The five expressions cover the 52
batches exactly once and match none of the six left out: `g7.exploits.short.*` and their references, `sigrows` and
the bench. The shard commands are run 1's, with the shard's expression and no append. Results go to `gates-f2r3-<N>`.

The measured commit is f2-lead dd86bede merged with `f2-gates` (a89f0b8): 87e4ea3b with SIG-CONTENT's texts, and item
15's merged matrix, which only its merged builds read. The content hashes are those of 87e4ea3b. The tiny check, run on
87e4ea3b merged with `main-ipy06f` (61e76bc, the same play): all 52 batches exit 0. `main-ipy06f`'s own changes since
the lead's tree move neither drop: the 45 drop batches and the 7 reference batches came out field for field identical
with the same tiny run on 87e4ea3b alone.

**The merge** is round 2's with `f2r3` for `f2r2` and no hold-back folder: `M=reports/f2r3`, `git fetch origin
"gates-f2r3-$n"`, the same completeness check (without its hold-back line) and `gates`. The table is
`reports/f2r3/reports/sig2-release/gates.md`.

### Drop 2 release run 2 (F2e): five machines

Drop 2's second release-size table: the re-check that closes fix round F2 (PLAN-2 8.2 F2e, 8.8). It measures
SIG-LEAD's round-3 reading, `f2-lead-r3` 42707f3 on `f2-gates` 488579e5. That is round 3's tree with one number
changed: the Iron Mantlet at HP 410, on its own matrix (sig2-745cfbe2), with item 15's merged matrix regenerated beside
it. Drop 2's content is 30643b66. Drop 1 (d20a3fe7) and the live game (7261ed9b) are as in round 3. The go file is
`tools/gates/release-run-d2-2.json`, committed on top of the measured commit.

The batch list is the whole release list: the 58 batches `run.sh list` names with the environment below, the bench
last. Against round 3 it adds six:
- the Short B12, A18 and power rows with their drop-1 references (`g7.exploits.short.*`, `live.g7.exploits.short.*`);
- `sigrows` (G8's Heavy share, the raid report and the War Path rows);
- the bench (G9).

| Shard | `grep -E` on `run.sh list` | Batches | Minutes at 4 workers |
|---|---|---|---|
| 1 | `^(duels$\|kinds$\|(live\.)?g7\.exploits\.standard\.)` | the Standard B12, A18 and power rows and their references (4), the duels, `kinds` | about 51 |
| 2 | `^(g1\.(stone\|bronze\|medieval\|gunpowder)\.\|g5\.(liverules\.)?short(\.medieval)?$\|sigrows$)` | G1's showpieces and Gunpowder (9), G5 in Short and `short.medieval` with their live rules (4), `sigrows` | about 47 |
| 3 | `^(g1\.industrial\.\|g6\.industrial\.\|g7\.exploits\.short\.)` | G1 Industrial (5), G6 Industrial (5), the Short B12, A18 and power rows (2) | about 48 |
| 4 | `^(g1p\.\|g6\.gunpowder\.\|(live\.)?g7\.forts\.\|live\.g7\.exploits\.short\.)` | the probes (6), G6 Gunpowder (3), the camps and their reference, the Short rows' references (2) | about 48 |
| 5 | `^(g5\.(liverules\.)?(standard\|full)$\|(live\.)?g7\.(mirror\.\|lane$)\|bench$)` | G5 in Standard and Full with their live rules (4), the mirrors and the lane with their references (8), the bench last | about 47 |

- **Minutes** are round 3's cloud report times. The four Short B12 batches and `sigrows` use round 1's times, and the
  bench takes about a minute (drop 2's bench on 8783233 took 42 s).
- **Coverage.** The five expressions cover the 58 batches exactly once (checked against `run.sh list` with the go
  file's environment).
- **Shard commands.** They are run 1's, with the shard's expression and no append: the list names every batch, and
  `grep` keeps its order, so the bench runs last on shard 5.
- **The bench** is a timing. Shard 5's machine runs nothing else, and `GATES_QUIET` stays unset.
- **Results** go to `gates-d2r2-<N>`.
- **Order.** PLAN-2 8.2 puts SIG-CONTENT's renames on the final matrix (F2d, job 3) before this run. If they land
  first, the run measures the merge, and the go file is rewritten as the merge's child (PLAN-2 8.8).

**The merge** (on a checkout of the measured commit):

```sh
M=reports/d2rel2
rm -rf "$M" && mkdir -p "$M"
for n in 1 2 3 4 5; do
  git fetch origin "gates-d2r2-$n"
  for d in sig2-release sig2-release-live; do
    git archive FETCH_HEAD "reports/$d" 2> /dev/null | tar -x -C "$M" 2> /dev/null
  done
done
export GATES_DROP=2 GATES_SIZE=release GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push
folder() { case "$2" in live.*) echo "$1/reports/sig2-release-live/${2#live.}" ;; *) echo "$1/reports/sig2-release/$2" ;; esac; }
# every batch has its report, the bench included (prints nothing when complete)
tools/gates/run.sh list | while read -r b; do ls "$(folder "$M" "$b")"/*.json > /dev/null 2>&1 || echo "missing $b"; done
npx tsx tools/sim-cli.ts gates --signatures 2 --from "$M/reports/sig2-release" --out "$M/reports/sig2-release" --no-gate
```

The table is `reports/d2rel2/reports/sig2-release/gates.md`.

**The tiny check** ran on the measured commit (2 workers, the release list's 58 names at tiny size). All 58 batches
exit 0, and no match crashes. The 49 drop batches play 30643b66, and the nine reference batches play drop 1's
d20a3fe7. Before it, SIG-LEAD read the batches the HP can move at release size on the same tree (PLAN-2 8.8). The
Carbineer's self probe and the Full War `line_ball` and `formation_ball` rows came out with round 3's numbers. The
probe matches bit for bit, which shows that the `main-ipy06f` merge in 488579e5 does not move drop 2's play there.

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

### Release run 2: five machines

Run 2 measures drop 1 again after F1d (2026-12-24), on 8c9145f: four G1 cards retuned (Hunting Wolves back to today's
numbers, the Flailman, the Brigand, the Kennel Master), the matrix regenerated (sig1-f8f8393c), the mirrors' seeds
paired (each seed played twice, the second time with the bots' random streams swapped: 2,000 matches a format), the
bot's answer to held line balls and Mama Moss's walls from tier III. F1d changed the matrix the bot reads and the bot
itself, so every drop row plays differently on this tree, the unchanged cards' rows too. An A/B of 8b1e041 and 8c9145f
on the same seeds (2026-12-24, 200 matches a G1 row, no live rows): Sabertooth 0.0 → +1.0 points, Scorpion +1.2 →
+3.2, Ursa Paladin +25.7 → +29.5, the Squire Pair's probe −15.3 → −15.7, the Bronze phalanx −1.5 → 0.0 (50 pairs); the
camps and the lane's detail move too. A table that mixed run 1's drop rows with this tree's would not gate the
switch-on, so run 2 plays all 58 drop batches: the list without the six live baselines and the bench. The live game
has not moved: on 8c9145f the tiny live B12 batches matched the 2026-12-23 tiny run field for field (52 of 52 proxy
rows: win rate, Final Bell, match length, age times, power shares), so run 1's six live baselines and its bench stay.
The go file is `tools/gates/release-run-2.json`, committed on top of the measured commit as in run 1.

| Shard | `grep -E` on `run.sh list` | Batches | Minutes at 4 workers |
|---|---|---|---|
| 1 | `^(g7\.exploits\.\|g7\.lane$\|duels$)`, then `line_ball`'s live rows | G7's B12, A18 and power rows (4, `line_ball` among the B12 proxies), the lane rows, the duels; `line_ball` on the live content (2) | about 48 |
| 2 | `^(g1\.(stone\|bronze)\.\|g1p\.(pelt_rager\|shield_bearer)$\|sigrows$)` | G1 Stone and Bronze (16), the Stone and Bronze probes (2), `sigrows` (G8, RAID, WP) | about 51 |
| 3 | `^(g1\.medieval\.\|g1p\.(squire_pair\|yeoman_archer\|greatsword_knight)$\|g6\.medieval\.)` | G1 Medieval (6), the Medieval probes (3), G6 Medieval (4) | about 46 |
| 4 | `^(g6\.(stone\|bronze)\.\|g7\.forts\.)` | G6 Stone and Bronze (7), the camps | about 52 |
| 5 | `^(g5\.\|g7\.mirror\.\|live\.g7\.mirror\.)` | G5 and its live rules (6), the paired mirrors and their live baselines (6) | about 52 |

The minutes are run 1's report times at 4 workers, with the mirrors doubled. The five expressions cover the 58 batches
exactly once. The shard commands are run 1's, with the shard's expression. Shard 1 then plays `line_ball`'s live rows,
which run 1's live batches predate (`DROP_G7_PROXIES`, 6ddad3c), into
`reports/sig1-release-live/g7.exploits.<format>.a.lineball`, before its `git add`:

```sh
GATES_ONLY=line_ball GATES_TAG=lineball GATES_SIZE=tiny tools/gates/run.sh live.g7.exploits.short.a live.g7.exploits.standard.a
GATES_ONLY=line_ball GATES_TAG=lineball GATES_SIZE=release GATES_WORKERS=4 tools/gates/run.sh live.g7.exploits.short.a live.g7.exploits.standard.a
```

The live game has not moved, so `line_ball`'s live rows come out as on 459fd75 (17.8% in Short, 8.8% in Standard, 400
a row); a different number there means it moved after all.

**The merge** (on a checkout of run 2's measured commit: the static gates read its content and its matrix). The drop
folders and the live mirrors are run 2's alone; run 1 gives only its six live baselines and its bench:

```sh
M=reports/rel2
KEEP='^(live\.g7\.exploits\.(short|standard)\.[ab]|live\.g7\.lane|live\.g7\.forts\.camp|bench)$'   # run 1's, unchanged here
rm -rf "$M" && mkdir -p "$M/run1"
git fetch origin gates-rel-1 gates-rel-2 gates-rel-3 gates-rel-4 gates-rel-5 \
  gates-rel2-1 gates-rel2-2 gates-rel2-3 gates-rel2-4 gates-rel2-5
for n in 1 2 3 4 5; do git archive "origin/gates-rel2-$n" reports | tar -x -C "$M"; done
for n in 1 2 3 4 5; do git archive "origin/gates-rel-$n" reports | tar -x -C "$M/run1"; done
export GATES_SIZE=release GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push
folder() { case "$2" in live.*) echo "$1/reports/sig1-release-live/${2#live.}" ;; *) echo "$1/reports/sig1-release/$2" ;; esac; }
# run 2 played the 58 drop batches and line_ball's live rows (prints nothing when complete)
{ tools/gates/run.sh list | grep -Ev "$KEEP"; echo live.g7.exploits.short.a.lineball; echo live.g7.exploits.standard.a.lineball; } |
  while read -r b; do ls "$(folder "$M" "$b")"/*.json > /dev/null 2>&1 || echo "run 2 missing $b"; done
# run 1's six live baselines and its bench join them, with their logs
tools/gates/run.sh list | grep -E "$KEEP" | while read -r b; do
  d="$(folder "$M" "$b")"; rm -rf "$d" && cp -r "$(folder "$M/run1" "$b")" "$d"
  cp "$M/run1/reports/sig1-release/logs/$b.log" "$M/reports/sig1-release/logs/"
done
rm -rf "$M/run1"
# every batch has its report (prints nothing when complete)
tools/gates/run.sh list | while read -r b; do ls "$(folder "$M" "$b")"/*.json > /dev/null 2>&1 || echo "missing $b"; done
npx tsx tools/sim-cli.ts gates --signatures 1 --from "$M/reports/sig1-release" --out "$M/reports/sig1-release" --no-gate
```

The table is `reports/rel2/reports/sig1-release/gates.md`. Each row names its report and its date, so every drop row
shows run 2's. G2-G4 read run 2's matrix; G9 is run 1's bench (8b1e041).

### Release run 3: five machines

Run 3 measures drop 1 after F1e (SIG-LEAD's f1-tune2 c4b82d6, merged into `main-ipy06f`):
- Hunting Wolves deal 11 damage with a 1,050 ms bite.
- The Brigand has 209 HP and a 1,050 ms swing.
- The matrix is sig1-b0c59377.
- A second combat pass (the de-phase) acts on drop content.

The de-phase and the new matrix move the bots' counter picks for every card, so run 3 plays every drop batch again:
all of G1 and the five probes, G5 and its live rules, G6, the G7 mirrors, B12 rows, lane and camps, the duels and
`sigrows`. It also plays the bench, because the second pass adds a little per-tick work on drop content. The live
game plays as before, so run 3 plays no `live.*` batch. The merge carries run 2's paired live mirrors and the line
ball's live rows over, and run 1's other six live baselines (the tiny check on 4b84628 matched its 11 live batches
field for field with the earlier tiny runs).

Shard 4 also plays the Full War length ablation: paired Full mirrors at 400 matches each, in the G7 mirror form
(`--cards bonker`, no scenarios). It plays one row without a variant and one each with `links.off`, `cover.off`,
`revert.tuskback`, `revert.destrier_knight`, `revert.bonker` and `revert.hoplite`. They go to `reports/sig1-abl`,
outside the table's folders. The table reads no variant run, and the 400-match row without a variant would replace the
2,000-match mirror's rows in it. The seven share their seeds, so each variant reads against the first row, seed by seed.

| Shard | `grep -E` on `run.sh list` | Batches | Minutes at 4 workers |
|---|---|---|---|
| 1 | `^(g7\.exploits\.\|g7\.lane$\|duels$\|sigrows$)` | G7's B12, A18 and power rows (4), the lane rows, the duels, `sigrows` | about 54 |
| 2 | `^g1\.(stone\|bronze)\.` | G1 Stone (9) and Bronze (7) | about 59 |
| 3 | `^(g1\.medieval\.\|g1p\.\|g6\.medieval\.\|g7\.forts\.)` | G1 Medieval (6), the probes (5), G6 Medieval (4), the camps | about 55 |
| 4 | `^(g6\.(stone\|bronze)\.\|g5\.liverules\.)`, then the ablation | G6 Stone and Bronze (7), G5's live rules (3), the seven ablation rows | about 54 |
| 5 | `^(g5\.(short\|standard\|full)$\|g7\.mirror\.)`, then `bench` | G5 (3), the paired mirrors (3), the bench last and alone | about 54 |

The minutes are run 2's cloud times. The five expressions cover the 55 drop batches exactly once. The shard commands
are run 1's with the shard's expression. Shard 4 then plays the ablation before its `git add`, first at tiny size and
then at release size:

```sh
abl() {  # abl <matches> <folder>
  for v in none links.off cover.off revert.tuskback revert.destrier_knight revert.bonker revert.hoplite; do
    a=(); [ "$v" != none ] && a=(--variant "$v")
    npx tsx tools/sim-cli.ts balance --signatures 1 --mode full --cards bonker --formats full --mirror "$1" \
      --no-scenarios "${a[@]}" --workers 4 --out "$2/full.$v" --no-gate
  done
}
abl 4 reports/sig1-abl-tiny       # the plumbing check
abl 400 reports/sig1-abl
git add -f reports/sig1-abl
```

**The merge** (on a checkout of run 3's measured commit):

```sh
M=reports/rel3
ABL='none links.off cover.off revert.tuskback revert.destrier_knight revert.bonker revert.hoplite'
rm -rf "$M" && mkdir -p "$M/r1" "$M/r2"
git fetch origin gates-rel3-1 gates-rel3-2 gates-rel3-3 gates-rel3-4 gates-rel3-5 \
  gates-rel2-1 gates-rel2-2 gates-rel2-3 gates-rel2-4 gates-rel2-5 gates-rel-1 gates-rel-2 gates-rel-3 gates-rel-4 gates-rel-5
for n in 1 2 3 4 5; do git archive "origin/gates-rel3-$n" reports | tar -x -C "$M"; done
for n in 1 2 3 4 5; do git archive "origin/gates-rel2-$n" reports | tar -x -C "$M/r2"; done
for n in 1 2 3 4 5; do git archive "origin/gates-rel-$n" reports | tar -x -C "$M/r1"; done
export GATES_SIZE=release GATES_EXCEPT=legion,testudo,mono_legion,legion_screen,legion_push
folder() { case "$2" in live.*) echo "$1/reports/sig1-release-live/${2#live.}" ;; *) echo "$1/reports/sig1-release/$2" ;; esac; }
# run 3 played every drop batch, the bench and the ablation (prints nothing when complete)
tools/gates/run.sh list | grep -v '^live\.' | while read -r b; do ls "$(folder "$M" "$b")"/*.json > /dev/null 2>&1 || echo "run 3 missing $b"; done
for v in $ABL; do ls "$M/reports/sig1-abl/full.$v"/*.json > /dev/null 2>&1 || echo "run 3 missing ablation $v"; done
# the live baselines: run 2's paired mirrors and line ball rows, run 1's other six, with their logs
mkdir -p "$M/reports/sig1-release-live"
for b in g7.mirror.short g7.mirror.standard g7.mirror.full g7.exploits.short.a.lineball g7.exploits.standard.a.lineball; do
  cp -r "$M/r2/reports/sig1-release-live/$b" "$M/reports/sig1-release-live/" && cp "$M/r2/reports/sig1-release/logs/live.$b.log" "$M/reports/sig1-release/logs/"
done
for b in g7.exploits.short.a g7.exploits.short.b g7.exploits.standard.a g7.exploits.standard.b g7.lane g7.forts.camp; do
  cp -r "$M/r1/reports/sig1-release-live/$b" "$M/reports/sig1-release-live/" && cp "$M/r1/reports/sig1-release/logs/live.$b.log" "$M/reports/sig1-release/logs/"
done
rm -rf "$M/r1" "$M/r2"
# every batch has its report (prints nothing when complete)
{ tools/gates/run.sh list; echo live.g7.exploits.short.a.lineball; echo live.g7.exploits.standard.a.lineball; } |
  while read -r b; do ls "$(folder "$M" "$b")"/*.json > /dev/null 2>&1 || echo "missing $b"; done
npx tsx tools/sim-cli.ts gates --signatures 1 --from "$M/reports/sig1-release" --out "$M/reports/sig1-release" --no-gate
# the ablation's Full War medians, the row without a variant first
for v in $ABL; do printf '%-24s ' "$v"; grep -m1 'Full War median length' "$M/reports/sig1-abl/full.$v/balance.md"; done
```

The table is `reports/rel3/reports/sig1-release/gates.md`; the ablation's reports are in `reports/rel3/reports/sig1-abl`.

### On this shared machine

`tools/gates/release-here.sh` runs the same 65 batches here: niced, 3 workers, every match batch through
`heavy.sh GATES` (which waits out other tracks' quiet windows) and the bench through `quiet.sh GATES`, detached, in
the shards' order. A batch that a container restart cuts off has no report and is played again; the finished ones are
skipped, so starting the script again resumes the run.
