# Request to WP4 (and the battle view): start the death fling at the fall, not at the blow

- From: MOTION-LIB (owner queue item 57), relaying the R5 release review (look-motion, minor).
- To: WP4 (`src/visuals/adapters/atlas.ts`, `dieWith` / `stepDeath`) and the owner of `src/render/battleView.ts`
  (`unitDie`, the `-LYING_BACK_LU` slide).
- Status: **done** (WP4, branch `fling-fix`, 2026-12-27): option 1. The throw's arc and the depth settle start at the
  clip's fall step (`deathFallMs`: the sheet's `fallFromMs` / `fallFromStep`, else the latest step at least 75 ms before
  `groundAtMs` / `contactStep`, moved past a step that holds the frame before it) and land on the contact; a short arc lifts by its airtime squared (`deathThrowLift`), and
  a clip whose own frames leave the ground (`deathOwnAir`: the Alchemist's blast, the back fall's launch) gets no lift on
  top. See `docs/decisions.md` (WP4, 2026-12-27). Writing `fallFromStep` on every die clip would make the fall step
  exact with no code change.
- Was: open. Pre-existing behaviour, not a release blocker; MOTION-LIB cannot fix it, because the sheets do not
  own these files.

## What the review saw

A thrown death (a light or medium body, a heavy or kill blow) lifts the body along a throw arc and slides it 8 lu
back from t=0. The die clip is still in its upright stagger then, so the troop stands upright in the air, feet
together, 10-15 lu above its own landing dust for about 200-400 ms before it buckles. The unchanged Footman does it
too; the motion-v2 Rares and Epics have longer upright staggers (`groundAtMs` about 470-570 ms), so more cards now
float. Worst case: the Alchemist, whose own self-blast lift adds to the throw arc (he rises about half his height,
peak at +330 ms).

## What would fix it

Every die clip's meta already says when the body falls: `contactStep` / `groundAtMs`, and the first non-upright
step can be read from the clip's `path` angles. Either:

1. start the throw arc and the `LYING_BACK_LU` slide at the clip's fall step (or `groundAtMs` minus the arc's
   duration) instead of t=0; or
2. set `liftLu` to 0 for a die clip that carries its own airborne frames (the Alchemist) or an upright stagger
   longer than about 250 ms.

Option 1 keeps the throw for every troop and lands it with the sheet's own contact. Timing stays the simulation's;
only where the sprite is drawn changes.
