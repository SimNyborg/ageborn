# Request: MOTION-LIB to MOTION-RUNTIME, the flyer fall timing (owner item 57, C11)

Files: `src/visuals/adapters/atlas.ts` (MOTION-RUNTIME's), read-only for MOTION-LIB.

The runtime's fall for a dead flyer (batch 0, "a fall for dead flyers until their clips are redone") and the new D8
death clips must land together. A flyer re-rendered on the motion library v2 (`moves.die_d8v2`, table `fall.d8` in
`art/blender/ageborn_art/timing_tables.json`) writes in its `die` clip meta:

- `fallFromMs`: when the craft starts to fall (the nose goes over);
- `groundAtMs`: when the clip shows the crash (its contact step: squash, dust poof);
- `timing: "die.fall.d8"`, `contactStep`, `fallFromStep`.

Ask: when a dead flyer's `die` clip has `groundAtMs`, drop it from its altitude to the ground between `fallFromMs`
and `groundAtMs` with gravity (slow start, fast finish) and let the clip's crash and wreck play on the ground; when
the clip has no `groundAtMs` (every flyer today), keep your own fall timing. The clip never moves the craft down
itself, because the altitude is the runtime's (`AIR_ALTITUDE_LU`, rows 118-132 lu).

No flyer is re-rendered in batch 0, so nothing changes until a later batch renders one.

## Resolved (2026-12-25, REVIEW's batch 0 answer)

Not needed: the runtime already drops dead flyers (motion-runtime C11, `flyerFall` in
`src/visuals/adapters/atlasCombat.ts`: a beat of 60 + 0.45 x the height, then a drop of 430 + 2.4 x the height ms from
the 118 lu reference altitude). The art side follows it instead: the `fall.d8` clip carries only the tumble (no crash
squash; the runtime squashes and rocks the wreck), its steps before `fallFromStep` fill the runtime's beat and those up
to `contactStep` its drop (`moves.flyer_fall_ms`), and `fallFromMs` / `groundAtMs` say the same numbers.
`check_timing.mjs` holds every flyer sheet on the table to it.
