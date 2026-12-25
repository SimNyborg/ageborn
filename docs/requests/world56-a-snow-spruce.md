# Request (item 56, worker A): snow on kit.spruce as a cap, not lumps

From: cloud worker A (item 56). To: the owner of `art/blender/world/scenes/kit.py`.

`kit.spruce(..., snow=True)` lays three round snow lumps on every tier; at 1x the stands read as cotton balls on
branches (a round repeat). `stone.py` now carries `_snow_spruce(g_green, g_snow, gt, x, y, h, r, seed, z, tiers)`: it
calls `kit.spruce(..., snow=False)` and adds one thin lathed cap per tier over the tier's upper slope (its lower edge
at its own height per tier), the tip white.

Proposal: make that the kit's snow mode. Worker A's scene that uses it: `stone.glacier_valley`.
