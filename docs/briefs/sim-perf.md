# SIM-PERF: a faster sim with bit-identical results

For the DEPTH-B-RECHECK session, on a new start of its own branch `depth-b-recheck` from `origin/main-ipy06f`. Every balance run, every review and every phone pays for a tick. The bots became about 55% faster in R7; the sim itself has not been looked at since.

**Do:**
1. Profile first (`node --cpu-prof` on a Standard and a Full War, tier VII, live content, drop 2 and drop 3): a table of where a tick goes. Known suspects: `src/sim/observe.ts` (builds every unit's view for each bot decision, with object spreads) and the tick's scans over all units.
2. Take the two or three largest, one commit each, each with before and after. Stop when the next one gives under 3%.
3. Readability counts: no caches that need to be kept in step by hand unless they give over 10%, and then with a test that fails when they drift.

**The rule:** bit-identical. The goldens; at least 300 matches over all formats, tiers, Generals and drops 0 to 3, the merged build and the Samurai build, compared by final hash, command count and, for 30 of them, every tick's hash. `SIM_VERSION` does not move. No floats in stat math, no `Map` order surprises, no allocation that a phone's garbage collector will pay for later (measure it).

**Allowed paths:** `src/sim/`, its tests, and `tools/` for the profile script. Not `src/ai/` (two packages are open there).

Report: docs/reports/cloud-sim-perf.md with the profile, the gains, the identity proof and what you chose not to do, ending with READY FOR REVIEW <commit>. Be economical: the account has a weekly limit.
