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

## Harbour Town (`medieval.harbour_town`)

Commit: `Art: item 56, Harbour Town` on `world56-b` (hash in the summary at the end).

**Plan.** The harbour is the hero: a cog moored in the basin behind the quay as the near piece, the treadwheel crane
loading her, the step-gabled waterfront and the town climbing to its church behind, and the mole running out to the
lighthouse on the right so the opponent's half has its own landmark. The right third becomes the working shore:
the windmill on the town wall's last bastion, a slipway, the fishmonger's stall, boats drawn up, nets and tarred net
sheds. A painted sea sky without a sun disc.

**Audit items fixed.**
1. Mast with no ship (S1): a cog built for the scene (`_ht_cog`): clinker hull with a sheer rising to a raked stem
   and a high sternpost, sterncastle, forecastle, rudder, a stepped mast with a fighting top, the sail furled on the
   lowered yard with gaskets, shrouds to the chainwales, a forestay, mooring lines to bollards. The windmill stands
   clear of all rigging on its bastion.
2. Crane: a stone base, a timber crane house on corner posts open on the camera side so the treadwheel drum shows,
   a gable roof, the jib out of the gable over the cog with a rope, hook and slung barrel.
3. Church: a new church (`_ht_church`) on a terrace with a retaining wall and coping, yews in the churchyard; a hill
   rises behind it so its nave stands against green, not on the sea horizon. Coursed tower with louvred belfry,
   lancets between buttresses, a broach spire.
4. Quay house windows: the timber houses use the job 6 framed windows (mullion, sill) and slate roofs in courses.
5. Stepped street: a flight climbing across the view on a solid masonry flank with a parapet and handrail, to a
   landing with a round-headed arch where the lane runs into town.
6. Stall and boats: a stall with an awning on poles, a scalloped edge, a counter of fish and a basket; two clinker
   boats on chocks on the shingle with oars across them, a net spread on poles.
7. Islands: a grassy back with a shoulder, bedded rock at the foot standing in the water, fallen blocks, a foam
   line.
8. Empty right third: the mole carried to the right end with the lighthouse on its head; the quay ends at a
   slipway and the shingle beach runs on to two tall tarred net sheds.

**Other changes.**
- The hillside houses (pale rounded boxes floating on the slope, some against the sea) are now three streets of
  short terraces along the contour, each house on the ground under its front with walls running into the slope,
  placed only where the hill rises behind the roof.
- The sky is painted (cumulus over the land, small heaps and torn streaks over the sea, no sun disc).
- Ambient: a pennant on the cog's masthead; a cog standing in from the sea under full sail (a slow path that fades
  in and out); the two bobbing cogs at anchor now have their sails furled.
- Tags: `church` and `lighthouse` (landmarks, far), `cog` (near, mid: her hull and castles; the rigging is open).
  The lighthouse was moved to x 1404 so the cog's hull does not cover it at the left base (the guard found 70 %).

**Self-checks.**
- Posterize: the cog and the crane are the dark accents on the light quay and sea; the church spire reads against
  the hill; the windmill is mid value against the sea (lower contrast than I would like).
- 1x crop: the cog reads as a ship, the crane as a crane, the stepped lane at the left edge as a stair; no faces, no
  beads, no floating houses.
- Lint: no `lint` line. Sizes: back 10.1, far 26.8, mid 46.4, props 13.6 KB; total 105.5 of 110 KB; colour rule 0 %.
  HUD-fit guard and scene tests: 51/51.
- REVIEW round 0: no sun disc; torn streaks of their own lengths; islands with an irregular outline and their foot in
  the surf; no eyes over doors; the mole is a long horizontal, but in the far plane and broken by the cog, crane and
  windmill in front.

**What is missing.**
- The church terrace still reads a little like a pale tray at desktop size (fine at 1x).
- The hillside houses are simple boxes with gable roofs; at desktop size they read as a cluster, not as detailed houses.
- The far mole is long and straight-on (the far camera is side-on).

**Local pieces** (scene-specific, no kit request): `_ht_cog`, `_ht_crane`, `_ht_church`, `_ht_island`, `_ht_boat`.
A kit cog hull would help other harbour scenes; noted in the kit request file.
