# PATHS-PACE → owners of `src/sim/observe.ts` and `src/ai/**`: the paths' remaining per-second cost (item 12 gate 6)

**From:** PATHS-PACE (2027-01-01). **To:** the owners of `src/sim` (the bots' view) and `src/ai`.
**Status:** open; needed before `LIVE_UPGRADE_PATHS` switch-on if gate 6 must pass with margin.

Gate 6 (Full War p95 at or under 850 ms with both bots thinking) on the tip `main-ipy06f` after the research index
(e9f8aeb4), 80 tier V Full War mirrors (level 7, seeds 1-40 both ways), one thread, idle machine, two runs:

| Arm | Median | p95 (run 1 / run 2) | Matches over 850 ms (best of 2) | ms per game second |
|---|---|---|---|---|
| paths off | 481 / 492 ms | 655 / 632 ms | 0 of 80 | 0.559 |
| paths on | 710 / 701 ms | 917 / 946 ms | 6 of 80 | 0.768 (+37%) |
| paths on, `fullWar` pace | 645 / 659 ms | 870 / 811 ms | 1 of 80 | 0.743 (+33%) |

So the pace step brings p95 to the line, not clearly under it. The rest is cost per game second, about a third
more than with the paths off. A `node --cpu-prof` of 20 such matches each (inlining off, self time per 1,000 game
seconds) puts most of the growth outside `src/ai` now:

| Self time per 1,000 game s | off | on | change |
|---|---|---|---|
| all of `src/sim` | 543 ms | 706 ms | +30% |
| `src/sim/observe.ts` (the bots' view, both functions) | 92 ms | 123 ms | +34% |
| `stepTick` own body (`src/sim/step.ts`) | 19 ms | 49 ms | ×2.6 |
| all of `src/ai` | 275 ms | 294 ms | +7% |
| all of `src/core` | 76 ms | 94 ms | +24% |

tsx's source maps lost the line numbers, so the profile names functions only. Two leads, not diagnosed:
`observe` builds more per tick with ranked turrets and 48 Council picks; `stepTick`'s own time nearly triples
(something inlined or a per-tick loop that grows with the paths). The sim alone was not re-timed (it passed far under
850 ms before). Scratch scripts and the method are in `docs/reports/cloud-paths-pace.md` §3.
