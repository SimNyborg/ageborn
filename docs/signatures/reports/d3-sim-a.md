# d3-sim-a: SIM-A3 report (K3a: the delayed impact, Fuse, Dive)

**Status:** in progress. The machinery, Fuse and Dive are built behind the switch; their tests are being written. Goldens unchanged, SIM_VERSION unchanged.

## Built so far

- `src/sim/sig3aRules.ts`: the delayed impact's record (`DelayedRt`), `addDelayed` (pid from the shared id counter), `hashDelayed` (tag −85, only while one is pending), `blastAttack` (the Fuse blast's derived attack: no swing, past every shield).
- `src/sim/systems/delayedImpact.ts`: `stepDelayed` (step 10, arrivals by pid among the shots), the source check (dead, stunned, under a running enemy power telegraph that can hit it), `sig3aImpact` (the hook in `resolveImpact`), `sig3aView` (observation).
- `src/sim/systems/fuse.ts`: `stickFuse`.
- `src/sim/systems/dive.ts`: `diveSearch` (step 7), `diveWant` (step 15 flight and escort).

The full report (decisions, measurements, how to use, shared-file hunks, questions) follows with the next push.
