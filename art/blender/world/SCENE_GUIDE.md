# Scene guide: logical, beautiful backgrounds (owner item 56)

The owner's words: "Many of the backgrounds are very AI-like, with illogical things such as crooked roofs and things
that make no sense. Fix it, so the backgrounds become beautiful and logical, not AI-like, so you get an impressive
feeling of playing the game."

This guide is how a backdrop scene is brought to that bar. REVIEW judges every scene against it. The bar is the
Windmill Polder (`gunpowder.windmill_polder`), which REVIEW passed as impressive. Read the whole guide before you start.

Read these with it:
- `docs/art-round/scene-logic-audit.md`: each scene's logic faults, S1 (must fix), S2 (fix) and nits, with the fix the
  audit expects;
- `docs/research/ai-tells.md`;
- `docs/art-round/COMMON.md`.

## 1. How a scene is made

A scene is Python in `art/blender/world/scenes/<age>.py`. The module's `SCENES` dict maps a scene id to a `Scene`
(`common.py`):

```python
"classic": Scene("gunpowder", "classic", SF_PAL, sf_far, sf_mid, back=sf_back, sky=SF_SKY, props=sf_props,
                 hints={...}, ground="earth",
                 look={"back": (0.25, 0.3, 0.4), "far": (0.11, 0.3, 0.04), "mid": (0.02, 0.0, 0.0)},
                 paint={"back": skies.coast, "far": sf_far_paint, "mid": sf_mid_paint},
                 quality={"far": 80})
```

Each strip is rendered by Blender with the toon look and saved as WebP:

| strip | builder | frame: yTop / height (screen lu) | px per lu | camera elevation | parallax |
|---|---|---|---|---|---|
| back | `back(st, P)` | -600 / 420 | 0.7 | 5 degrees | 0.12 |
| far | `far(st, P)` | -560 / 580 | 0.9 | 8 degrees | 0.25 |
| mid | `mid(st, P)` | -300 / 320 | 1.2 | 12 degrees | 0.55 |

Geometry is in lane lu: x right (x0 = -260, width 1720), y is depth away from the camera, z up. The camera is
orthographic, so a point shows at screen y = -(z cos e + y sin e). The far strip's camera, at 8 degrees, shows a plan
foreshortened to about a seventh of its depth.

- `props` returns the animated sprites (flags, mill sails, ships, birds) and their placement.
- `look` is (desaturation, haze at the top, haze at the foot) per strip.
- `paint` hooks run on each strip's pixels after the render (section 4).
- `quality` sets a strip's starting WebP quality (default 88). Lower it only to fit the budget.

What a player sees:
- **On a phone**, the HUD covers the top and the bottom. The runtime fit (`src/visuals/backdrops/backdropView.ts`) scales
  the strips into the band between the HUD and the lane.
- **The mid strip's bank** hides the far strip's foot.
- **The camera pans** from the left base to the right base, and the strips slide at their own parallax.

Judge a scene only in the real framing (section 6), never only in Blender's frame.

## 2. REVIEW's six rules

1. **One hero per scene**, sized for the desktop; the runtime fit does the phone. Check it with the HUD boxes at the
   left, middle and right pans: the hero is whole and clear of the HUD at every pan.
2. **The value ladder.** In the five-step posterize:
   - the near plane is dark;
   - the hero is darkest against the brightest light (or palest against the darkest mass): it carries the strongest
     contrast in the frame;
   - the far plane is light;
   - the sky is deeper above.
3. **Light and shade on the land, projected.** Cloud shadows lie on the ground plan, and the forms are lit from the sun
   at the side (section 4). Never paint flat screen-space blobs.
4. **Trees by species silhouette.** No ball crowns (a lollipop, a cloud of spheres, stacked plates), no identical rows.
   Use `kit.tree` presets, `kit.cypress`, `kit.palm`, `kit.windswept` and the like, each of its own size, in groups.
5. **A logic pass against the audit's S1/S2 list** for the scene: every S1 and S2 fixed, nits where cheap. Then look
   again for faults the audit missed:
   - things that float or are buried;
   - roofs that do not sit on their walls;
   - houses in one street turned every which way;
   - bridges that lead nowhere;
   - ships on land;
   - missing parts on Lite.
6. **Grounds.** A lane ground (the arena's `decor_<arena>` in `grounds.py`) must reach the Gunpowder quay's standard
   (`decor_powder_bay`): real, varied objects that belong to the place, never rows of identical pills or ovals.

### What reads as AI-made: avoid it

- Rows of one build at even steps (beads, pills, lollipops), and loose clumps that no branch reaches.
- Faceted low-poly hills and pyramid islands: REVIEW called them an "asset pack". Use soft masses
  (`kit.green_mountain`, `kit.terrain`) and specific geology (`kit.basalt_columns`, `kit.strata_cliff`). Faceted
  prisms suit built things (walls, roofs, cut stone), not land.
- Decorative glow, and stock sci-fi (glowing teal lines, hover discs, rings for their own sake). Every light needs a
  reason: a window, a lamp, a forge.
- Roofs of one value (a lid), roofs turned 45 degrees off their walls, gable walls that stand out over the roof's
  slope.
- Anything that would fit ten other games unchanged. Ask what this place is, who works there, and what they would
  build.

## 3. The kit (`scenes/kit.py`)

Build with these. Every piece that stands on the ground stands on a `kit.Ground`: the lint finds floating and buried
pieces (section 5).

| call | what it is for |
|---|---|
| `kit.terrain(g, x0, x1, y0, y1, fz, step_x, step_y, skirt)` | one continuous ground sheet z = fz(x, y), in place of a row of cushions |
| `kit.terrain_split((g1, g2), ..., fz, pick, ...)` | one sheet in two colours by `pick(x, y)`: sand running into grass along a ragged edge |
| `kit.Ground(*groups)`; `G.z(x, y)`, `G.at(x, y, default)` | the height under a point (None over nothing). Place everything with it |
| `kit.footprint_z`, `kit.wall_on(g, G, x0, x1, y, h, seed, block)` | a building's footing on a slope; a dry-stone wall that follows the ground |
| `kit.scatter(x0, x1, y0, y1, n, seed, clusters, gap, spread)` | points in clusters with open ground between them: never a row at even steps |
| `kit.tree(gt, gl, gl2, x, y, z, h, preset=...)` | species trees: broadleaf, oak, plane, olive, stone_pine, scots_pine, rain_tree, hawthorn, willow, linden. Limbs reach their clumps |
| `kit.cypress`, `kit.windswept`, `kit.spruce`, `kit.birch`, `kit.acacia`, `kit.baobab` | more species |
| `kit.palm(..., gt2=, gdead=, gnut=)`, `kit.frond` | palms: pinnate fronds, a swollen ringed trunk, dead fronds, a coconut cluster |
| `kit.creeper(g, g2, x0, x1, y, ground, seed, dens)` | beach and ground creepers in patches of varied sizes and gaps |
| `kit.hedge(g, g_foot, x0, x1, y, zf, h, seed, gate=, spill=, g_spill=, tall=)` | a hedge, a planted bed or a dry-stone wall as one band with a wandering top and a shaded foot, a gate gap in a long one; `spill` hangs a terrace's planting over its edge. Never a row of round bushes or pebbles |
| `kit.roof3(P, color, x, y, z, w, d, rh, kind="gable"/"hip", yaw, oh, courses)` | a roof in three values with courses and a ridge line; turn the building a few degrees, or hip it, so the pitch shows |
| `kit.pyramid3`; `kit.timber_house(..., courses=n)` | a three-value pyramid cap; a timber house with a roof3 roof |
| `kit.faceted`, `kit.faceted_box`, `kit.faceted_mesa` | crisp walls and cut masses lit by where they turn |
| `kit.green_mountain(P, color, dark, rock_c, x, y, z0, rx, h, ...)` | a soft vegetated hill with ravines, outcrops, canopy, an optional crater; returns its Ground |
| `kit.basalt_columns(...)`, `kit.strata_cliff(P, colors, front, depth, z0, layers, ...)` | geology: a basalt column cliff; a bedded limestone cliff with joints |
| `kit.scaled_xyz(pt, (sx, sy, sz), origin, build)` | builds a block stretched in depth, so its plan reads from the low camera (the Star Fort's star) |
| `kit.street`, `kit.house`, `kit.stepped_gable_house`, `kit.church`, `kit.castle`, `kit.star_fort` | buildings. A street shares one grid: houses in one row turn alike (within 1 degree; the lint checks it) |
| `kit.city_tree(gt, gbark, gl, gdk, x, y, z, h, species="plane"/"linden")` | a street tree for a near frame: one crown mass with its lobes sunk behind it, a plane's mottled bark |
| `kit.silver_birch`, `kit.olive_tree`, `kit.crown_tree(..., kind="oak"/"lime"/"apple")`, `kit.scots_pine`, `kit.hawthorn`, `kit.snow_spruce` | the cloud workers' species (their requests): a forked birch with hanging masses, an olive with crossing stems and kinked limbs, a broadleaf whose shoots end in flattened masses, a pine of clumps on long limbs, a wind-shorn hawthorn, a spruce with a thin snow cap per tier |
| `kit.hedgerow`, `kit.field_wall`, `kit.wall_path`, `kit.crenels` | a hedgerow of wandering width with real gaps; a dry-stone field wall that follows a Ground in straight runs; one wall prism along a path; square merlons |
| `kit.mountain_range`, `kit.ridge_crest`; `kit.sarsen`; `kit.block_house`; `kit.cog_hull`; `kit.tunnel_portal` | a range as one terrain sheet with spurs, couloirs and snow down them; a rough standing stone; a crisp house with its door to one side and windows off its line; a cog's hull; a tunnel mouth in a bedded cutting |
| `kit.saucer_tower`, `kit.monorail`, `kit.boomerang_roof`, `kit.rocket_gantry` (`pal=kit.WF_CITY` or `kit.WF_MOON`) | item 15's World's Fair city and its Moon outpost: a saucer-topped tower on a stalk (lobby door, lift strip, glazed observation ring), a monorail beam on Y pylons with an optional train, a glazed pavilion under a boomerang roof, a finned rocket beside its lattice gantry with access arms and rails; each with a door, window row or rail for scale |

The sky and the light live in `scenes/skypaint.py` (pieces) and `scenes/skies.py` (the passed scenes' skies:
`polder`, `cove`, `iron`, `coast`; helpers `TONES_FAR`, `TONES_MID`, `TONES_NEAR`, `warm()`, `grey()`, `cu()`,
`streaks()`). See section 4.

## 4. Light, sky and colour

The toon materials are emission only: no lamp lights the scene. Light and shade are painted onto each strip's pixels by
its paint hook, after the render and the haze:

```python
def far_paint(arr, f, depth, normals):         # arr: the strip's RGBA floats; f: its frame
    arr = skypaint.sun_shade(arr, normals, kl=0.14, ks=0.26)      # forms lit from the sun at the side
    return skypaint.ground_light(arr, f, shadows=[(x, y, rx, ry), ...], lights=[(x, y, rx, ry)], top=150, bottom=1400,
                                 shade=0x34463A, sun=0xFFF2D8, ks=0.3, kl=0.16, seed=29, depth=depth)
far_paint.wants_depth = True                   # ask for the position pass
far_paint.wants_normals = True                 # ask for the normal pass
```

- **`ground_light` with `depth`** lays cloud shadows and sunlit patches on the ground plan, as (x, y) ellipses in lane
  lu. They follow the land, and a shadow on water becomes a long band. Without `depth` it works in screen space, and
  `columns=True` suits the mid strip.
- **`sun_shade(arr, normals, ...)`** lights faces turned to the sun and shades those turned away.
- **The sky** is painted under the back strip: `paint={"back": <design>}`. A design is a function
  `design(arr, f) -> arr`, built from these pieces:
  - `skypaint.Sky` methods: `wisp` (with `torn` and `thin_at`) for streaks and torn layers, `disc` for the sun, `veil`
    for haze, `cloud`;
  - cloud shapes: `heap` and `paint_heap` (cumulus with rounded bases), `bank`, `tower`, `base_band`;
  - the helpers in `skies.py` (`cu()`, `streaks()`).

  Copy a design from `skies.py` and change it. Put your new designs in your age's module, not in `skies.py`, so that
  parallel work does not collide.
- **Smoke columns** come from `skypaint.plume(...)` inside a paint hook. Their alpha is at most 0.5, they rise, bend
  downwind and merge into the sky.
- **Dark colours lift.** The haze, the faceted lift and the side light all lift dark colours. To make a hero's rock
  near-black, grade it in the paint hook with a mask from the position pass: the cove's `tc_far_paint` does this.
- **The colour rule:** at most 2% of a strip's pixels (3% of the thumbnail) may have a hue in a team band (350-81 or
  182-254 degrees) with saturation and value both over 40%. Backdrops stay desaturated; small accents are fine.

## 5. Budgets, checks and tags

- **Budgets per scene:** back 14 KB, far 38 KB, mid 48 KB, props 14 KB, thumb 8 KB, layers.json 3 KB, total 110 KB.
  `sizes.py` and the unit test enforce them. Over budget, lower the busiest strip's `quality` in steps of 4 (80 is
  still clean), or take out noise: high-frequency detail costs the most.
- **The lint** runs on every strip as it is built (`scenes/lint.py`) and prints `lint` lines. It checks:
  - a row of buildings whose yaws differ by more than 1 degree;
  - one build repeated 5 or more times at even steps;
  - things that float, are buried, or stand over nothing.

  A scene must render with no lint line. Scenes in `STRICT` fail the render on a lint error. Do not edit `lint.py`;
  list your clean scenes in your report and WORLD-D adds them to `STRICT`.
- **Tags for the HUD fit's guard:** in the builders, tag the scene's hero and the nearer pieces composed beside it.

  ```python
  st.mark("star fort", "landmark", lo, hi)     # the hero (lo/hi: opposite corners of its 3D box, lane lu)
  st.mark("stone pine", "near", lo, hi)        # a piece on a nearer strip that could slide in front of it
  ```

  `src/visuals/test/backdropFit.test.ts` fails when a landmark loses more than 12% of its visible box behind a nearer
  strip's near piece. It checks 844 x 390 and 812 x 375 at zoom 1, at the left base, mid lane and right base pans. Fix
  a failure by moving the near piece; never by moving the tag.
- **`checks.json`:** `tools/art/scene/install.py` rewrites your scenes' entries and keeps the others byte-identical.
  `sizes.py --write` rewrites the whole file; use it after a merge conflict in the file.

## 6. The loop for one scene

```bash
SC=medieval.classic                         # age.scene
P=../proof/$SC                              # proof folder, outside the repo
tools/art/scene/proof.sh $SC before $P      # once, before you change the scene
# edit art/blender/world/scenes/medieval.py, then:
tools/art/scene/render.sh ../render/m1 $SC  # Blender, about 1 minute a scene; read the lint and size lines
.venv-blender/bin/python tools/art/scene/install.py ../render/m1 $SC
.venv-blender/bin/python tools/art/scene/preview.py medieval/classic $P/preview.png   # a quick look, no browser
npx vitest run src/visuals/test/backdropFit.test.ts src/visuals/test/backdropScenes.test.ts
tools/art/scene/proof.sh $SC after $P       # the proof set and its boards
```

Iterate with render, install and preview. Make a proof set when the scene looks right. `proof.sh` serves the tree on
port 8211 (`tools/art/serveTree.mjs`) and writes these shots:
- `after_p844{L,M,R}_*.png`: phone 844 x 390 at DPR 2 with the HUD's insets, panned to the left base, the middle and
  the right base;
- `after_deskM_*.png`: desktop 1280 x 720;
- `after_lite_*_shot.png`: a real battle on Lite.

Then it builds these boards:

| board | shows |
|---|---|
| `board_hud_*` | the phone shots under the HUD's boxes |
| `board_1x_*` | the phone shots at the size a player sees |
| `board_value_*` | posterize-5 beside phone M and desktop |
| `board_pairs_*` | before beside after |
| `board_lite_*` | the Lite shot |

### The three self-checks before a proof is sent

1. **Posterize** (`board_value`): the hero carries the strongest contrast, and the ladder reads (near dark, far light,
   sky deeper above).
2. **1x phone crop** (`board_1x`): look at it at 100%. No lids (one-value roofs and slabs), no bead rows (anything
   round repeated in a line), nothing floating, nothing crooked.
3. **Tags:** the landmark and the near pieces are tagged, and the guard test passes.

### Judge at game scale, against the polder

Run `tools/art/scene/proof.sh gunpowder.windmill_polder after ../proof/polder` once, and keep its `board_1x` and
`board_value` open beside yours. Ask of your scene what REVIEW asks:
- Is it as specific as the polder?
- Does its light have a direction, and is its sky a real sky?
- Do the near plane and the hero carry the frame?
- Would anyone say "AI" on seeing it?

If yes to the last, it is not done.

## 7. Changing shared code

- **Your scene modules** are yours: `scenes/<age>.py` for your ages. Put new local helpers and sky designs there. In a
  module shared with another worker, change only your scenes' functions and constants: copy a shared helper under a
  new name rather than change it.
- **`kit.py` is shared by every scene, and WORLD-D owns it.**
  - Cloud workers do not edit it (`CLOUD_BRIEF.md`). A fix or a new piece goes in your age module as a local copy, with
    a request in `docs/requests/world56-<w>-<topic>.md` (what, why, the code, the scenes using it); WORLD-D folds it in.
  - WORLD-D may add a function, or an opt-in parameter whose default keeps the old behaviour. To change what an
    existing function draws, WORLD-D re-renders its callers, which must be byte-identical unless they are the scenes
    being reworked. Find the callers with `grep -n "kit.<name>(" art/blender/world/scenes/*.py`.
- **Never change these:**
  - `ageborn_art/geometry.py`, `ageborn_art/materials.py`, `scenes/common.py`, `scenes/skypaint.py`, `scenes/lint.py`,
    `scenes/sizes.py`, `backdrop.py`;
  - the passed scenes' skies in `skies.py`;
  - anything in `src/`.

  If one of them needs a change, write a request in `docs/requests/item56-<topic>.md` (what, why, the exact diff) and
  work around it.
- **`grounds.py`:** only your own arena's `decor_<arena>` function, with byte-identical proof of the other seven
  arenas. Render them with `render.sh ../g tar_pits,frostfang,...` before and after and `cmp`.
- **Never change** `package.json` or the lockfile.
