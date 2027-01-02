# Cloud report: SIM-PERF (a faster sim with bit-identical results)

Builder DEPTH-B-RECHECK on its second package, branch `depth-b-recheck` started again from `origin/main-ipy06f`
d6415a34. Brief: `docs/briefs/sim-perf.md`. Changed: `src/sim/observe.ts`, `src/sim/spatial.ts`,
`src/sim/systems/movement.ts`; new tools in `tools/simPerf/`. `SIM_VERSION` (10.1.0), the goldens and `src/ai` are
untouched.

## Summary

Two changes, one commit each, make the sim's own work (`sim.step` plus both sides' `sim.observe`) **13-20% cheaper**
and whole AI matches 7-13% faster, with 22-25% fewer young-generation collections. 300 matches over drops 0-3, the
merged build and the Samurai build play bit-identically (final hash, command count, ticks and winner; 30 of them every
tick's hash too).

| Cell (4 tier VII mirrors, level 7; ms per 1,000 ticks, lowest of 3 alternating rounds) | step | observe | **sim** | bots | whole match |
|---|---|---|---|---|---|
| d0 Standard (live content) | 10.1 → 8.9 | 6.2 → 4.2 | 16.3 → 13.1 (**−20%**) | 14.0 → 13.4 | 30.4 → 26.5 (−13%) |
| d2 Standard | 12.3 → 11.3 | 6.1 → 4.3 | 18.4 → 15.7 (**−15%**) | 16.3 → 15.4 | 34.7 → 31.1 (−10%) |
| d3 Full War | 11.9 → 11.2 | 5.9 → 4.2 | 17.8 → 15.5 (**−13%**) | 16.1 → 15.9 | 33.9 → 31.4 (−7%) |
| Samurai Standard | 14.6 → 14.0 | 7.0 → 4.7 | 21.6 → 18.7 (**−13%**) | 20.0 → 19.6 | 41.6 → 38.3 (−8%) |

`tools/simPerf/compare.sh d6415a34 3`: a worktree at the base and this tree, benched alternately three times on one
idle 4-core container. The bots gain a little too: they allocate into the same heap, so fewer collections help them.

## 1. The profile: where a tick goes (before)

`node --cpu-prof --import tsx tools/simPerf/identity.ts --bench --build d2 --format standard --tier 7 --n 3` and the same
on d3 Full War, read by `tools/simPerf/profile.ts`. d2 Standard, inclusive share of the whole process (bots included):

| Where | Share | Note |
|---|---|---|
| `sim.step` (`stepTick`) | 30.4% | |
| `sim.observe`, both sides every tick | **11.1%** | about a third of the sim, for a read-only copy |
| garbage collector (self) | 8.9% | sim and bots together |
| movement system | 6.0% | incl. the ground files' sort |
| combat system | 5.9% | targeting 3.2% of it |
| formation pass | 3.8% | |
| state hash (every 20 ticks) | 1.5% | |
| the spatial index | 1.0% | mostly its two sorts |

System by system (`tools/simPerf/systems.ts`: the pipeline of `step.ts` copied step for step with a timer around
each; its final hashes equal the plain run's, so it plays the same ticks), d2 Standard after change 1, ms per 1,000
ticks: movement 3.48, combat 2.66, formation 2.16, spatial index 1.00, state hash 0.89, impacts 0.70, economy 0.63,
turret fire 0.54, every other step under 0.5 (about 0.1 ms of each is the timers). `observe` was 7.3 before change 1
and 4.9 after, so the observation was the largest single item and went first.

## 2. The changes

### Change 1 (40424737): `observe` builds each unit without temporary objects

Every unit's view was an object literal with up to nine `...(cond ? { … } : {})` spreads plus `shellView` and
`sig3bView` results spread in, so each unit in each of the two observations each tick made several short-lived
objects and went through the generic spread path. `observeUnit` now sets the optional fields one by one, in the
order the spreads gave them (so keys, values and key order are the same; a later `formation` from the Testudo
overwrites in place as the spread did), and calls `sig3aView` only when it can return something (a delayed impact
in the list or a locked dive), where it returned `{}` before. `shellView` (`systems/testudo.ts`) had no other caller and is removed; its rule
now lives in `observeUnit`.

Observe per 1,000 ticks 7.3 → 4.6 ms; scavenges over four d2 Standard mirrors 172 → 149.

### Change 2 (11efe28c): insertion sort for the per-tick files

`buildSpatial` sorts each side's live units by x, and `movementSystem` sorts each side's ground file front first,
every tick, with `Array.prototype.sort`. The files arrive almost in order, since units move a few mlu a tick, so
`sortNearlySorted` (an insertion sort in `spatial.ts`) now does it, without allocating. Both comparators are total
orders (ties broken by id), so any correct sort gives the same result. One detail: the units list runs oldest first
and the oldest troops are the furthest forward, so side 0's units came reversed (the insertion sort's worst case);
`buildSpatial` now collects side 0 from the end of the list.

Measured alone against change 1 (same method): sim −7.4% on d0 Standard, −4.1% d2, −1.2% d3 Full War, −0.5% Samurai.

## 3. The identity proof

`tools/simPerf/identity.ts --write` on the base tree, then `--check` after each change (three shards each):

- **300 matches**: 6 builds (drops 0, 1, 2, 3; item 15's merge on drop 2; the Samurai build) × 5 formats (Short,
  Standard, Full War, Last Base Standing, the `w2.medieval` window) × 10, tiers 0, III, V, VII and X in rotating
  pairs, every ladder General in turn, levels 1-10, AI against AI through the driver's own loop.
- Compared: final hash, command count, ticks and winner for all 300; for 30 (every tenth) a digest chaining every
  tick's state hash. **IDENTICAL: 300 of 300** after change 1 and again after change 2.
- `npx vitest run src/sim tests/integrity` after each change: 102 files, 1,091 tests pass (the goldens among them).
  The whole suite, typecheck, lint and the build at the end (below).
- No floats, no `Map` or `Set` iteration added; `SIM_VERSION` unchanged.

## 4. Allocation

`tools/simPerf/gc.sh` (`node --trace-gc` over four tier VII Standard mirrors, both bots thinking):

| Build | Scavenges before → after | Scavenge time | Mark-compacts |
|---|---|---|---|
| d0 | 169 → 131 (−22%) | 114 → 83 ms | 2 → 2 |
| d2 | 172 → 139 (−19%) | 121 → 95 ms | 2 → 2 |
| Samurai | 195 → 155 (−21%) | 144 → 102 ms | 2 → 2 |

Neither change adds a cache or any state that must be kept in step: change 1 builds the same object directly, and
change 2 sorts arrays the sim already refills every tick.

## 5. What I chose not to do

- **A third change.** By the system table the next candidates are movement's per-tick `Mover` objects and arrays
  (about 16% of the step, but most of it is the rules, not allocation), the state hash's character-by-character
  string hashing (0.9 ms per 1,000 ticks, 4% of the step; caching per-card string hashes would be a cache to keep in
  step for well under 3%), and targeting's re-picks (already on a cadence). None looks like 3% without touching rules
  code, so I stopped, as the brief says.
- **Caching the observation between the two sides or across ticks.** Each side's view differs (`p` is side-relative)
  and the state changes every tick, so a cache would need invalidation by hand for a small share.
- **`src/ai`**: not touched (two packages are open there), though the bots are now the larger half of a match.

## 6. Tools (new, `tools/simPerf/`)

- `identity.ts`: `--write`/`--check` the 300-match proof (`--shard i/n`), `--bench` the timing cells.
- `profile.ts`: self and inclusive time from a `.cpuprofile`.
- `systems.ts`: the step's time system by system.
- `bench.sh`, `compare.sh <base-ref> [rounds]` (worktree at the base, alternating rounds), `gc.sh`.

## Checks

Before the last merge: typecheck, lint, the whole vitest suite (649 files, 12,392 tests passed, 3 skipped) and
`npm run build`; after removing `shellView`, `npx vitest run src/sim` (75 files, 875 tests). The merge of main-ipy06f
brought no `src/sim` file (app, UI and e2e only); typecheck after it.

READY FOR REVIEW 3aaf2f93556ebe19da7536b70add71cee2147ed3
