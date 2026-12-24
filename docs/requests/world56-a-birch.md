# Request (item 56, worker A): a birch in kit.py

From: cloud worker A (item 56). To: the owner of `art/blender/world/scenes/kit.py`.

`kit.birch` builds a white pole with round leaf balls on top. At 1x it reads as a lollipop (scene-logic audit,
Smoke Mountain nit #3). `stone.py` now carries a local `_birch(gt, gm, gl, gl2, x, y, z, h, seed, lean)`: a slightly
leaning white trunk with dark bark bands, two or three forks and several small hanging leaf masses, registered with
`kit.note_base("tree:birch", ...)`.

Proposal: move `_birch` into `kit.py` as the birch builder (or as `kit.tree(..., preset="birch")`) so every scene
with birches gets the same fix, and remove the local copy from `stone.py` afterwards. No other scene changes are
needed from worker A.
