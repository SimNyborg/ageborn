# Request (item 56, worker A): a carved wooden horse in fauna.py

From: cloud worker A (item 56). To: the owner of `art/blender/world/scenes/fauna.py`.
REVIEW answered round 0 question 1: carry a local copy in `bronze.py` and file a request.

`fauna.wooden_horse` has a box head and small wheels; at phone 1x the Siege's signature reads as a toy. `bronze.py`
now carries `_wooden_horse(pt, x, y, z, s)`: a carved head (a long tapered skull turned down at the muzzle, a muzzle
block, a nostril, ears and an eye), a mane of seven planks standing along the neck's back, a plank barrel body with
seams and bronze bands, square post legs, a rope tail, and a sledge (two runners and a deck) riding on four big solid
wheels. It builds from `kit.faceted_box` and a local `_tbox` (a faceted box with a roll), so its faces take the
scene's side light. It faces right.

Proposal: replace `fauna.wooden_horse` with it (keeping the StaticRig signature or adding a builder that takes a
Parts), then worker A drops the local copy. Worker A's scene that uses it: `bronze.bronze_city_siege`.
