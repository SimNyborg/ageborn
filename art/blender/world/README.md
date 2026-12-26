# World art: turrets and bases (3D sprite sheets)

The same pipeline as the units (`../README.md`, `ageborn_art`), applied to the 20 turrets
(DESIGN A5) and the 5 age bases (A11). Nothing in `ageborn_art` was changed; `common.py` adds the
world-specific helpers and contracts on top.

## Run

From the repository root, with the bpy venv (Python 3.11, bpy 5.0.1):

```sh
# everything (about 4 min on 2 threads), installs PNG + JSON into public/art
<venv>/bin/python art/blender/world/render_world.py --out /tmp/world-art

# a few visuals, no install, no GIF previews
<venv>/bin/python art/blender/world/render_world.py --out /tmp/world-art \
    --only base.stone,turret.rock_tosser --no-install --no-previews

# review sheet from the packed atlases only: every base at crumble 0-3 with Treasury 0-3,
# flags and the age's turrets standing on the four mounts (red dots), plus a mirrored copy
<venv>/bin/python art/blender/world/compose.py /tmp/world-art /tmp/world-art/review.png
```

Sheets use the unit v3 settings (same outline width and colour, pixel filter, light and shadow
step as the units): frames render at 2.46 px/lu and are downsampled 2:1 to the shipped 1.23 px/lu
sheet. Turrets render 1.7x their authored size (capped at about 72 lu tall, `TURRET_SCALE`). Installed files:
`public/art/turrets/<age>/<slug>.{png,json}` and `public/art/bases/<age>.{png,json}`
(about 0.95 MB in total). The game's entries are in `src/visuals/manifest.world.ts`.

## Files

| File | What |
|---|---|
| `common.py` | geometry helpers (bevelled cylinders, rounded boxes, lumpy rocks, rope, crenels), the waving flag, cracks, rubble, torches, windows, `place()` / `project()` (inverse camera projection), and the turret and base module factories |
| `turrets_<age>.py` | four turrets each (`TURRETS`) |
| `base_<age>.py` | the base (`MODULE`): Cave Hold, Keep, Star Fort, Bunker, Spire |
| `render_world.py` | renders, packs and installs |
| `base_collapse.py`, `render_collapse.py` | the bases' collapse kits (debris, heaps, banner scrap) and their render and install |
| `compose.py` | review sheets built from the atlases |
| `base_skins_<age>.py` | the base skin models of each age (`base.<age>@<skin>`): the round 1-2 conversions and the round 3 models |
| `base_thumbs.py` | the base skin thumbnail atlas (`public/art/bases/skins/thumbs.{webp,json}`: every model on a strip of its age's classic scene, 128 px cells, at most 70 KB) and, with `--decorations`, the decorations' HD atlas; pure PIL |
| `decorations.py` | the 24 base decorations as props on the base pipeline (see Decorations) |
| `backdrop.py` | renders the backdrop scenes (layer format 2) and the arena grounds and installs them (see Backdrops and grounds) |
| `scenes/<age>.py` | each age's scenes: `SCENES = {"classic": Scene(...), "<id>": Scene(...)}` with their strip builders, props and sky |
| `scenes/kit.py` | shared scene builders: peaks, hills, ridges, lofts (glaciers, snowfields), buttes, kopjes, sweeps; buildings (castle, timber house, stepped-gable house, church, star fort, setback tower, warehouse, water tower, windmill tower, stone lighthouse, spire, sky arch); trees and palms (pine, spruce, birch, cypress, olive, acacia, baobab); `Parts` (geometry grouped by material) and `StaticRig` (a `fauna` model drawn as static geometry) |
| `scenes/fauna.py` | animals, vehicles, ships and aircraft for props (deer, sabretooth, birds, chariot, wooden horse, cogs, frigates, barges, trains, airships, patrol boats, windmill sails, turbine rotors, drones), with their poses; painted (numpy) props such as the dust devil |
| `scenes/common.py` | `Scene`, the stage and toon render, the finish (desaturate and haze, `LOOK`), the props atlas, the thumbnail and the `layers.json` writer |
| `scenes/grounds.py` | the arena grounds |
| `scenes/sizes.py`, `scenes/checks.json` | the size budget and colour-rule report of the installed scenes; `--write` records it for the unit test |

## Turret contract

Joints `all` > `mount` (static footing) and `head` (at the pivot; rotating parts). Clips:

| Clip | Frames | Content |
|---|---|---|
| `mount` | 1 | the footing only (head hidden) |
| `idle` | 4, ping-pong | the head only |
| `fire` | 5 | the head only; frame 1 is the shot (flash shown); `anchorsLu.muzzle` per frame |
| `build` | 4 | whole turret: falling stretch, landing squash, rebound, settle |
| `destroyed` | 3 | whole turret: the head tips off, the footing sags |

`meta.ageborn.pivotLu` is the head's pivot in screen lu (y up); `aimLimits` are the aim range.
The game draws `mount`, then the head rotated about the pivot (`AtlasTurretView`).

## Base contract

| Clip | Frames | Content |
|---|---|---|
| `body` | 4 | the base at crumble stage 0-3 (flags and Treasury hidden) |
| `flagA`, `flagB` | 4, loop | one waving flag each (`meta.ageborn.flags`: `crumbleMax`, `z` front or back) |
| `treasury` | 3 | Treasury props for levels 1-3 (cumulative) |

`mountsLu` are `BASE_MOUNTS` (common.py; the same four points in every age, mirrored in
`WORLD_BASE_MOUNTS_LU` in `src/visuals/manifest.world.ts`): a zig-zag over the base's full height,
about 80 lu apart. Every base models a real platform there (`platform()`: rock shelves, corbelled
balconies, timber hoardings, bastion gun platforms, sandbag pits, hover discs) with `place()` so the
top lands exactly on the point; each body frame exports `mount0..3` trackers that a unit test
compares, and `AtlasBaseView.mountPoints()` returns `mountsLu`. `lightsLu` (torch and window glow), `smokeLu`
(damage smoke from a crumble stage) and `hornLu` drive code motion in `AtlasBaseView`.

### Base `prop` loops (round 3)

A base or skin module can animate a part of itself with `base_module(props=[prop_loop(...)])`. Each loop is one clip
`<name>` (plus `<name>_team`, 1 x 1 when empty); the body, flag and treasury clips hide every prop joint, and
`meta.ageborn.props` lists `{clip, crumbleMin, crumbleMax, z, holdFrame, anchorLu, alpha?}`. The game draws back and
front prop pairs from a seeded phase by render time, holds `holdFrame` under Reduce motion, hides a loop outside its
crumble range and hands it to the collapse (it rides its chunk and fades out); the menus' portraits and
`base_thumbs.py` draw it at the held step.
- `prop_loop(name, joints, frames, pose, ms, crumble, z, hold, anchor, occlude, sequence, alpha, outline)`: `joints`
  are joints made under `root` in `build()`; `pose(f)` returns the pose of unique frame f; `ms` and `sequence` set the
  timing; `crumble` is the (min, max) stage range it shows in; `z` front or back of the body; `hold` the step shown
  under Reduce motion; `anchor` the character-space point it rides in the collapse.
- The clip renders the prop alone (the body hidden). For a loop that passes behind the body, `occlude=["body"]` renders
  those joints as a Cycles holdout (cut-out, no AO), so the frame can be drawn over the body; slivers the cut leaves
  are dropped before the outline.
- `outline` gives the clip its own outer outline (`"none"` for light or for small parts that keep only their part
  outlines); otherwise the base's.
- Keep every frame an exact loop (build repeated elements at the origin and place them with one rigid transform per
  step) and the prop clear of the turret boxes (each turret stands about 45 lu either side of its mount and 75 lu up).
- Examples: Crystal Spire's six orbiting shards and Nebula Ark's light streaks (12 x 130 ms), the round 3 models'
  torches, sails, chimes, gears, dish and turbines.

### The round 3 skin models

Thirteen new models live beside the conversions in `base_skins_<age>.py` (Mammoth Bone Lodge; Acropolis Temple,
Colossus Lighthouse; Wyrm-Coil Keep; Windmill Redoubt, Galleon Bastion; Rail Depot, Clocktower Works; Jungle Outpost,
Arctic Radar Station; Bio-Dome Arcology; Asteroid Citadel, Solar Sail Ark), each with its own collapse kit in
`base_collapse.py` (`SKIN_P`, `kit_<skin>`, `<skin>_extras`, `SKIN_KITS`). Render one with
`render_world.py --out <dir> --only base.<age>@<skin> --no-install --no-previews`, check it against the standard
base (footprint, height band, gate and dressing-anchor columns, team share at crumble 0 and 3, the orange share for
the blue side, mounts at every crumble stage), then install the sheet and `render_collapse.py --skins <skin>`, and
rebuild the thumbnail atlas (`base_thumbs.py`).
- **Footprint under the yaw.** Screen x is about 0.978 x + 0.208 y: a box's back corners land further right, its
  front corners further left. Keep the lane end of deep halls and hulls short (Clocktower Works' hall stops at x 10,
  Colossus Lighthouse's quay at x 12), far-side props and rocks inside x of about -165, and rubble piles inside the
  footprint; a part that tilts at 25% leans away from the gate (Rail Depot's tank), so the +20 lu column stays clear.
- **Orange check.** Hue 10-45 degrees with saturation and value of 45% or more reads as the orange team: keep brick,
  terracotta, bronze and gold in large areas under 45% saturation (Windmill Redoubt's brick, Solar Sail Ark's pale
  gold ribs, the `bronze` finish on Colossus Lighthouse's guardian); full gold only on small accents (a hoard, finials).
- **Team share.** A model must keep at least the standard's team share minus 3 points at crumble 0 and 3: give it
  large team areas that survive the damage (Solar Sail Ark's team petals and hull band, Asteroid Citadel's stump keeps
  a team band, a torn banner hangs at 0.8 of its size rather than vanishing).
- **A still prop.** A big detail that never changes across the crumble stages can be a one-frame prop
  (`prop_loop(name, [joint], 1, lambda f: {}, sequence=[0, 0, 0, 0], occlude=["body"])`): the sheet stores it once
  instead of in all four body frames, and the collapse fades it away (Wyrm-Coil Keep's dragon). Things in front of it
  in depth (the hoard in front of the tail) cut it through the holdout.
- **A placed aura.** A Legendary model whose white aura belongs to one spot sets `extra_meta["auraLu"]` (screen lu
  from the feet and a radius, `project()` of a character-space point): the lane draws a round halo there that
  flickers with its fire (Colossus Lighthouse's torch); `baseSkinAuraSpot` gives the screens the same spot (as
  fractions of the base picture, measured with `basePortraitSpot` on the installed sheet; a test holds them equal).
  The lane draws the aura and every ambient mote with normal blending (an additive one between the shadow and the
  body broke the base's draw batch; round 3 frame time).
- **Ambient kinds.** `ambient_lu` takes `birds` (gliding birds; a white `color` for gulls) and `rings` (smoke rings,
  the dragon's nostrils) besides the round-2 kinds. The game bakes each mote kind and colour once to a small sprite.
- **Phone framing.** In battle on a phone (844x390) the camera shows a base up to about z 280 lu and the HUD covers
  the corners above about z 235: keep what identifies a model below that (the crown is seen on desktop, VS, Home and
  in Customize; `docs/requests/item38-phone-base-headroom.md` asks item 38 for more headroom).

## Decorations (round 3)

`decorations.py` builds the 24 decorations as props on the base pipeline (toon light, colour-matched outline and rim,
about 55 lu tall; a `_team` twin where the design has team parts). `render_world.py --only 'decoration.*'` installs
`public/art/cosmetics/decorations/<id>.{png,json}` (2.9-9.3 KB a prop with its JSON, about 105 KB for all 24); `--deco-thumbs` (or
`base_thumbs.py --decorations <render out dir>`) builds the HD Customize atlas (2.46 px/lu, `thumbs.{webp,json}`, at
most 90 KB) from the HD sheets. Banners carry a 4-frame `loop` clip (its own outline via `LOOP_OUTLINE`); braziers
export a glow point (`meta.ageborn.glow`) for the code flicker. The game loads only the equipped props (three a
side), shows the SVG bake until a prop arrives and then cross-fades; every prop topples in the collapse.

## Collapse kits (DESIGN A11 Base collapse, B5)

```sh
# all 8 ages (a few seconds each on 2 threads), installs public/art/bases/<age>.collapse.{png,json}
<venv>/bin/python art/blender/world/render_collapse.py --out /tmp/collapse-kits [--only stone,medieval] [--no-install]
```

A destroyed base is cut into its big tumbling pieces at runtime from its own frame
(`src/visuals/adapters/world/collapse`), so skins and crumble stages collapse as themselves. The kit
adds what a frame cannot: small solid debris with real shading, two rubble heaps for the ruin and a
team-coloured banner scrap, in the age's materials (`base_collapse.py`; same look, light and
1.23 px/lu sheet as the bases, about 15 KB per age). Frame names start with `<age>_kit_` so they
never collide with the base sheet in Pixi's texture cache, and `meta.ageborn.kind` is
`baseCollapseKit`.

| Clip | Frames | Content |
|---|---|---|
| `piece` | 8 | one debris piece each, centred on the anchor (the game spins them about it) |
| `heap` | 2 | a wide and a narrow rubble heap (the game seats the bottom edge on the ground) |
| `rag` (+ `rag_team`) | 1 | a torn banner scrap; the team layer is tinted |

The kit is the `collapse` clip of each `base.<age>` manifest entry (`baseCollapseSource`,
`WORLD_BASE_COLLAPSE_KITS`) and loads once that base reaches crumble stage 2; code-drawn rocks stand
in until it arrives.

## Colours

Turrets follow the A11 colour rule except the team layer; saturated accents (brass, bees, beaks,
magenta energy) stay small. Bases are exempt (A11) and carry large team areas: banners, roofs,
domes, stripes and flags.

## Detail standard (art round, world wave A)

Every world sprite item goes through `pipeline.run_unit`, so the units' detail standard (`../README.md`, "Detail
standard": the lifts L1, L2, L3 and L5, `MATERIAL_KINDS`, `LOOK_HIGHLIGHT`, `LOOK_SHADE`, `LOOK_RIM`, two-tone team
parts through `look.team_part`) applies to world items too. Several items share a module, so the opt-in is per item:
`look_world.opt_in(ITEM, {hex: kind, ..., "team": kind}, highlight=..., shade=...)` on the item's namespace (a
turret, base, skin, fort, decoration or kit module from its factory). It also sets three knobs that `look.py` reads
for world items only:

- `LOOK_HEIGHT_LU`: a turret's dirt bands in its authored lu (its parts are built at authored size and scaled by
  `TURRET_SCALE` at the `all` joint, while `HEIGHT_LU` is the rendered height);
- `LOOK_OUTLINE`: a decoration keeps its thinner prop line (`PROP_OUTLINE`) with outline v4's inner cover; a base
  keeps the v3 line's outer width (2.5 px) with v4's colour and inner cover, because the base skins' footprint test
  (`cosmetics.bases.test.ts`) measures the standard base's silhouette and v4's 2.3 px pulls it in by a pixel;
- `LOOK_CHECKS`: `look_world.checks` replaces the unit checks (a turret's team zone is a pennant or a band, bases are
  outside the A11 colour rule, and the reference is the installed world sheet, not `public/art/units`).

Items without the opt-in render exactly as before (proved byte for byte on a turret, a fort, a base, a decoration and a
scene). Render with `AGEBORN_LOOK_REF=<the wave's base commit>` so a re-render is measured against the shipped sheet.

**The checks** (`look_world.checks`; a hard failure stops the install like a unit's `LookCheckError`):
- contract: the same clips (frames, sequence, durations, impact, loop), canvas, feet and contract meta (pivot, aim
  limits, mounts, flags, lights, smoke, horn, props, glow, shadow, the fort keys) as the installed sheet; per-frame
  anchors (the turret's muzzle, the base's mounts) within 0.05 lu;
- pixels: the 1x sheet (and a fort's HD sheet, which the game loads on dense screens) within +2% of the installed one;
- colour: turrets the A11 rule at most 10% on the RGBA frames and the encoded sheet; bases, skins, forts, decorations
  and kits no frame worse than the installed one (+0.5 points);
- team: no frame's team share more than 0.5 points below the installed frame's, and the composed item's visible team
  share not below the installed one's;
- orange: bases and skins, the blue side's orange-reading share (the orange check above) not above the installed one's;
- metrics (soft, reported): the composed item at game scale against its class's floors.
`<venv>/bin/python art/blender/world/look_world.py <installed sheets...> --ref <commit>` runs the same comparison on
installed sheets (a fort after `finish_meta`, or the gate's numbers for a set), with no Blender.

**Floors per class** (`look_world.FLOORS`; `look2d.game_metrics` on the composed item at rest: a turret's mount with its
head, a base's body with its flags and props at their hold frame, a fort's body with its crew front and flag, a
decoration's body with its loop; and as a mean over the clip's steps). The audit gives world items no numbers ("at the
sheet's density"), so the war machines' row (flat 0.30, micro 3.4, edge 0.45, highlight 0.06 on the HD sheet) is carried
to each world density by what the density alone does to 16 detailed war machines (Bronze to Modern; their idle 0 on the
HD sheet, on the 1x sheet, and box-resized to 1.025 px/lu): near the floor, a softer upscaled sheet has fewer
perfectly flat pixels and more small gradients and loses its small highlights (flat -0.06 / -0.09, micro +0.45 / +0.6,
edge -0.01, highlight x0.44 / x0.37 at 1.23 / 1.025 px/lu).

| Class | Sheet the game draws | flat <= | micro >= | edge >= | highlight >= |
|---|---|---|---|---|---|
| Turrets | 1x, 1.23 px/lu, drawn 1.49x at DPR 2 | 0.25 | 3.85 | 0.44 | 0.026 |
| Decorations | 1x in battle (HD in Customize) | 0.25 | 3.85 | 0.44 | 0.026 |
| Bases and base skins | 1x, 1.025 px/lu, drawn 1.79x | 0.22 | 4.0 | 0.44 | 0.022 |
| Forts | HD, 2.46 px/lu, drawn 0.74x | 0.30 | 3.4 | 0.45 | 0.06 |
| The world HD tier's sheets (reported by `check_hd`) | HD on dense screens: bases 2.05 px/lu drawn 0.89x, turrets and decorations 2.46 drawn 0.74x | 0.30 | 3.4 | 0.45 | 0.06 |

Decorations are small (60-70 sheet px tall), so their flat, micro and edge are size-dominated and mostly met already;
the rubric (three secondary shapes of at least 3 lu, a two-tone material, a clear top rim) is their real bar.

**What wave A taught (parts 1 and 2):**
- *Team highlight.* A team-heavy item takes `highlight` at most 1.6: `TEAM_HIGHLIGHT_ALPHA` 0.3 times a highlight
  above 0.5 breaks the team-share cut.
- *Team share is a fraction of the silhouette.* On a prop whose team zone is small (a disc, a badge, a plume, a kite
  shield) or a team banner, every lu2 of new non-team silhouette lowers the visible share (the Royal Standard has about
  5 lu2 inside the 0.3-point tolerance), and the lifts cost such props 1.6-2.5 points. Put the new shape inside the
  existing outline (a foot in two steps, a display on the foot's face) or give it team area (the Knight Helm's shield
  face, the Knight Statue's team-dark tabard). A team part on a body frame that had none adds a body team frame: it grew
  the Royal Standard's sheet by 11%.
- *Pay for the lifts with team area* (part 2, job 2): a new shape in the side's colour, or in the team-dark tone, keeps
  a small team zone's share while the prop takes the lifts (the hide banner's dyed strip, the royal standard's arms on
  its pedestal, the regiment's drum, the neon banner's display and team-dark pedestal top, the tusks' team-dark knot
  and lashings, the rack's plume, the astronaut's arm bands and knee rings). A team part on a body frame that had none
  costs little when the opt-in's maxrects packer repacks the sheet (the royal standard went from 128 x 184 to 192 x 104).
- *A banner's cloth keeps the shipped inner cover.* Outline v4 fades only the sprite's outermost 0.287 px under the
  line where the shipped prop line faded 0.9 px (`config.OUTER_OUTLINE_INNER_PX_1X`). On a banner the thin trims
  along the cloth's edges (gold borders and fringes, mint light strips) sit on the silhouette, and with v4's smaller
  cover their outermost pixels stay base over the team cloth: the loop frames lost 1.9-3.1 points of team under every
  opt-in variant (the lifted team material, a plain one, or none made no difference; a weaker top rim neither). The
  banners' opt-in sets `LOOK_OUTLINE` back to the 0.9 px cover (`decorations.BANNERS`).
- *Thin team zones under outline v4* lose visible share; props in front of a team zone hide it; team parts outside the
  old team box grow the sheet. Dull paints keep the colour rule.
- *The PNG8 palette moves.* A new colour on a sheet can push an existing dark part's palette entries over the colour
  rule's 40% saturation (the Royal Standard's pole: +6.5 points with a grey plinth). Check every frame after a change.
- *Decorations* need a new shape of at least 4 lu with a clear value step at about 50 px; smaller shapes vanish. The
  part 2 review sharpened it: at least 6 lu across its short side where the prop allows, and light on a dark part or
  dark on a light one, never the prop's own value (a grey cairn on the grey rock, a green pup on a green cactus, a cream
  moon on a pale ring and a 4 lu sign beside a dark post all vanished in a phone battle). Judge it on a battle frame
  (the props in front of the base's rock and the gate's glow), not on a flat background.
- *The decorations' line* (`PROP_OUTLINE`, 2.1 px at 1x) has v4's value already (fill x0.46, value <= 0.42). v4's
  2.30 px grows six props' sheets past the 1.02 pixel contract for no visible gain; a darker value (x0.34, <= 0.30)
  passes every check and the atlas, but reads only a little at 50 px (part 2 job 2, lever 2). What softens a prop in a
  phone battle is the 1x sheet (1.23 px/lu) drawn about 1.5x up, not the line.
- *Bases* keep the v3 line's width (2.5 px) with v4's colour, and the team tolerance is 0.5 points. Their rock reads
  in broad shapes: uneven strata 4-12 lu thick, no fine breakup (at 1.025 px/lu drawn 1.79x it turns to grain), a
  clear lit top and dark underside, plain turret boxes (45 lu to either side of a mount and 75 lu up). Rows of small
  stones read as stitching or dashes (the part 1 review's S2); long bands that follow each boulder's face read as
  strata (`kit_wa.strata`, shared by the Stone base and the Frost Cave: cast on the band's own boulder, so a boulder in
  front hides it; raised along the view ray, so the silhouette and the skins' footprint test cannot change; part 2's
  job 2 added an opt-in `lips` spec: chips that bite V notches into a few lit lips and a lip weight that varies along
  the band, so at desktop scale the bands read as chipped ledges, not as drawn lines of one weight). A `rock()`
  bmesh has zero normals until `normal_update()` and is wound inward until `Geo.mesh()`: take ray-hit facing as
  `abs(n . view)` after an update.
- *Large surfaces take no material kind* on a base or a skin (rock, bark, hide, sand, marble, team cloth): at 1.025
  px/lu drawn 1.79x the kinds' breakup turns to grain. Kinds stay on the small parts (moss clumps, bone, poles, gold).
- *Birds read as birds head-on.* A side view with a fan tail and a fin-like wing reads as a fish at sky scale (10-40
  px). `fauna.bird_v` is the gull-wing "M" seen from the front: an oval body and head, each wing an arm and a pointed
  hand a step darker, five flap frames in the scenes' frame order (up in a V, mid stroke, down, mid stroke, glide). The
  code flocks (`bd.bird.f0`-`f5` in `src/visuals/backdrops/silhouettes.ts`) take the same shape. They fly 312-418 lu
  up (`extraAmbient` in `src/visuals/backdrops/lighting.ts`; 100 lu lower since the part 2 review): a desktop's battle
  view reaches about 500 lu up (its top 95 under the HUD's top bar), so they fly under the bar, while a phone's view
  ends about 317 lu up, so a phone shows only the scenes' own birds. Check them in a Quick Battle on a desktop, or on
  the capture page with a base framing 1,400 lu wide (no HUD, the ground at 78%: about 610 lu).
- *Turret footings* take a clear value step from the base rock (dressed stone on a dark sill, darker bark).
- *The floors were built from war machines* and reward fine texture: a base that reads well in broad shapes may sit
  under them, and the reviewer judges it by the rubric.

## The world HD tier (owner approved 2026-12-08, Track HD)

At DPR 2 the 1x sheets were drawn upscaled (bases about 1.79x, turrets and decorations about 1.49x), which capped how
crisp they could look. Every base, base skin, turret and decoration now ships an HD sheet next to its 1x sheet:
`<slug>.hd.{png,json}`, the same render at twice the density (bases and skins 2.05 px/lu, turrets and decorations
2.46), which `pipeline.run_unit` writes anyway (`<slug>.hd.json`, then `<slug>.json` downsampled 2:1 from the same
frames). The forts had theirs already.

```sh
# what has an HD sheet, and whether it belongs to the installed 1x sheet (`meta.hdOf`: the 1x PNG's md5)
<venv>/bin/python art/blender/world/render_hd.py status
# HD sheets for installed items, keeping their 1x sheets: render, prove the render's 1x sheet is the installed one byte
# for byte, check the HD sheet against it, install the HD pair only (Blender: through S/bin/blender_run.sh)
<venv>/bin/python art/blender/world/render_hd.py render --out /tmp/hd --only base.bronze,turret.arc_coil --install
# the same from earlier renders' output folders (no Blender)
<venv>/bin/python art/blender/world/render_hd.py from --search <render dirs root> --only 'turret.*' --install
# check installed HD sheets against their 1x sheets
<venv>/bin/python art/blender/world/look_world.py --hd public/art/bases/stone.hd.json public/art/turrets/stone/*.hd.json
```

- **New renders install both sheets.** `render_world.install` (and the age drivers that call it) copies the HD pair
  with the 1x pair after `look_world.check_hd` passes, so an HD sheet never shows an older picture than its 1x sheet;
  `src/visuals/test/worldHd.test.ts` fails when `meta.hdOf` does not match the installed 1x PNG. After new or
  re-rendered world art, regenerate the size table: `UPDATE_WORLD_HD=1 npx vitest run src/visuals/test/worldHd.test.ts`.
- **The checks** (`look_world.check_hd`, like with like: each HD frame halved by the pipeline's own 2:1 filter): the
  same contract (frames, clips, anchors, meta; density, feet and `meta.scale` twice), the same picture (mean difference
  at most 6 levels for a frame of 1,024 px or more, up to 16 for one of 256 px or fewer such as a signal lamp or a blink,
  whose colour is one palette entry of each sheet; at most 2 pixels whose opacity moves by more than half: the two
  256-colour palettes' quantization), the A11 colour rule on
  turret frames, no halved frame's team share (every class) or colour rule (turrets, decorations) worse than its 1x
  frame's, and no worse orange share of the composed base (bases, skins: crumble 0 and 3, and with its full Treasury;
  each frame's reported), with the standard's tolerances or 6 px of a small frame; the team mass kept; the HD row's
  floors reported. Compared at their own
  densities the 1x sheet's box filter spreads thin team zones and blends small saturated accents (gold, flames), so
  those shares move 2-6 points either way without saying anything about the HD sheet.
- **In the game** (`src/visuals/worldHd.ts`; released, `WORLD_HD_LIVE`; set to false, `?dev=1&worldhd=1` still turns
  it on for a page): in battle, on
  dense screens outside Lite (not on devices that report under 4 GB), a base or turret draws its 1x sheet first and cross-fades to the HD sheet once that has loaded (after
  the unit sheets on their way) and is on the GPU; a passed age, a sold or modernised turret, or Lite lets go of it.
  A decoration's prop asks for its HD sheet with the dressing's first frame outside Lite (a few hundred KB) and swaps
  to it once in (at once before its first draw, else with a fade). The memory governor counts the HD sheets held:
  48 MB of room (`WORLD_HD_ROOM_BYTES`; none on WebKit, where they take their bytes from the unit sheets'), anything
  above it comes out of the unit sheets' budget. A battle that starts at Lite (Graphics Auto's verdict) never asks for
  an HD sheet, and a drop to Lite lets go of the ones held. Menu stages (the card showcase, the Customize diorama, the
  capsule show) draw on WebGL contexts of their own and keep the 1x sheets.

## Backdrops and grounds

```sh
# every scene and ground (30-70 s a scene on 2 threads), installed into public/art
<venv>/bin/python art/blender/world/backdrop.py --out /tmp/bd
# one scene (age.scene), or a whole age, or an arena id; no install (renders are byte-deterministic)
<venv>/bin/python art/blender/world/backdrop.py --out /tmp/bd --only stone.glacier_valley --no-install
# after an install: the size budget and colour rule of every installed scene, recorded for the unit test
python3 art/blender/world/scenes/sizes.py --write
```

A scene (PLAN 2b, layer format 2) is three strips rendered with the units' toon shader and light, each
with its own camera tilt: `back` (distant, 5 degrees, the haziest; its foot fades out), `far` (the
landmark, 8 degrees) and `mid` (the near bank, 12 degrees, with the 2D outline). After rendering the
strips are desaturated and hazed toward the scene's horizon colour (`LOOK`, or the scene's `look=`;
DESIGN A11 low contrast) and saved as WebP within the PLAN 2b budget: far 38 KB, mid 48 KB, back 14 KB,
props 14 KB, thumbnail 8 KB, `layers.json` 3 KB, 110 KB a scene. The colour rule allows at most 2% of a
strip's opaque pixels (3% of the thumbnail) in a team-hue band with saturation and value above 40%.

Ambient life is data in `layers.json`: blinks and emitters per strip, light points for night skies (at
most 16 a scene, glowing only under night skies) and the props atlas with its sprites (`loop`, `path`,
`bob`; at most 6 moving a half, 3 on Lite; still under reduced motion). The game owns all timing, so new
art never changes balance. Keep blinks and emitter points few: each `at` point is its own ambient object,
updated and drawn every frame. Round 3b's Nebula Shipyard had 9 blinking lights and 6 spark points (16
sparks a second) and missed the frame-time gate (+1.1 ms a frame at 4x CPU throttling); four lights and
two spark points (`cosmic.py`) keep the look and pass. Put a scene's signature where a player sees it: in
your half of the lane (strip x below about 900) and under the phone HUD's top band, not in the seam band. A 320 x 180 thumbnail is composed from the strips under the scene's sky with
its props at rest (Customize). Files: `public/art/backdrops/<age>/<scene>/{layers.json, back.webp,
far.webp, mid.webp, props.webp, thumb.webp}` (each age's classic in `<age>/classic/`; round 3 re-rendered
the five format-1 classics, Stone's Smoke Mountain, Medieval's Castle Hills, Gunpowder's Star Fort Coast,
Modern's City Skyline and Future's Spire City, and retired layer format 1 in the reader and the writer;
`sizes.py` fails on a stray format-1 file) and `public/art/ground/<arena>.webp`. The game loads a scene's
files only when a match shows its age (`BackdropTextures`), draws code-painted layers until they arrive,
and releases them after an evolve wipe. Light skies grade the props atlas with the strips
(`themes.themeProps`), so props lighten under Winterfall and Blossom as their strips do.

Grounds are flat emissive planes (the toon rim light would tint a grazing plane) with shaded pebbles,
tar pools, bones, drifts and props on top, and a darker front lip.

A ground can be rendered denser than the 1x frame's 1.3 px per lu (`grounds.py` `GROUND_PPL`; the game reads a
ground's density from its width, `groundPxPerLu`, so nothing else changes) and can take a painted pass over the render
(`GROUND_PAINT`). The Bronze road uses both (D8 of the R4 review): its Cyclopean retaining wall, the largest flat area
of every Bronze battle, is painted in numpy at 2.0 px per lu (a retina desktop shows the lane at about 1.8 device px
per lu, and so does a 3x phone, because the renderer caps the device pixel ratio at 2; 3440 px stays under the 4096 px
texture limit) by `paint_cyclopean_wall`: a power
diagram of big block centres with bent joints, chinking stones at the corners, the troops' ink edge on every stone, a
lit top arris, cel shadow bands, ambient occlusion and an uneven foot, drawn at three times the density and averaged.
It is seeded like the rest, so a rerun gives the same bytes. Render it alone with
`tools/art/scene/render.sh <out> bronze_road`; `tests/integrity/groundDensity.test.ts` checks every installed
ground's size against its density.
