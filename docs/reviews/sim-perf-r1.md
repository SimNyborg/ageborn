PASS (sim-perf 7b425cdd7c265a16fdfff7cbbaceb0c606c201dd; the head `0fdc928b` adds a merge of main-ipy06f and the READY line)

# SIM-PERF round 1

Reviewer REV-DEPTH-B, 2027-01-02. Both changes play bit-identically, and the observation they build is identical
byte for byte, key order included. The time saving reproduces. One nit on the insertion sort's worst case.

## How I checked

- Worktrees at the base `d6415a34` and at `7b425cdd`. On the branch: `tsc --noEmit` pass, `eslint src tools` clean,
  `vitest run src/sim tests/integrity` 102 files, 1,091 passed (the goldens among them).
- Read the whole `src` diff (`observe.ts`, `spatial.ts`, `systems/movement.ts`, `systems/testudo.ts`).

## (1) `observeUnit`: the same keys, values and key order

By reading, field by field against the old spreads:
- **Fort and mint:** `fort`, `scaffold`, then `mintLeft`, `mintInTicks` under the same conditions.
- **Charging, then formation:** `charging`, then `formation` when `form > 0` and the kind exists.
- **The shell:** a Testudo that already had a `formation` overwrites the value in place and keeps the key where it
  was, as the spread did. One without a formation gets `testudo`, then `formation`, as `shellView`'s object did. An
  opening shell gets `testudo` only.
- **sig3b and sig3a:** `sig3bView` returns only true fields, in the order `coverOff`, `primed`, and `observeUnit` sets
  them in that order. `sig3aView` sets only defined fields, in the order `fuse`, `diving`. An empty `delayed` list with
  no dive returned `{}` before, and now skips the call. The result is the same.
- **ready** stays last.

By running: the same scenario scripts on both trees, with `JSON.stringify` of both sides' `observe().units` chained
every tick, so key order counts.

| Scenario (dev-spawned, 1,500-2,000 ticks) | Fields seen | Both trees |
|---|---|---|
| Legion held under arrows (drop 1) | `testudo` 472, `formation` 448 (448 with both) | identical |
| Sapper, Fusiliers against Cuirassiers (drop 2) | `burrowed`, `charging`, `formation` | identical |
| Sticky Bombers and Dive Bombers (drop 3) | `fuse` 180, `diving` 320, `primed`; **777 ticks with an empty `delayed` list** | identical |
| Barrier Troopers against EMP, Sky Hermit, Clock Titan (drop 3) | `coverOff` 122, `primed`, `formation` | identical |
| The Samurai build's Draw troops | `ready` 284 | identical |

## (2) The sort

- **Both comparators are total orders.** `byX` is `x`, then the unit id. `frontFirst` is `p` descending, then the unit
  id, and ids are unique. So every correct sort gives one result, and the insertion sort is correct (stable, in
  place).
- **Worst case.** The insertion sort is O(n + inversions). On an input in reverse order it loses to `Array.sort`: a
  micro-benchmark gives 5.6 against 1.1 µs at 60 units and 21 against 2 µs at 120. The cost depends on how far the
  units list's order is from x order, because both files are rebuilt from that list every tick, not from last tick's
  sorted file. In the sim, `step` only, best of 5, alternating trees:
  - a full cap of 60 summoned troops on one spot each side: 92 → 90 µs a tick (no loss; the same-x block costs little
    next to the fight);
  - 30 slow troops in front and 30 fast ones behind each side, so they overtake: 161 → 161-164 µs a tick (noise);
  - 20 against 20 in natural order (the oldest in front): 21 → 19-22 µs a tick (noise);
  - a deliberately reversed list (the oldest at the back, which normal spawning never makes): 161 → 176 µs a tick
    (+9%), and 19 → 20 µs a tick with 20 units.

  So the natural worst cases are not slower. Only a list that runs against x order is, and play does not produce one.
  See nit 1.

## (3) Identity on my own seeds

The builder's `identity.ts` with my seeds (`91,000 + 13 i`, levels `1 + 7i mod 10`; reference written on the base, then
checked on the branch). Six builds (drops 0-3, drop 2 with item 15's merge, the Samurai build) × 5 formats × 10 = 300
matches, tiers and Generals rotating. **IDENTICAL: 300 of 300** (final hash, commands, ticks and winner). For **75** of
them (every fourth), every tick's state hash **and every tick's observation JSON of both sides** were chained too, and
those were identical as well. The timing benches below give the same four end hashes on both trees.

## (4) The timing claim, once, alternating rounds

`identity.ts --bench --format standard --tier 7 --n 4`, base and branch alternating, 3 rounds, lowest per column, ms
per 1,000 ticks:

| Build | Step | Observe | Sim (step + observe) |
|---|---|---|---|
| d0 Standard | 13.4 → 12.2 | 8.2 → 5.5 | 21.6 → 17.7 (**−18%**) |
| d2 Standard | 16.5 → 15.8 | 7.8 → 5.6 | 24.3 → 21.4 (**−12%**) |

That is close to the report's −20% and −15%. My container was not idle (this session ran other work between rounds),
so read the d2 figure as "at least 12%". Most of the gain is the observation, as the report says.

## Nit

1. **A guard for the sort's bad case.** The insertion sort gets quadratic on an input far from sorted, and both files
   are rebuilt every tick from the units list, not kept from the last tick. Play does not make such a list today (see
   (2)), but a future rule that reorders units (a spawn in front, a mass retreat that lets newer troops lead, a larger
   cap) would pay for it every tick. A cheap guard keeps today's gain: count the shifts, and when they pass about 4n,
   finish with `Array.prototype.sort`. The result is identical (total order), so no hash moves.
