# Request (item 56, worker A): crisper shared ridge humps and kopjes in kit.py

From: cloud worker A (item 56). To: the owner of `art/blender/world/scenes/kit.py` and `common.py`.
REVIEW answered yes to filing one request for both (round 1, question 3).

1. **The shared `ridge` humps** (used in the Siege's back strip and other back ranges) read as soft round cushions at
   phone 1x. Proposal: an option for a broken skyline (a `rough` term at two scales plus occasional flat-topped
   shoulders and notches), so a dune line or a range reads as land with its own forms rather than a row of humps.
2. **`kit.kopje`** stacks rounded `rock()` boulders, which reads as granite tors (right) but soft. `stone.py` now adds
   `_kopje_blocks(pt, x, y, z, r, h, seed)`: three split slabs leaning at the foot and crest (a faceted box with a roll,
   `_tilt_box`) and dark joints down the big boulders. Proposal: fold that into `kit.kopje` (an `angular=True`
   option), then worker A drops the local copy.

Worker A's scenes that use them: `stone.sabre_savanna` (kopjes), `bronze.bronze_city_siege` (back ridge).
