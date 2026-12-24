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

## medieval.misty_moor (Misty Moor)

**Audit items fixed.**
1. The bothy's crooked roof: the bothy is now a square rubble house with quoins and course lines, under a symmetric
   hipped thatch with two courses, a dark eave line and a short rolled ridge.
2. The chimney beside the roof: the stack is built inside the right end of the house and rises through the thatch,
   capped.
3. The near hawthorn as pads or a bonsai: a local `_mm_hawthorn` builds a wind-shorn tree (a kinked trunk leaning
   downwind, eleven thin limbs streaming leeward, many small clumps on their outer halves, the crown sheared to a
   wedge that rises to the lee, bare twigs on the windward edge). It is used for the near tree (moved to x -72 so it
   no longer sits in front of the abbey; the guard found 51 %), the rowan by the bothy and the far slope trees.
4. The abbey tower as a pill with an egg-shaped belfry and merlons: a square crisp tower with two string courses, a
   pointed belfry opening with louvres under the bell, a narrow slit lower down and a jagged broken top instead of
   merlons. The arcade piers and the west gable are crisp too (`arcade` takes a `p`), and the whole abbey is a step
   darker than the grey sky so its west front reads against it. The lone round tower lost its merlon blocks; its top
   is broken off at a slant.
5. Dry-stone walls as round beads: a local `_mm_wall` builds a continuous wall that follows the ground in short
   straight runs, with a course line, joints, a darker cope and gaps (a stile on the mid wall, gateways on the far
   walls). Both the far and the mid walls use it.
6. The little tree by the bothy as a disc on a stick: now a small hawthorn of the near tree's build, set apart from the
   house.
7. The trilithons as evenly spaced round-topped slabs: the circle is now rough sarsens of their own widths and
   heights (a local `_sarsen`: flat dressed faces, a broken slanted top, the foot sunk), two stones gone; one
   trilithon stands with a level lintel, the other has fallen (an upright leaning out, a stump, the lintel in the
   grass). The menhir near the hawthorn is a rough sarsen too.

**Other changes.**
- Heather: the rows of round tufts are now low, wide mats lying on the slopes in drifts, close to the moor's own
  value so they read as ground cover, not as objects.
- The granite tor is fewer, rougher blocks in beds instead of stacked pancakes.
- Sky: no sun disc (REVIEW round 0 #1); a grey day suits the moor.
- Tags: `abbey` (landmark, far), `hawthorn` (near, mid).

**Self-checks.**
- Posterize: the abbey, the trilithon and the near hawthorn are the darkest masses on the left half and read as
  shapes; the bothy and the round tower carry the right half.
- 1x crop: the abbey reads as a ruin, the stones as a circle with a standing and a fallen trilithon, the walls as
  walls, the tree as a wind-bent hawthorn; no faces, no beads, nothing floating.
- Lint: no `lint` line. Sizes: back 3.5, far 21.0, mid 34.0, props 5.2 KB; total 68.0 of 110 KB; colour rule 0.13 %.
  HUD-fit guard and scene tests: 51/51.
- REVIEW round 0: no sun disc; no repeated round things in a line (the bead walls are gone; the gorse bushes stand
  apart); the moor bank is a broken line of hills, not a frieze.

**What is missing.**
- The heather mats are simple; at desktop size the drifts read a little like flat stepping stones on the right half.
- No cloud shadow on the moor (planned, not done: the far strip's paint hooks are not used here).
- The near hawthorn's crown is still made of rounded clumps; at desktop size it reads as clipped rather than ragged.

**Local pieces** (noted in the kit request file): `_mm_wall`, `_mm_hawthorn`, `_sarsen`.

## industrial.viaduct_gorge (Viaduct Gorge)

**Audit items fixed.**
1. The waterfall from between two boulders with sky behind: the river now comes down a forested shoulder between the
   valley's slopes (a ribbon with white steps) to a cleft in the gorge's back wall, and falls in two drops (onto a
   rock ledge, then into a plunge pool with foam) behind the viaduct's middle arches. The sheen prop follows it.
2. The cliffs and abutments as smooth grey blobs: the gorge is now bedded rock (`kit.strata_cliff`) in side walls
   running back from behind the viaduct to a back wall, darker and warmer than the dressed stone so the arches stand
   out; scree at the walls' feet, a gravel floor with the river running out under the arches, and every pier on a
   rock ledge. The viaduct's ends are built into the rims.
3. The tunnel portal as a boulder on stilts: a local `_vg_portal` builds a bedded rock cutting with a turf cap and a
   dressed portal in it (a face with cornice and parapet, a semicircular arch ringed with voussoirs, wing walls, the
   dark bore). The line runs on a forested ledge to it instead of hanging over the slope.
4. The signal box's skewed roof and eye-like windows: crisp walls, a hipped roof square on them with a ridge vent, a
   continuous band of five framed windows with glazing bars (two lit, off the axis), an off-axis locking-room window,
   and a proper outside stair with a rail to the door.
5. The Scots pine as six stacked pads: a local `_vg_scots_pine` (grey-brown lower trunk, orange-brown above a kink,
   long crooked limbs, each carrying its own flat-topped clumps at its tip).

**Other changes.**
- The mountains are massifs with shoulders and saddles (overlapping peaks of their own heights and leans), not one
  cone each (review round 0 #3).
- No sun disc (review round 0 #1); the sky's top is a little less saturated so the thumbnail keeps the colour rule.
- The mid telegraph line no longer runs across the whole frame: two short runs at the ends (review round 0 #5).
- The water tower moved to x 610 and a spruce to x 790 so they no longer stand in front of the waterfall.
- Trees in the far strip stand on their slopes (they floated in the sky over the valley before); mid spruces and
  birches stand on the bank's surface.
- Tags: `viaduct` (landmark, far), `pine` (near, mid).

**Self-checks.**
- Posterize: the pale viaduct against the dark gorge is the strongest value step; the portal and the signal box are
  the secondary accents.
- 1x crop: viaduct, portal, signal box, water tower and pine read at once; no faces, no floating trees.
- Lint: no `lint` line. Sizes: back 7.0, far 26.3, mid 46.8, props 4.1 KB; total 91.3 of 110 KB; colour rule 0.04 %.
  HUD-fit guard and scene tests: 51/51.

**What is missing.**
- The orthographic far camera flattens the gorge: the side walls read more as dark rock behind the arches than as a
  deep cleft. The waterfall is visible only through the middle arches.
- The Scots pine's clumps are still rounded; at desktop size it reads a little like a stylised umbrella pine.
- The mid bank is still the age's row of rounded mounds along its front edge (shared bank construction).

**Local pieces:** `_vg_portal`, `_vg_scots_pine` (the portal would suit the kit; added to the request file).

## industrial.zeppelin_docks (Zeppelin Docks)

**Audit items fixed.**
1. The near airship frame as a wire basket: a local `_zd_hull_works` keeps the bare frame (`_hull_section`, unchanged)
   and adds what makes it a ship being built: the middle bays covered in doped fabric with panel seams, a gas cell
   half filled and sagging in the open forward bay, and a timber scaffold with two lifts of planks and a ladder along
   its near side.
2. The saw-tooth shed tapering to points like a ship: the envelope shop is now a crisp brick block with square gable
   ends, a band of windows and a door along its front, and a glazed face on each tooth of its saw-tooth roof.
3. The nose-on airship in the left hangar (a fan or a clock) with the searchlight tower in front of it: an airship is
   being walked out of the hangar, turned so its bow and flank show in three-quarter view (a local `_ZdYaw` rig
   wrapper turns `fauna.airship`), with handling lines down to the field; the searchlight tower moved to x 984.

**Other changes.**
- The moored airship at the mast (the hero, a prop) is a quarter bigger (`_zd_moored_airship`).
- The airship on the field moved in front of the second hangar, so the two ships do not overlap.
- The gas cylinder rack moved to x 1204 (two groups of four) to make room for the searchlight tower.
- No sun disc (review round 0 #1).

**Self-checks.**
- Posterize: the dark hangar mouths and gas holders carry the left half; the hull works the right.
- 1x crop: the emerging airship, the hull under construction, the shed and the mast with its moored ship read at once;
  no faces, no row of round things (the cylinder rack is two short groups).
- Lint: no `lint` line. Sizes: back 4.6, far 29.1, mid 38.3, props 2.9 KB; total 81.6 of 110 KB; colour rule 0 %.
  HUD-fit guard and scene tests: 51/51.

**What is missing.**
- The two airships at the hangars are the same model at nearly the same size; one turned, one side-on.
- No crew figures; the scene's scale cue is still the huts and lorries.
- The searchlights do not sweep at night (the audit's "impressive" suggestion; it needs a props sprite kind I did not
  add).

**Local pieces:** `_zd_hull_works`, `_ZdYaw`, `_zd_moored_airship`.

## The ground: kingsmoat (the Medieval lane)

**Before:** a row of 40 identical pale-blue pills along the bank under the lane, bare soil, the water.

**Now** (`decor_kingsmoat`, its own random stream `random.Random(5600)`): the moat's counterscarp as a castle lane would
have it.
- The earthen bank under the lane with turf patches and the stakes of an old palisade in groups of one to three at
  uneven spacing (some leaning, one in five broken off low).
- At the water a revetment of rubble stone in four rough courses: every stone its own length and height, the lower
  courses darker and wet, a weed line at the water.
- A culvert arch in the wall (voussoirs, a dark mouth, a stain into the water) and one stretch where the top two
  courses have fallen and lie in the moat.
- Reeds in clumps at the wall's foot (kept off the culvert), lily pads in four loose groups, the water's glints.

**Checks.** All eight lanes rendered before (`../g0`) and after (`../g1`): `cmp` shows the other seven
byte-identical. Installed `public/art/ground/kingsmoat.webp` (38.1 KB; `powder_bay` is 36.5 KB) and proved on
`medieval.classic`: at 1x the revetment's top course shows along the bottom edge as stonework, not pills.

**What is missing.** At 1x only the top of the wall shows on a phone; the culvert and the moat are seen on taller
screens. The stones are still rounded rectangles at close range (crisper than before, less dressed than the quay's).

## Final checks

- `npx vitest run tests/integrity src/visuals/test`: 73 files, 4124 passed, 1 skipped.
- `.venv-blender/bin/python art/blender/world/scenes/sizes.py`: `sizes: OK`.

## Review rounds answered

| Round | Scene | Commit message |
|---|---|---|
| 1 and 1b | Castle Hills (`medieval.classic`) | Art: item 56, Castle Hills: REVIEW round 1 fixes |
| 1 | Harbour Town (`medieval.harbour_town`) | Art: item 56, Harbour Town: REVIEW round 1 fixes |
| 1 | Misty Moor (`medieval.misty_moor`) | Art: item 56, Misty Moor: REVIEW round 1 fixes |
| 1 | Viaduct Gorge (`industrial.viaduct_gorge`) | Art: item 56, Viaduct Gorge: REVIEW round 1 fixes |
| 1 | Zeppelin Docks (`industrial.zeppelin_docks`) | Art: item 56, Zeppelin Docks: REVIEW round 1 fixes |
| 1 (PASS, nits) | kingsmoat (the Medieval lane) | Art: item 56, kingsmoat: review round 1 nits |
| 2 | Viaduct Gorge (`industrial.viaduct_gorge`) | Art: item 56, Viaduct Gorge: REVIEW round 2 fixes |
| 2 | Misty Moor (`medieval.misty_moor`) | Art: item 56, Misty Moor: REVIEW round 2 fixes |
| 2 | Castle Hills (`medieval.classic`) | Art: item 56, Castle Hills: REVIEW round 2 fixes |
| 2 (PASS, nits) | Harbour Town (`medieval.harbour_town`) | Art: item 56, Harbour Town: review round 2 nits |
| 2 (PASS, nits) | Zeppelin Docks (`industrial.zeppelin_docks`) | Art: item 56, Zeppelin Docks: review round 2 nits |
| 3 (PASS, nits) | Viaduct Gorge (`industrial.viaduct_gorge`) | Art: item 56, Viaduct Gorge: review round 3 nits |
| 3 (PASS, nits) | Misty Moor (`medieval.misty_moor`) | Art: item 56, Misty Moor: review round 3 nits |
| 3 (PASS, nits) | Castle Hills (`medieval.classic`) | Art: item 56, Castle Hills: review round 3 nits |
| 4 (FIX) | Viaduct Gorge (`industrial.viaduct_gorge`) | Art: item 56, Viaduct Gorge: REVIEW round 4 fixes |

### Castle Hills, REVIEW round 1 and 1b

1. **Broadleaf crowns.** `_crown_tree` now builds a scalloped crown from 5 to 8 lobes of different sizes per kind
   (oak, lime, apple). Each lobe has a dark underside, a mid body and a lit top-left cap; the edge masses sit only on
   the outline, and limbs reach only the low lobes and the top. The apple trees in the orchard are low and round. The
   near oak's and the lime's tops take the lit green (`0x84A062`).
2. **Willow.** The palm-like willow is gone. Two pollard willows (`_ch_pollard`: a short thick trunk, a knuckle and a
   fan of rods) stand on the pond's far shore, with their reflections in the water.
3. **Rock spur.** `_ch_spur` is rewritten as one outcrop along the walls' front: limestone beds dip 20 degrees, so the
   top line is a ragged run of tilted bed tops that steps up at deep joints. The face is in shade (`0x4E4A44` to
   `0x57524B`, about two value steps under the walls), with bands of a second tone, dark bedding lines with lit ledges,
   bed lines broken at random, dark clefts down from the joints, and a lit edge along the crag's top. The walls'
   battered foot goes down into each dip, and the crag's end breaks down in ledges into the hill. The road climbs a cut
   ramp to the gate, and scree fans spill under the clefts.
4. **Pond and wheel.** The pond lay in a dip the 12-degree camera could not see into. Its water is now level with the
   bank (surface z 46.4), in the sky's value (`0xC6D6DC`), with a dark near lip, a far-shore reflection and the
   pollards' reflections. The wheel prop carries its own race water, white foam and a spill (`#F2F6F4`), so its foot
   stands in lit water.
5. **Value of the hero.** The shower cloud's shadow lies on the downs and back hills around the castle
   (`ground_light` shadows in `ch_sky` and `ch_far_paint`); the castle's pixels are restored after the shadow pass, so
   it stands in a sunlit patch on dark rock. The value board shows the castle as the lightest shape on mid-step downs.
6. **Castle clear at the pans (1 and 1b).** Measured both on the fit guard (phones at the left base, mid lane and right
   base) and on the proof boards (phone L, M, R and the Lite opening shot). The pollards (x 340-394), the mill
   (610-696) and the farm with its two poplars (from 944) stand in the gaps between the castle's bands; the lime and
   the near oak stand left of them. Every mid piece near the castle is tagged `near`. backdropFit passes 51/51, and on
   the boards the castle is clear in all four views (at phone R the mill's roof touches the castle's left tower, under
   12%). The fuller middle ground is kept.

**Nits.** Merlons about 5 lu with 3 lu crenels (gatehouse and outer wall slightly smaller, to match their scale). The
church tower is crisp, with a string course, broaches, an octagonal spire and a belfry opening with louvres. The thin
stair turret has a conical cap. The far downs have shoulder hills and saddle knolls.

**Budget.** Total 100.6 KB of 110 KB; `layers.json` 3060 B (lights and mark ids trimmed to fit); mid colour rule
0.39%.

**What is missing.** The crag is stylised: at far scale its runs still read a little as panels. The church light and
two castle window lights were removed to keep `layers.json` under budget.

### Harbour Town, REVIEW round 1

1. **Islands.** Two builds in place of one: `_ht_cliff_isle` (x 1110) is the higher island, its grassy back falling
   toward the harbour and a rock cliff facing the open sea, with beds dipping left, joints, a wet dark band at the
   waterline and low ledges stepping out into the water (nothing undercut). Surf breaks at the cliff's foot and beyond
   the seaward end; the lee toward the harbour is a smooth pale band. `_ht_skerry` (x 1296, moved into view at phone R)
   is a low skerry of four rock humps with a wet shaded foot and surf on its seaward end.
2. **Harbour light.** `kit.stone_lighthouse` with its bands is gone. `_ht_harbour_light` is a squat round tower in the
   mole's stone: a battered base, a string course, corbels under a crenellated parapet, a door at the foot, two slits
   off the axis, and an iron cresset on a post with a fire in it and smoke leaning with the wind (`drift` 14).
3. **Lids.** (a) The crane house has a hipped roof (ridge and two slope values), the jib leaving under its right hip.
   (b) The pale yellow quay house (the tavern) has a hipped tile roof from `roof3` with courses, a dark eave and a
   ridge, square to the quay like its neighbours (turning it alone tripped the row lint). (c) The hill town has fewer,
   bigger houses (32-46 lu wide), all turned 16 degrees alike with their long sides to the street, crisp walls and
   `roof3` gable roofs whose right gable end shows its pitch in a second value, in three terraced streets.
4. **Net.** The solid board is replaced by a net hung over a pole rail on four poles: thin threads you see the shingle
   through, sagging in a loop between each pair of poles, with a line of corks along its foot.

**Nits.** The windmill's round body is faceted toward the sun (`sun=True`), so its shaded side is a step darker. The
mole curves out toward the light (the light moved back to y 468) in crisp blocks: a pale walk, a darker face with
joints. The stall's catch is laid out unevenly (herring, cod, a flatfish) with two baskets at the counter's ends. The
church terrace is crisp coursed stone with a darker face and square corners. The market belfry is crisp and square,
with two slits off the axis in place of the single window.

**Budget.** Total 103.3 KB of 110 KB; `layers.json` 2980 B; mid colour rule 0.01%. backdropFit and backdropScenes
51/51.

**What is missing.** At far scale the cliff island's grassy back reads as a smooth ramp; the tavern's hips are narrow,
so its front plane still dominates at 1x.

### Misty Moor, REVIEW round 1

1. **Light, sky and the hero's value.** The runtime clouds are off (`clouds` 0) and the scene has paint hooks.
   `mm_sky` paints a moorland overcast: layered stratus at their own heights, the low ones torn, heavier and darker
   toward the top of the frame, with one brighter break low behind the abbey's west front and tower (`MM_BREAK`). The
   back ridges lie in the cloud's shade except under the break. `mm_far_paint` lights the forms from the break's side
   (`sun_shade`), lays one sunlit patch on the abbey's rise and the rest of the moor in cloud shade (`ground_light` with
   depth), keeps the abbey's walls at their own value, and lays low fog banks of their own lengths in the hollows
   between the rear hills. The posterize shows the abbey two steps under the white break, its west window open to it.
   `mm_mid_paint` puts the near bank in the overcast's shade.
2. **Hawthorns.** `_mm_hawthorn` is rewritten: a leaning, kinked trunk, a few limbs streaming to the lee, and one dense
   low crown in two big masses with lobes breaking the outline, sheared into a wedge whose top rises from the windward
   edge to the lee. A darker mass under and in front of the lit one gives the darkest underside; the windward edge
   bristles with dead twigs and fine dark twigs show under the crown. The crown groups have no outline and no gloss.
   The rowan and the slope trees use the same build.
3. **Stone circle.** `_sarsen` builds crisp blocks (p 18, light jitter for chipped corners, the top broken at a slant);
   the standing lintel is a squared block resting on both uprights, the fallen trilithon is kept.
4. **The abbey at phone L.** Measured on the fit guard (mid x 73-261, 413-598, 750-938) and on the proof boards (about
   160-332, 403-573, 693-865). The circle with both trilithons moved right of every band, onto the bank past the bothy
   (x 1196-1404), and is tagged `near`. The abbey is clear at phone L, M, R and in the opening view; backdropFit 51/51.

**Nits.** Heather mats are low masses with a bumpy top edge on a darker skirt (`_mm_mat`), far and mid. The tor is
crisp granite blocks with dark joints and a turf collar. The ivy hangs from the wall tops in trailing strands of their
own lengths. Every other rear hill has a shoulder and some front rises have saddles.

**Budget.** Total 82.2 KB of 110 KB (back 12.1 KB after cutting the torn layers to the low three); `layers.json` 2109
B; mid colour rule 0.12%.

**What is missing.** The hawthorn's sheared crown is heavy and a little boxy at desktop; the break's edges show soft
WebP banding on the back strip.

### Viaduct Gorge, REVIEW round 1

1. **The gorge.** The ground now falls from both abutments in a V to the river (`_vg_vtop`). In front of the piers
   stand the gorge's near rims (`_vg_rims`): columns of bedded rock of their own widths, each bed its own thickness and
   tone, dipping across the column and standing in or out, dark joints and clefts, turf on the upper ledges. Their tops
   step down into the gorge as ledges. Each pier is founded on a rock ledge on that slope, so the piers grow taller
   toward the middle. The gorge floor and the river lie at the bottom of the V, behind the rims. The mid bank dips where
   the river runs out (`VG_DIP`, mid x 436-544, with a stream over stones), so at phone M and on desktop the falls, the
   plunge pool and the V's foot show below the signal box's ground. The value board shows the pale viaduct on the dark
   rock.
2. **The waterfall's source.** The valley behind the gorge is one soft ground sheet (`_vg_valley`): its floor climbs
   to a ribbed snow peak at its head (`VG_HEAD`, with a lower shoulder) and a snowfield at the peak's foot. The river's
   cleft is cut into the sheet as a narrow V, its sun-side wall lit; the water runs in it with white steps, spruces
   along both sides, and drops into the gorge's back wall.
3. **Trees.** The Scots pine's clumps are flat clouds of needle tufts, dark below and lit on top, with a broken flat
   top, a ragged edge and tufts bristling from their ends. Some are dense and some thin with sky between the masses. The
   clump groups have no outline and no gloss. The birches (`_vg_birch`) have a narrow open crown: steep limbs arching
   over, twig sprays hanging from them with small sparse leaf clusters.
4. **The bank.** One `kit.terrain` sheet (`_vg_bank_z`) with a gently rolling top in place of the fifteen cushions.
5. **Sky and light.** `clouds` is 0. `vg_sky` paints cumulus building over the high massifs, with flat bases at their
   own heights and smaller clouds lower toward the horizon, torn wisps, and one cloud's shadow on the right massif.
   `vg_far_paint` lights the forms from the side (`sun_shade`), puts the viaduct in a sunlit patch and lays cloud
   shadows on the valley's left slope and the right-hand hills (`ground_light` with depth). `vg_mid_paint` lights the
   bank and shades the right-hand trees.
6. **Landforms.** The faceted `kit.hill` blobs are gone. The valley, the gorge's near sides and the line's ledge are
   soft ground sheets with shoulders and saddles, forest in belts along the slopes. The back range (`vg_back`) is one
   sheet of ribbed massifs with shoulders and saddles, the snow lying in the gullies between the rock ribs.

**Nits.** The hill wraps round the tunnel's cutting, which comes down to the ledge east of the portal, and the line runs
on its ledge from the bore to the viaduct. Spruces each have their own green, width and number of tiers (`_vg_spruce`).

**Budget.** Total 107.3 KB of 110 KB (far 35.8 KB, mid 48.1 KB at the mid budget's quality steps); `layers.json`
2059 B; mid colour rule 0.04%.

**What is missing.** The snow on the head peak follows the ground sheet's 7 lu grid, so its edges are stepped at
desktop 2x. At phone L the signal box still stands in front of the viaduct's middle (the fit guard passes).

### Zeppelin Docks, REVIEW round 1

1. **One hero.** The airship moored at the mast is now the biggest ship in the frame (`ZD_HERO` 2.7, nose on the mast
   head). It hangs in front of the one broad grey cloud in the sky, whose shaded belly is the darkest mass there, so
   her pale hull reads at every pan. Lines run from her belly down to three knots of handling crew on the field, and a
   winch lorry stands at the mast's foot. The hangars (`_zd_hangar`) and the gas holders (`_zd_gas_holder`) are hazed
   a step toward the sky so they sit behind her.
2. **No repeated airship.** The ship that stood on the field before the hangars is gone. The first hangar's sliding
   doors are half open, with a ship's bow coming out between them and her stern still in the hall. The second hangar
   has a narrower, lower vault and its doors almost shut, so only one mouth is a black hole. The stub mast holds a
   small non-rigid (`_zd_blimp`: a plump silvered bag with no frame or seams, one small car), and the ship drifting
   across the sky is a non-rigid too.
3. **The floating blocks.** The envelope works and its store on the far right, whose feet were lost in the haze, are
   removed. The field there ends in grass and poplars. The field itself is one level ground sheet out to y 800, so
   every building left on it stands on the ground.
4. **The bank.** One `kit.terrain` sheet (`_zd_bank_z`) with a gently rolling top, the cinder apron a ribbon lying on
   it, in place of the fifteen cushions.
5. **Sky and light.** `clouds` is 0. `zd_sky` paints calm airship weather: broad torn mares' tails high up (thin ones
   read as a jet's trail, out of the age), a few fair-weather cumulus with flat bases at their own heights, smaller
   toward the horizon, and the broad cloud behind the mast with its shadow on the land below. `zd_far_paint` lights the
   vaults from the side (`sun_shade`), puts the mast and its crew in a sunlit patch and lays cloud shadows over the
   hangars and the field's right side (`ground_light` with depth). `zd_mid_paint` lights the bank and shades its left
   end.

**Nits.** The hull under construction (`_zd_hull_frame`) lies level, turned only 9 degrees from the strip, each main
ring on its own trestle under its keel. The far town (`zd_back`) is houses of their own widths and heights, brick or
limewashed, under slate or tile gables, some turned end on.

**Budget.** Total 90.1 KB of 110 KB; colour rule 0.0% on every strip.

**What is missing.** The bow in the first hangar is drawn whole in front of the dark hall rather than cut by the door
plane, which reads right at game scale but not on close inspection.

### kingsmoat, review round 1 (PASS, nits folded in)

The additions draw from their own stream (`random.Random(5601)`), so the lane keeps its layout.

- **Stones.** About one in fourteen is darker and about one in fourteen green with moss (more in the wet lowest course),
  now and then a long through-stone of 64 to 84 lu crosses two lengths, and one stretch of the middle courses is a
  patched repair: two thin courses of smaller, paler stones of their own widths.
- **Turf.** Each patch is a clump of four to seven tufts of their own sizes and two greens, so its edge is broken.
- **The bank.** A stake of the old palisade lies fallen along the bank (its butt end muddy, its broken end splintered),
  and a path is worn down the bank to the stretch where the wall fell, where people climb down to the water. On a
  phone the path shows between the deck cards.

The seven other lanes are byte-identical to `../g0` (`cmp`). `kingsmoat.webp` is 39.2 KB (it was 38.1 KB). Proved on
`medieval.classic`.

### Viaduct Gorge, REVIEW round 2

1. **The viaduct at the views the camera rests at.** Measured on the fitted screen boxes (with a throwaway test, since
   deleted), the viaduct lies in front of the mid bank's x 74 to 934 at one pan or another. Nothing tall stands there
   now. The signal box (with its semaphore and lamp) moved to the portal end of the line at x -40, the water tower past
   the right abutment to x 1040, and the spruces and the larch into clumps either side; the left run of telegraph poles
   ends at x -112. The signal box, the semaphore, the water tower and the nearest spruce on each side are tagged
   `near`. Summed over all near pieces, the viaduct loses 0% at phone L, M and R on both phone sizes (the left pan is
   the opening view at the left base).
2. **The snow on the head peak.** The ground sheet's cells no longer carry snow: the peak is rock there, and `_vg_snow`
   (run first in `vg_far_paint`) lays the snow as a soft mask on it from the position pass. Each pixel that shows the
   sheet (not a tree) takes the peak's share of its height and its rib (`_vg_valley`): the summits white all over,
   lower down snow in the gullies between the rock ribs thinning out, a ragged edge from a little noise, and the
   snowfield at the peak's foot where the river starts. Lit snow faces the sun, the rest is blue-grey.

**Nit.** The valley's spruces stand in a belt along the cleft and in fourteen clumps of four to eleven on the slopes,
with open pasture between (their own stream; the old loops' draws are kept, so the gorge's beds keep their places).

**Budget.** Total 107.3 KB of 110 KB; `layers.json` within 3 KB; mid colour rule 0.04%.

**What is missing.** The boundary between the peak's two rock tones still follows the sheet's cells; it is faint
beside the snow's edge, but visible at desktop 2x.

### Misty Moor, REVIEW round 2

1. **The stratus layers.** `skypaint`'s wisp is a lens, so cutting the layers into more wisps only gave a sky of lenses.
   `mm_sky` now paints the overcast itself. A dark deck crosses the top of the frame, darker upward, its base a ragged
   line of its own heights and softness. Under it, six stratus bands at uneven heights and spacing: along each band its
   cover follows a noise, so it breaks into pieces of their own lengths with gaps between; where the noise falls away a
   piece thins and its end shreds into thin streaks (the cover's threshold wavers with height, at the ends only). Each
   band's thickness and height wander along it; its top is wispy and lit, its base flatter and darker. The low bands
   sag and thin over the break. The break and the ground light are as they were. `back.webp` 14158 B of 14336.

**Nits.** The near hawthorn (`_mm_hawthorn(..., open_=True)`) has three gaps in its underside where the crown's foot is
pulled up, with limbs crossing them into the crown, and its lit top is roughened by sprays of fine twigs swept to the
lee with small leaf lobes among them. The rowan by the bothy is its own tree (`_mm_rowan`): a slim grey trunk forking low
into five limbs of different lengths, small loose tufts along their outer halves with sky between, and two bunches of
berries.

**Budget.** Total 85.6 KB of 110 KB; mid colour rule 0.12%.

### Castle Hills, REVIEW round 2

1. **The rock spur read as solar panels or a grandstand.** `_ch_spur` no longer draws runs of one width class tilted
   by one angle. The crag is now made of limestone blocks of very different sizes, standing in columns along the walls'
   front line. Widths come from 9 to 40 lu, so some blocks are three or four times others, and each block's height
   follows its width, so there are no tall narrow slabs. Each column steps down the slope. Every lower block stands
   further out on the hill and reaches into the slope there, so the crag spreads to a buttressed foot and nothing hangs
   in the air. The top block of each column is tilted 10 to 30 degrees either way, scaled by its proportions; the
   lower ones less. A few blocks stand proud. Turf laps over the ledges and the lowest steps, and where the hill comes
   almost up to the walls the rock only breaks out of the slope in low blocks. Deep dark joints show between the columns
   from a dark face behind them. One fallen block lies half sunk on the slope. The walls' battered foot stands on each
   column's top and steps down with it.

**Nits.**
- The mill race is a straight stone channel with square ends: the water sits a step down between two coped walls of
  dressed stone, from the pond's outlet on the left past the wheel pit, and the tail race leaves to the right. The water
  in front of the wheel (the wheel sprite) is cut square, with the race's front wall and coping.
- The big crown lobes (radius over 12 lu) and the crown's body on trees over 100 lu are one subdivision finer, so the
  near oak and lime are no longer faceted at desktop 2x.
- The mid hedgerows (`_hedgerow(..., flat=True)`) have a flatter clipped top with bumps of four sizes and a few taller
  shrubs standing out of it, drawn from their own stream so the far hedges are unchanged.

**Budget.** Total 99.5 KB of 110 KB; mid colour rule 0.39%; the fit guard passes.

### Harbour Town, review round 2 nits (PASS)

- The cliff island's grassy back now rises in a knoll, dips behind it and climbs again to the cliff top. Two rock
  outcrops break the slope, each half sunk in the turf with a lit ledge.
- Every hill-town house has the eave's shadow as a dark line along its front wall under the roof, three small windows
  over the street and a door, and the slope banked up against its foot so it sits in the hill.

Total 104.0 KB of 110 KB; the fit guard passes.

### Zeppelin Docks, review round 2 nits (PASS)

- The ship in the first hangar is bigger, turned 45 degrees and set with her centre well inside the hall, lower, at
  handling height. The door plane and the dark hall now cut her, so only the front third of her hull is out in the light.
- The poplars behind the hull works are three trees of their own heights and girths (40, 64 and 50 lu) at uneven gaps,
  and a young one.
- The grey cumulus has moved off the mast to the right, and its tower leans downwind (its base band and shadow moved
  with it), so it reads as weather passing over.

Total 89.8 KB of 110 KB; the fit guard passes.

### Viaduct Gorge, review round 3 nits (PASS)

1. **The glass-like band beside the right rim (fold in before the merge).** It was the near ground sheet's drop into
   the gorge: the sheet ends at the gorge's plan, and its inner wall showed behind the rims as a pale, lit turf face.
   That wall is the gorge's side, so `_vg_gorge_walls` (in `vg_far_paint`, before the light) paints it as the rims'
   rock, opaque, in beds of two tones that dip like the rims'. The rim now meets the slope in rock, and the gorge's
   sides seen through the arches are rock too.
2. **The empty slope right of the viaduct.** A dry-stone wall runs down the slope there in two lengths with a gate gap,
   and five cattle (brown, white, black, some grazing, some with their heads up) stand by it. All of it stays low and
   right of the gorge, clear of the viaduct. I tried a cart track and a painted hay meadow as well; at the far strip's
   scale the track read as a fallen pole and the meadow's edge as a ruled block, so both came out.
3. **Not done:** the grid steps between the head peak's two rock tones, and the rims' block widths. Both come from
   draws that the spruces, marks and fit-guard placings after them depend on; changing them now would move what round 2
   settled. They remain open for a later pass.

Total 108.7 KB of 110 KB (far 37.2 KB of 38); the fit guard passes.

### Misty Moor, review round 3 nits (PASS)

- The three long stratus pieces over the abbey keep more of their thickness toward their ends and shred harder there,
  so they end by fraying into streaks instead of tapering to a point. To stay inside the back strip's budget the deck's
  finest edge noise came out (back 14138 B of 14336).
- The near hawthorn's lee end has nine long, whippy shoots streaming out past the crown, with small leaf tufts along
  them, so its outline breaks where the wind leaves the longest growth.

Total 86.4 KB of 110 KB; the fit guard passes.

### Castle Hills, review round 3 nits (PASS)

- The crag's blocks have crisp arrises (their superellipse exponent doubled) and four darker stone tones. In
  `ch_far_paint` the rock under the walls is a step darker than before, and the blocks' faces turned from the sun (to
  the right) a further step, so the crag reads as rock in light and shade, not as stacked pillars.
- The wheel pit: the water in front of the wheel is now a thin surface behind a dark coped wall (it was a pale box whose
  whole side showed), with a darker band in the wheel's shadow and a white break where the paddles strike. The spill
  lies only downstream, on the water. The mid strip's race got the same darker coping and shadow band.

Total 99.8 KB of 110 KB; the fit guard passes.

### Viaduct Gorge, review round 4 (FIX)

1. The glassy band right of the right rim. The cause was the near sheet's shoulder: by the rims the hillside keeps its
   height and wraps the rims' ends, and on the right that shoulder stood out past the rim's rock as a pale vertical
   edge with a shaded wedge beside it. The wrap is now kept only by the left rim; on the right the slope falls as it
   does everywhere else, so the rim's rock end meets the slope directly, with no pale edge, no wedge and no lip
   (checked in the opening view at desktop 2x and on the phone 1x board).
- Nit: the dry-stone wall still read as poles at 1x after it was darkened and thickened, so it is dropped, as the
  review allowed; the cattle stay where they were (their random draws are kept).

Total 107.6 KB of 110 KB; the fit guard passes.
