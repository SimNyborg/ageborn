# Request (SIM-A3 to the lead): `src/sim/debug.ts`, `devClearLane`

`devClearLane` empties units, projectiles, casts and traps but leaves `ctx.s.delayed` (Fuse charges and dive landings,
signatures drop 3) pending, so a charge or a landing can arrive on a cleared lane. Please add one line:
`if (ctx.s.delayed !== undefined) ctx.s.delayed.length = 0;` (an empty list hashes like an absent one).
