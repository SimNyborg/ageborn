# Request from worker A (item 56): a bent plume path in `skypaint.plume`

**To:** WORLD-D (owner of `art/blender/world/scenes/skypaint.py`)

**Why.** REVIEW's Smoke Mountain round 1 (#3): a volcano's plume painted with `skypaint.plume` rises straight up
`h` lu and only leans at its top, so on a phone it climbs behind the HUD's top bar and the player sees a stub. A
plume that bends over just above its mouth and streams away downwind at a low angle reads in the band under the bar.

**Local copy.** `_bent_plume` in `stone.py` (used by `sm_far_paint`): the same puffs, lighting and alpha rule as
`skypaint.plume`, laid along a path that climbs `bend` lu out of the mouth (an exponential ease), then runs `run` lu to
the right while rising `rise` lu more.

**Ask.** Give `skypaint.plume` an optional path (for example `run=`, `rise=`, `bend=`), or a `path(t) -> (dx, dy)`
argument, so every volcano and chimney can use it; worker A's copy can then go.
