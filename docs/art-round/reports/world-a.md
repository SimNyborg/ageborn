# Track WORLD-A report: Stone and Bronze world, part 2 (the redo)

Brief: `docs/art-round/world-a.md`; shared rules: `docs/art-round/COMMON.md`. Worktree `S/wt-world-a` (branch
`world-a`), scratch `S/world-a/`, lock tag `WORLD-A`, ports 8167-8169, `AGEBORN_LOOK_REF=9183c2c`.
S = `/tmp/claude-0/s/448263306536/scratchpad`.

## State (keep current: restarts are frequent)

| Milestone | State | Commit |
|---|---|---|
| 1. Stone base S2 | done, installed | 29fafd4 |
| 2. The 22 decorations | done, installed, atlas rebuilt | ef86ffe |
| 3. The Stone base skins | done, installed with kits and thumbnails | ee1cf34 |
| 4. The Bronze base skins | done, installed with kits and thumbnails | 7602333 |
| 5. The scene birds and Glacier Valley | rendered and installed (five scenes), checks.json green, frame time measured; captures running | - |
| 6. The code flocks (`silhouettes.ts`) | paths generated (`S/world-a/flocks/gen.py`), tests pass; captures running (a base framing: the default one shows no sky) | - |
| 7. The wave's evidence (`tools/art/scenarios/wa-world-2.json`, scores) | scenario files written (`wa-world-2.json`, `wa-world-2-screens.json`) | - |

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

## 3. The Stone base skins (Mossy Den, Frost Cave, Mammoth Bone Lodge)

Each opted into the standard (`look_world.opt_in` at the end of `base_skins_stone.py`) with the Cave Hold's light
structure (a lit top, a dark core shadow) and the finish highlight at 1.6 (team-safe, COMMON lesson 1). The large
surfaces take no material kind: a first render gave the stump's bark wood grain and the lodge's hide dome blotches, and
at 1.025 px/lu drawn 1.79x both turned to grain that washed out the bark ridges (`S/world-a/ld/sk_mossy_x3.png`,
`sk_bone_x3.png`); the second render keeps kinds on the small parts only (moss and fern clumps, bone pores, wood on
poles and racks, ice and crystals as glass). The Frost Cave gets the Cave Hold's strata (now `kit_wa.strata`, shared;
the base re-renders identically, raw frames compared) in place of its rows of dark flat stones. The skins' own collapse
kits take the standard too (`base_collapse.WA_KIT_KINDS`, with the kits' own lighter line), and the Mossy Den kit's moss
is a few degrees greener (lifted, its tones drifted into the colour rule's yellow band on the glowing-mushroom piece).

| Skin | Sheet | Visible team (shipped) | Orange c0 / c3 (shipped) | flat / micro / edge / highlight (shipped) | My mean |
|---|---|---|---|---|---|
| Frost Cave | 48.0 KB (55.9), pixels 0.84 | 7.84% (7.74) | 0.6 / 1.98 (0.83 / 2.18) | 0.353 / 2.59 / 0.410 / 0.022 (0.443 / 2.37 / 0.331 / 0.007) | 3.2 -> 3.6 |
| Mossy Den | 61.6 KB (50.6), pixels 0.91 | 10.20% (10.24) | 0.07 / 1.57 (0.42 / 2.01) | 0.270 / 3.60 / 0.303 / 0.011 (0.407 / 2.95 / 0.236 / 0.004) | 3.3 -> 3.6 |
| Mammoth Bone Lodge | 87.4 KB (49.4), pixels 0.90 | 14.55% (14.57) | 0.54 / 1.06 (0.63 / 1.15) | 0.200 / 3.66 / 0.556 / 0.031 (0.268 / 3.53 / 0.485 / 0.010) | 3.4 -> 3.7 |

Kits: pixels 0.91-0.92, 9.3-11.0 KB (15 KB budget), colour and team pass. Footprints identical to the shipped skins
(the skins' test: width 0.019 / 0.024 / 0.047 of the standard base, the gate edge, the +20 and +44 columns, team at
crumble 0 and 3). Thumbnail atlas 63.9 KB of 70 (quality 80). `cosmetics.bases.test.ts`: the skin sheet budget 70 ->
100 KB (the orchestrator's approval of 2026-11-17; the Bone Lodge is 87.4 KB). tests/integrity + src/visuals: 3912
passed; typecheck and lint clean.

Evidence: `S/world-a/ld/sk_frost_ba.png`, `sk_mossy_ba.png`, `sk_bone_ba.png` (shipped beside after at game scale,
with Stone turrets), `sk2_x3.png` (x3 after the second render), `S/world-a/renders/thumbs1/thumbs-2x.png`.

## 4. The Bronze base skins (Gilded Ziggurat, Acropolis Temple, Colossus Lighthouse)

Opted in like the Stone skins, with the Ziggurat's gentle top light on light stone (top 0.14, core 0.40, shadow 0.76)
and the finish highlight 1.6; large surfaces (sandstone, marble, limestone, sea stone, terracotta, cloth, team cloth)
take no kind, small parts take theirs (gold and bronze accents, verdigris, wood, pots, leaves). The standard's
saturation clamp (non-accent colours in the team bands at most 0.38) dulls the Ziggurat's terracotta runner and
inlays a little, and the orange check falls from 13.47% to 4.89% at crumble 0.

| Skin | Sheet | Visible team (shipped) | Orange c0 / c3 (shipped) | flat / micro / edge / highlight (shipped) | My mean |
|---|---|---|---|---|---|
| Gilded Ziggurat | 78.3 KB, pixels 0.87 | 8.12% (8.14) | 4.89 / 5.75 (13.47 / 13.39) | 0.172 / 4.05 / 0.539 / 0.031 (0.248 / 3.82 / 0.450 / 0.011) | 3.4 -> 3.7 |
| Acropolis Temple | 79.1 KB, pixels 0.85 | 6.20% (6.21) | 0.45 / 0.96 (0.48 / 1.20) | 0.316 / 2.88 / 0.429 / 0.020 (0.376 / 2.94 / 0.350 / 0.005) | 3.4 -> 3.6 |
| Colossus Lighthouse | 45.7 KB, pixels 0.93 | 7.38% (7.40) | 0.76 / 1.47 (0.88 / 1.52) | 0.199 / 3.93 / 0.516 / 0.018 (0.251 / 3.89 / 0.414 / 0.005) | 3.5 -> 3.7 |

Kits: the Ziggurat's (no core shadow on its gold bits: darkened in linear light, the gold's sRGB saturation rose past
the colour rule's 40% on the small gold piece) and the Acropolis's take the standard (pixels 0.89 and 0.94, 9.9 and
9.6 KB). The Colossus Lighthouse's kit keeps its shipped look: lifted, its bronze helm, shield and lantern pieces rose
2-3 points over the colour rule's share on every try, and the kit shows only while the base falls. Footprints identical
to the shipped skins. Thumbnail atlas 64.4 KB of 70. tests/integrity + src/visuals: 3912 passed; typecheck and lint
clean.

Evidence: `S/world-a/ld/bk_zig_ba.png`, `bk_acro_colo_ba.png` (shipped beside after at game scale, with Bronze
turrets), `S/world-a/renders/thumbs2/thumbs-2x.png`.
