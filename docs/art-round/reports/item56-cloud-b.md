# Item 56, cloud worker B: report

Scenes: `medieval.classic` (Castle Hills), `medieval.harbour_town`, `medieval.misty_moor`,
`industrial.viaduct_gorge`, `industrial.zeppelin_docks`, then the `kingsmoat` lane.
Branch `world56-b`, started from the freeze commit `9dc22c4`.

## Setup check

- bpy 5.0.1 in `.venv-blender`, `npm ci` from the freeze lockfile, Playwright on the preinstalled Chromium
  (`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`).
- Iron Valley render (`../render/check/industrial.classic`): no `lint` line, and all six files are byte-identical
  to `public/art/backdrops/industrial/classic/`. The setup matches WORLD-D's machine.
- Reference set made from `gunpowder.windmill_polder` and kept open as the bar.

## Castle Hills (`medieval.classic`)

Commit: `ed2c807f`.

**Plan.** The castle is the one landmark. It sits on a rock spur on the middle hill, reached by a road, with a village
and church to the right and a mill pond with a working water mill in the foreground. Everything in front of it is
farmland that someone works: hedged fields, an orchard, a farm with a barn, hay, a fence. The light comes from the
upper left; a shower cloud stands behind the castle so its pale walls read against something darker.

**Audit items fixed.**
1. Water wheel without water: the wheel now sits in a stone head race fed from the pond through a sluice gate,
   turns on an axle with a bearing block, and the water leaves through a tail race under a plank bridge.
2. The rock spur (read as a cake stand): rebuilt as eight stepped crags of their own heights, each on a buried bed,
   with joints, scree below and a painted rock grading, so it reads as one outcrop under the castle.
3. Windows and barn: the castle has windows at different heights (a two-light window with mullion and sill, plus
   slits); the pair of windows under the banner that read as a face is gone. The barn is in vertical boards with a
   proper gable and an open door.
4. Hedgerows: continuous bands of wandering width with trees of different sizes and real gaps, following field
   edges instead of rows of identical balls.
5. Oaks: a new local crown builder (trunk, limbs, shoots ending in clusters of flattened masses, lit masses on the
   upper left, no sheen, no outline ball) for the oaks, limes and apple trees.

**Other changes.**
- The castle is rebuilt and asymmetric: a square keep with a hip roof as the highest point, a lower great round tower,
  a hall with a gable, a front curtain that steps down to a lower tower on the left, an off-centre gatehouse, square
  merlons, a banner hanging from the keep's parapet, and the outer wall as one continuous crenellated wall.
- The village shares one orientation, with slate roofs and a church spire; lights in two houses and three castle
  windows.
- Lombardy poplars, a weeping willow with hanging curtains, an apple orchard with one tree missing, a well with a roof,
  sheep in flocks, swans on the pond, a cart on the road.
- The sky: a darker shower cloud behind the castle with a veil, ground shadows from it on the far hills, the rest
  scattered fair-weather cumulus.

**Self-checks.**
- Posterize (value board): the castle reads as the lightest mass against the grey shower belly on phone and desktop;
  the near trees and poplars are the dark accents framing it.
- 1x crop: the castle, mill and wheel read at game scale; no beads, no stacked balls, no crooked roofs.
- Tags: `castle` (landmark), `near oak` and `poplars` (near). The HUD-fit guard passes (51/51 in
  `backdropFit` and `backdropScenes`).
- Lint: no `lint` line. Sizes: back 13.9, far 29.8, mid 33.7, props 12.7 KB, total 99.6 of 110 KB; colour rule
  back 0.0 %, far 0.0 %, mid 0.08 %.

**What is missing.**
- The pond is small at the game camera and mostly reads as reeds and swans.
- The near trees read well but are still a little flat-topped at phone size.
- The lane below still shows the old kingsmoat pills; that is the ground task at the end.

**REVIEW round 0 (all scenes) applied.** No sun disc (the light direction carries it); horizon streaks at their own
heights and lengths; no box or cone hills; no face over the gate (the window pair under the banner was removed); no
frieze across the hero plane; the mid hedges wander in depth and break at gates, the orchard trees vary more in size.
Follow-up commit: `Art: item 56, Castle Hills: REVIEW round 0 fixes`.

**Local kit copies** (in `medieval.py`; request `docs/requests/world56-b-kit-pieces.md`): `_crown_tree`,
`_hedgerow`, `_wall_path`, `_crenels`, `_ch_castle`.
