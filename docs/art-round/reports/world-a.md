# Track WORLD-A report: Stone and Bronze world, part 2 (the redo)

Brief: `docs/art-round/world-a.md`; shared rules: `docs/art-round/COMMON.md`. Worktree `S/wt-world-a` (branch
`world-a`), scratch `S/world-a/`, lock tag `WORLD-A`, ports 8167-8169, `AGEBORN_LOOK_REF=9183c2c`.
S = `/tmp/claude-0/s/448263306536/scratchpad`.

## State (keep current: restarts are frequent)

| Milestone | State | Commit |
|---|---|---|
| 1. Stone base S2 | done, installed | 29fafd4 |
| 2. The 22 decorations | done, installed, atlas rebuilt | (this commit) |
| 3. The Stone base skins | not started | - |
| 4. The Bronze base skins | not started | - |
| 5. The scene birds and Glacier Valley | `fauna.bird_v` and the bands in the scripts (WIP), not rendered | - |
| 6. The code flocks (`silhouettes.ts`) | not started | - |
| 7. The wave's evidence (`tools/art/scenarios/wa-world-2.json`, scores) | not started | - |

Long jobs and where they log: `S/world-a/logs/` (one log per render). Look-dev tools (not committed):
`S/world-a/tools/wprev.py` (renders a subset of one world item's clips, no install, no checks),
`gview.py` and `scene.py` (game-scale views: the composed item at 1.83 device px per lu, bilinear as the game draws
it, a base with turrets on its mounts, x3 crops), `vis_map.py` (which boulder of the Stone base is front-most where,
with the turret boxes), `overlay.py`.

## 1. The Stone base, S2 of the part 1 review

The ask: the base's ledges carry dash-like marks that read as stitching or dashes at game scale; calm them into S1's
broad strata language (uneven strata 4-12 lu, no fine breakup, a clear lit top and a dark underside), held to 3.8 in
spirit; mounts, flags, lights, horn and the collapse kit exactly as they are.

What read as dashes (`S/world-a/ld/base0_now_x3.png`, `base0_scene.png`): the rows of small ledge stones 4-12 lu long
(`_ledges`, world wave A), the shipped flat dark stones on the foot, the small light chips and the moss tufts.

The change: those four go; in their place twelve long strata bands (`_strata`) laid along the boulders' faces (the foot
4, the lobe 2, the body left of mount 1 2, the summit's lower left 2, the gate stack 2), 6-12 lu thick and uneven
(thickness varies along each band by 16% and between bands; gaps of 8-27 lu), standing 1.7-2.5 lu proud along the view
ray, so the silhouette cannot change. Each band's cross-section rises steeply to its crest (the planes that face up
take the top light: a lit top) and falls back to the rock over its lower 55% (past the terminator into the core
shadow: a dark underside). Bands pinch out at their ends, where the boulder turns away from the view and at the
turret boxes (nothing on the rock there), and each is cast on its own boulder, so a boulder in front hides it. The big
cracks and the stones in the grass stay. (Two bugs on the way: the rock's bmesh normals are zero until computed and
wound inward until `Geo.mesh()`, so the first two look-dev renders had no bands at all.)

Checks against 9183c2c (look_world, all pass): sheet pixels 1.0; contract and the mounts' anchors exact; visible
team 6.60% (6.55); no frame lost team; orange 0.8% / 6.83% (0.8 / 6.77, +0.06); footprint identical to the shipped
base (x0 -178.54, x1 28.29, top 301.46, the columns at +20 and +44 lu), so the skins' footprint test is untouched.
Metrics at rest: flat 0.388 -> 0.356, micro 2.65 -> 2.83, edge 0.326 -> 0.346, highlight 0.013 -> 0.013 (still
under the base floors, which reward fine texture: COMMON lesson 6). Collapse kit, flags, lights, smoke and horn
unchanged (not re-rendered / contract-equal). Tests: tests/integrity + src/visuals 59 files, 3912 passed; typecheck
and lint clean.

My scores (shipped part 1 -> S2): SS 3.6 -> 3.8, MAT 3.2 -> 3.6, SHD 3.7 -> 3.9, OUT 3.8 -> 3.8, READ 3.7 -> 4.0,
MOT 3.5 -> 3.5 (mean 3.58 -> 3.77). What holds it back: the strata stop at the turret boxes by design, so the
right half reads plainer than the left.

Evidence (game scale, 1.83 device px per lu, with Stone turrets on the mounts): `S/world-a/ld/s2d_scene.png`
(shipped beside S2), `s2d_crumble.png` (crumble 1-3), `s2c_x3.png` (x3), `base0_now_x3.png` (the dashes before).

## 2. The 22 decorations

The pilot review's S2 for every prop: a new shape of 4 lu or more with a clear value step at about 50 px. Rendered
with `S/world-a/tools/wbatch.py` (all 24 in one Blender run, 21 s), installed, and checked with
`look_world.py <all 24 sheets> --ref 9183c2c`: all 24 pass (contract with the glow, glint and shadow points, pixels
0.71-1.0 of the shipped sheets, colour, team per frame and visible). Customize atlas (`thumbs.webp`) 89,620 B of
92,160 at quality 90. Measured in `S/world-a/meas/deco2_lookworld.json`.

| Prop | New shape | Lifts | Visible team (shipped) | My mean, before -> after |
|---|---|---|---|---|
| Fern | two pale toadstools on the mound's front (caps 7 and 5 lu) | yes | - | 2.9 -> 3.6 |
| Lion Statue | the mane 18 levels darker; a carved ball (6 lu) under the near paw | yes | - | 2.8 -> 3.6 |
| Knight Statue | a team-dark tabard over the torso | yes | 18.5% (10.4) | 3.0 -> 3.7 |
| Wise Owl | a gilt nameplate (9 x 3.4 lu) on the dark plinth | yes | - | 3.1 -> 3.6 |
| Star Walker | a pale lilac ringed planet (5.6 lu) on the plinth's corner | no (small team zone) | 12.57% (12.72) | 3.2 -> 3.4 |
| Hide Banner | a cairn of pale flat stones at the pole's foot | no (team banner) | 4.17% (4.25) | 3.0 -> 3.2 |
| Royal Standard | the foot in two steps, light on dark (in the shipped outline) | no (team banner) | 47.74% (47.82) | 3.1 -> 3.2 |
| Regiment Colours | a pale stone step and an iron collar on the foot (no wider) | no (team banner) | 51.64% (51.89) | 3.1 -> 3.2 |
| Neon Banner | a mint display across the foot's front face (inside its outline) | no (team banner) | 67.26% (67.26) | 3.2 -> 3.3 |
| Iron Brazier | a pale hearth stone (26 lu) under the feet | yes | - | 3.0 -> 3.7 |
| Gas Lamp | a cream enamel street sign (5.4 x 3.8 lu) hung from the ladder bar | yes | - | 3.0 -> 3.5 |
| Plasma Brazier | a chrome collar (8.6 x 3.6 lu) with a mint slot on the pedestal | yes | - | 3.1 -> 3.5 |
| Mammoth Tusks | the crossed tips bound in a dark leather knot (6 x 4 lu) | no (small team zone) | 10.62% (10.75) | 3.0 -> 3.3 |
| Knight Helm | a heater shield on the stand's post, its face in the side's colour | no (small team zone) | 30.56% (19.96) | 3.1 -> 3.5 |
| Golden Cup | a green laurel wreath round the bowl's foot | yes | - | 3.0 -> 3.5 |
| Star Trophy | a cream crescent moon (6.6 lu) riding the orbit ring | yes | - | 3.1 -> 3.6 |
| Shield Rack | a steel kettle helmet (6.6 lu) on the right post | no (small team zone) | 12.18% (12.42) | 3.1 -> 3.3 |
| Olive Tree | a pale clay amphora (5 x 9 lu) at the trunk's foot | yes | - | 2.9 -> 3.6 |
| Topiary | a white dove (6.5 lu) on the lower ball's shoulder | yes | - | 2.8 -> 3.5 |
| Potted Cactus | a pup cactus (5 lu) beside the column | yes | - | 3.0 -> 3.5 |
| Bonsai | a pale scholar's stone (4.6 x 8 lu) with a dark hole, in the tray | yes | - | 3.0 -> 3.6 |
| Crystal Flower | three crystal shards (5-8 lu) from the pot's rim | yes | - | 3.0 -> 3.5 |

Lessons (also in the world README): on a prop whose team zone is small or a banner, every lu of new non-team
silhouette lowers the visible team share (the Royal Standard allows about 5 lu2 inside the 0.3-point tolerance), so
the new shape goes inside the existing outline (a foot in two steps, a display on the foot's face), or carries team
itself (the Knight Helm's shield face). A team part on a prop whose body frame had none adds a body team frame and grew
the Royal Standard's sheet by 11%. A new palette colour can push an existing dark part's PNG8 entries over the colour
rule's 40% saturation (the Royal Standard's pole, +6.5 points with a grey plinth).

Evidence: `S/world-a/ld/deco1_grid_a.png`, `deco1_grid_b.png` (all 22, shipped beside after, game scale x2),
`deco2_grid.png` (the second pass), `S/world-a/renders/deco1/deco-thumbs-preview.png` (the atlas).
