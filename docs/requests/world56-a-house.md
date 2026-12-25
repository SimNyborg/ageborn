# Request (item 56, worker A): kit.cube_house without the face

From: cloud worker A (item 56). To: the owner of `art/blender/world/scenes/kit.py`.

`kit.cube_house` puts its windows as dark dots over a centred door, so a row of them reads as little faces at game
scale (the audit's Aegean Harbour S1 #1), and its rounded box reads as a die. `bronze.py` now carries
`_ah_house(pt, x, y, z, w, h, d, yaw, wall, seed, foot=None)`: a crisp block (box p 12), a parapet of its own height,
the door at street level on one side, one window off the door's line, open with folded shutters or shut, and an
optional footing down to the lower corner.

Proposal: the kit's house takes the same rules (door to one side, windows off its line, never two over a door, some
shut). Worker A's scene that uses it: `bronze.aegean_harbour`.
