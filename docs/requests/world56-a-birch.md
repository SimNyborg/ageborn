# Request (item 56, worker A): a birch in kit.py

From: cloud worker A (item 56). To: the owner of `art/blender/world/scenes/kit.py`.

`kit.birch` builds a white pole with round leaf balls on top. At 1x it reads as a lollipop (scene-logic audit,
Smoke Mountain nit #3). `stone.py` now carries a local `_birch(gt, gm, gl, gl2, x, y, z, h, seed, lean)`: a slightly
leaning white trunk with dark bark bands, two or three forks and several small hanging leaf masses, registered with
`kit.note_base("tree:birch", ...)`.

Proposal: move `_birch` into `kit.py` as the birch builder (or as `kit.tree(..., preset="birch")`) so every scene
with birches gets the same fix, and remove the local copy from `stone.py` afterwards. No other scene changes are
needed from worker A.

## Second section: ranges as terrain, not faceted cones

The kit's mountain ranges are rows of faceted snow cones, which read as an asset pack at 1x. `stone.py` now carries
`_range(pt, g_rock, g_snow, x0, x1, yc, dy, z0, crest, snowline, seed, step=5.0)`: one terrain sheet whose crest
follows `crest(x)` (built with `_ridge`, peaks of their own heights with saddles between), its face falling toward the
camera with spurs and couloirs, snow above `snowline(x)` reaching down the couloirs. Proposal: a kit range builder on
the same lines. Worker A's scenes that use it: `stone.classic`, `stone.glacier_valley`, `bronze.classic`.
