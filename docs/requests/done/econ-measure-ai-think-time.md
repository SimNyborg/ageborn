# ECON-MEASURE → src/core and src/ai owners: the bots' think time with the upgrade paths

**From:** ECON-MEASURE (2026-12-28). **Done:** applied by the orchestrator on 2026-12-28 (see decisions.md). **To:** the owner of `src/core/research.ts` (WP0 core) and the AI owner (WP3,
`src/ai`), who calls it every tick. **Status:** open. **Patch:** `docs/requests/econ-measure-research-index.patch`
(tested, not applied: this package must not edit `src/ai`, and `src/core` is not its path either).

## What was measured

UPGRADES-12's gate 6 found that a tier V Full War mirror with the paths on takes a p95 over 850 ms with both bots
thinking (whole match), and guessed the bots' rank reads were the cause. Profiled here with `node --cpu-prof` over
15 Full War tier V Balanced mirrors (level 7, seeds 1-15, one thread) and timed over 40 (seeds 1-40), paths on and
off. The scripts are scratch, not committed: a loop that plays the matches through `HeadlessMatch` with each bot's
`onTick` wrapped in a timer.

The rank reads are not the cause. Two pure helpers in `src/core/research.ts` that scan the research table are:

| Where the extra time goes (paths on minus paths off, 15 matches, ms of CPU) | On | Off | Extra |
|---|---|---|---|
| `researchPick` (a linear `find` over every pick), called from `incomeMilliPerSec` in `estimate.observe` (`src/ai/estimate.ts:123`), once per owned foe pick per tick | 2,123 | 1,040 | +1,083 |
| `startablePicks` (a scan of every pick inside a filter over every pick), called from `nextIncomePick` in `decide` (`src/ai/brain.ts:925`) | 1,534 | 516 | +1,018 |
| `researchPick` from `unitCostCutBp` (`trainCostWith`, `src/ai/paths.ts:112`), per tray card per view | 471 | 235 | +236 |
| `startablePicks` from `plannedResearch` / `startableFor` (`src/ai/brain.ts:554`) | 393 | 122 | +271 |
| Everything else in both bots (`memory`, `estimate`, `view`, `decide`; these 15 matches also run about 12% longer) | | | about +950 |
| Both bots in all (`onTick`, inclusive) | 7,917 | 4,365 | +3,553 |

Why the paths make it worse: War Council III has 48 picks against the live table's 28, and the bots own more of
them in longer wars, so the per-tick cost of a scan of every pick for every owned pick grows with both. The sim
itself is barely touched (its share rises with the match length only).

## The proposed fix (one file, no rule change)

`docs/requests/econ-measure-research-index.patch`, against `src/core/research.ts`:

1. `researchPick` reads an id index built once per pick table (a `WeakMap` keyed by the frozen `content.research.picks`
   array). It returns the first pick with the id, exactly as `find` did. Pure and deterministic: no clock, no random,
   no state that depends on play.
2. `startablePicks` collects the (line, rank) cells the side owns in one pass, then filters the table once, instead
   of scanning the whole table for each pick. Same result, same order.

The AI needs no change. An AI-only alternative, if the core owner prefers to leave core alone: in `estimate.ts`, keep
the foe's income per second and recompute it only when `obs.foe.research.owned.length` changes, and in `brain.ts`
compute `nextIncomePick` only when the research view changes. That recovers most of the first two rows but not the
others.

## Measured with the patch (40 Full War mirrors, interleaved on one machine, the same seeds)

| Run | Both bots, per match: median | p95 | Whole match: median | p95 | Match hashes |
|---|---|---|---|---|---|
| Paths on, today (two runs) | 700 / 740 ms | 1,032 / 1,002 ms | 1,244 / 1,290 ms | 1,727 / 1,762 ms | |
| Paths on, patched (two runs) | 290 / 306 ms | 425 / 434 ms | 895 / 904 ms | 1,279 / 1,160 ms | identical to today's |
| Paths off, today | 442 ms | 758 ms | 807 ms | 1,379 ms | |
| Paths off, patched | 227 ms | 389 ms | 599 ms | 1,022 ms | identical to today's |

The bots' time per match falls by 55-59% with the paths on and by 49% with them off; each bot decision's p99 falls
from 0.32 ms to 0.12 ms. Every match plays the same commands and ends on the same hash (40 of 40, both switch
states), so goldens, replays and balance are untouched. With the patch a paths-on Full War costs less than today's
paths-off one.

This session's machine is slower than UPGRADES-12's (their paths-off p95 was 779 ms, here 1,379 ms on the same
kind of run), so read the ratios rather than the milliseconds against the 850 ms gate. On UPGRADES-12's numbers the
same ratio would bring the paths-on p95 from 936 ms to roughly 690 ms; that needs a bench on the reference machine.

**Checks on the patched tree:** `npx vitest run src/core src/ai/test`: 43 files, 510 tests pass.

## What is left for gate 6 after the patch

A second profile with the patch shows `memory.observe` (2.0 s per 15 matches, half of it `estimate.observe`) and
`decide` (1.4 s) as the largest AI costs, about evenly spread; no single hot spot is left that the paths cause.
