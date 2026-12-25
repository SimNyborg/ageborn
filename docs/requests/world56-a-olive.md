# Request (item 56, worker A): an olive in kit.py

From: cloud worker A (item 56). To: the owner of `art/blender/world/scenes/kit.py`.

`kit.tree(..., preset="olive")` grows a crown of smooth flattened pads; at game scale it reads as a bonsai or an
umbrella (scene-logic audit, Hill Temples #6 and #9). `bronze.py` now carries a local
`_olive(gt, gl, gl2, x, y, z, h, seed, lean, w, gl3)`: a flared foot, a short trunk split into two stems that cross,
five to seven kinked limbs, each ending in three or four lumpy `rock()` masses of their own sizes (jag 0.28), the
crown wider than tall with the limbs showing; registered with `kit.note_base("tree:olive", ...)`.

Proposal: fold it into `kit.py` as the olive preset, so Aegean Harbour, the Siege and any later scene get the same
tree, then drop the local copy. Worker A's scenes that use it: `bronze.classic` (and later `bronze.aegean_harbour`,
`bronze.bronze_city_siege` if they keep olives).
