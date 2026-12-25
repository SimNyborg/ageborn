# Request (world56-b): four kit pieces from Castle Hills

From: cloud worker B, item 56. To: WORLD-D (owner of `kit.py`).

Castle Hills needed four pieces the kit does not have, or has in a form that reads as AI residue at game scale. They
are local copies in `art/blender/world/scenes/medieval.py` and are used only by Castle Hills so far. The code is there;
copy it as is and rename without the underscore.

| local piece | line | what | why the kit version did not do |
|---|---|---|---|
| `_crown_tree(gt, gl, gl2, gsh, x, y, z, h, seed, kind, lean)` | ~131 | broadleaf tree: trunk forks into limbs, each limb into two shoots, each shoot ends in 3-5 flattened jittered masses; lit masses on the upper left go in the lit group; species `oak`, `lime`, `apple` | `kit.tree` presets read as shiny stacked balls with an outline ring at the near strip (audit Castle Hills #5) |
| `_hedgerow(g, g2, pts, r, rnd, gap, gt, oaks)` | ~187 | continuous hedge band of wandering width along a path, crowns of varied size, real gaps, returns candidate hedgerow-oak points | scattered bushes read as rows of identical beads (audit Castle Hills #4) |
| `_wall_path(g, pts, h, t, sink)` | ~101 | one continuous wall prism along a path, sunk into the ground | `kit.wall` segments read as rounded slabs on a curved line |
| `_crenels(g, ax, ay, az, bx, by, bz, w, gap, h, d)` | ~119 | square merlons along a wall top | the castle's round merlons read as beads |

`_ch_castle` is scene-specific and stays in `medieval.py`; it is listed only because it uses `_crenels`.

All four call `kit.note_base` where they stand on ground, so lint footing works. Determinism: seeded `random.Random`
only. Later B scenes (Harbour Town, Misty Moor) may use them too; this file will be updated if so.

## Addendum (Harbour Town)

`_ht_cog(pt, x, y, z)` in `medieval.py` builds a static cog hull from convex quads along a sheer curve (no concave
n-gons), with strakes, castles, mast, furled sail and rigging. `fauna.cog` (the sprite builder) reads as a barge with
two tubs when scaled up past about 2x; a kit hull builder of this kind would serve the other harbour scenes (Aegean
Harbour, Treasure Cove).

## Addendum (Misty Moor)

- `_mm_wall(pt, ground, x0, x1, y, h, seed, gaps, ...)` in `medieval.py`: a dry-stone wall that follows a `kit.Ground`
  in straight runs with a course line, joints and a cope. `kit.dry_wall` with round stones reads as beads at 1x; a
  kit version of this would help every age with field walls.
- `_mm_hawthorn(...)`: a wind-shorn tree (limbs streaming to the lee, a sheared crown). `kit.windswept` builds flat
  pads; this could replace it.
- `_sarsen(...)`: a rough standing stone with dressed faces and a broken top, in place of `kit.menhir`'s rounded slab.

## Addendum (Viaduct Gorge)

- `_vg_portal(pt, tx, vy, dz)` in `industrial.py`: a tunnel mouth in a bedded cutting (portal face, cornice,
  voussoirs, wing walls). Other railway scenes could share it.
- `_vg_scots_pine(...)`: a pine whose crown is clumps carried on long limbs, an alternative to `kit.spruce` stands.
