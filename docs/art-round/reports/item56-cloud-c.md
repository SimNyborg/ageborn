# Item 56, cloud worker C: report

Branch `world56-c`, from the freeze commit `9dc22c4`. Scenes, in order: `modern.classic` (City Skyline),
`modern.desert_airbase`, `modern.monsoon_river`, `cosmic.ringed_giant`, `cosmic.nebula_shipyard`.

## Setup check

- Blender's Python module 5.0.1 installed in `.venv-blender`; `npm ci` clean; Playwright's Chromium runs with
  `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium` (its own download is not installed in the cloud machine).
- `tools/art/scene/render.sh ../render/check industrial.classic`: no lint line, total 97.5 KB. All six files are
  byte-identical to `public/art/backdrops/industrial/classic/`.
- The polder's proof set made as the bar (`../proof/polder`).
- REVIEW's "all scenes round 0" section in `feedback/c.md` (sun, clouds, landforms, accidental faces, depth, repeats at
  1x) was read before the first scene and is applied in every scene below.

## City Skyline (`modern.classic`)

Status: done to the best of my judgement at game scale; see "still missing" for what I could not take further.

**Plan.** The hero is the Art Deco tower downtown: the darkest and tallest form, standing against the brightest cloud
(a low, warm-lit cumulus painted right behind it). Value ladder: near bank dark, the far city in three bands paler with
distance, the hills paler still, the sky deeper above. Light: a late-afternoon sun at the upper left (no disc; the
direction carries it), every block of the city on one street grid turned 9 degrees so its sunward side shows lit;
cloud shadows on the old wharves (left) and over the bay (right), the downtown and its river front in the sun. Trees:
planes and lindens in the park, oaks and Scots pines on the bluff and the headland, an old oak and planes on the near
bank.

**Audit items fixed.**
- S2 #1, the city as a carpet of one white block: rebuilt as distinct buildings in districts. A local block builder
  (`_cs_block`) makes crisp three-value blocks with four window types (punched grids for tenements and offices, tall
  pier bays for the towers, ribbon bands for the slab, big loft panes for warehouses). Left to right: the power
  station's turbine hall and two stacks on the old wharves, the park, the civic hall with its ribbed dome, the stepped
  tower with its patina cap, the Deco tower on its plaza, the slab, the church, rooftop water tanks on some tenements;
  gaps for cross streets; a hazed back row of a few tall towers.
- S2 #2, the tower block standing on the water: gone. The city's ground ends square at its quays; behind it the ground
  rises into the foot of the hills (no lake behind the town, no flat edge).
- S2 #3, the bridge landing on a grey mushroom: the city end is now a stone mole at the end of the quay with a masonry
  anchorage under the deck and an arched approach ramp up from the riverside street; the towers stand on caissons in
  the bay; the far end runs into the wooded bluff on the right.

**Else changed.**
- Sky: a painted late-afternoon design (`cs_sky`), warm tones, cumulus bases stepping down toward the hills, a tall
  tower of cloud high on the right for the desktop, frayed streaks at the horizon; runtime clouds off.
- Back: two wooded ridges as one terrain sheet each with shoulders and a saddle behind downtown (were round cushions).
- Light: `cs_far_paint` (side sun on every form from the normal pass, cloud shadows on the ground plan, the hero's dark
  stone graded deeper with a position mask, as in the cove) and `cs_mid_paint`.
- Near bank: one continuous terrain sheet in place of a row of cushions, level under the tracks; an iron railing of posts
  and rails in place of the chain "necklace"; the warehouse rebuilt with a real sawtooth roof (glazed north lights) and
  a tank on it; a pier shed under a three-value gable roof; the telegraph-pole row removed (it read as a fence over the
  city); the tank tower moved right (x 1090) so it never covers the hero, the quay crane, crates and truck moved with it.
- The tug now works along the city's quay (x 670 to -180) and never crosses the bridge's towers; the river is
  registered for the lane check.
- Tags: `deco tower` (landmark, far), `bridge` (landmark, far), `tank tower` (near, mid). The guard test passes.

**Self-checks.**
- Lint: no lint line.
- Posterize (`board_value`): the Deco tower is the darkest far form against the white cloud flank, the strongest
  contrast in the frame; the far city steps paler with distance, the sky is deeper above.
- 1x crop: no one-value roofs, no bead rows (the railing reads as a fence), nothing floating; the hero is whole and clear
  of the HUD at all three pans.
- Sizes: 97.8 KB of 110 KB (back 9.4, far 30.5, mid 47.5, props 3.2, thumb 4.5, json 2.6 KB); colour rule 0%.
- `npx vitest run src/visuals/test/backdropFit.test.ts src/visuals/test/backdropScenes.test.ts`: 51 passed.

**Proofs** (scratch, not committed): `../proof/modern.classic/board_{1x,value,hud,pairs,lite}_modern_classic.png`.

**Still missing.**
- The near trees come from `kit.tree` and still show lobed, ball-like crown edges at 1x (the kit's clump blobs). A tree
  builder with broken, flatter leaf masses would help every scene; that is a kit change, not mine.
- The near bank is a step lighter than the polder's; the hero carries the contrast, but a darker near plane would read
  stronger.

**Requests.** None.

**Local helpers** (in `modern.py`, not copies of kit functions): `_cs_wave`, `_cs_quads`, `_cs_block`, `_cs_saw`,
`_cs_deco`, `_cs_stack`.

## modern.desert_airbase (Desert Airbase)

**Plan.** The audit's S1 is the landforms: every mesa a grooved drum, the landmark a two-tier cake. Rebuild the desert
as land, not props: one height field per strip in which each mesa, butte and chimney rock is an angular plan with its
own top, a battered cliff and a talus apron, the aprons merging into saddles, gullies cut in as V-clefts. One great
mesa left of the control tower is the hero, dark against the brightest light. Round 0 on top: no sun disc, no cushion
bank, no row of identical sandbags, no fence across the whole frame.

**Audit items fixed.**
- S1 drums and cake: the old prisms and lathed talus cones are gone. `_DaForm`/`_DaField` build each strip's landforms
  as one ground (`kit.terrain_split`, zones top, cliff, talus, sand): angular plans with straight faces of their own
  lengths, tops at their own heights with a slight tilt, aprons that meet as saddles. The hero is a long block whose
  left end rises a step higher (a shoulder, not a centred tier), a deep cleft near its middle, a talus saddle to a
  detached butte and a chimney rock beyond it: a broken skyline. The far left has a butte and a spire, the far right a
  long low escarpment with clefts and an end butte, nothing tall over x 820-1000 (the sky themes' moons).
- Gullies are V-clefts cut into the edge (cliff and talus), fading down the apron as fans; under the side sun one wall
  lights and the other shades. Boulders lie half sunk in the talus, none on a face.
- Strata: `da_far_paint` lays the beds by world height from the depth pass (`DA_BEDS`: a slope-forming base, a dark
  shale parting, a massive pale sandstone, a ruddier bed, the pale caprock sandstone), so one bed runs at one height
  across every mesa with a faint dip; the caprock is the top of each cliff run, darker and redder, with desert-varnish
  streaks hanging from it in some columns. The cliffs' normals are smoothed along each row first, so the height
  field's steps do not read as planks.
- The back escarpments are the same engine, hazed: plateaus at their own heights, three benches (cliff, ledge, cliff),
  one high block split from its neighbour by a saddle, one spire; lit by the same sun (`da_sky` takes the normals).

**Round 0 applied.**
1. No sun disc (`celestial: none`); the sun stands high on the left, out of frame, and the light carries it.
2. `da_sky`: one towering cumulus over the desert behind the great mesa (the brightest light, the hero darkest against
   it), smaller heaps stepping down and shrinking toward the horizon on the right, a few torn streaks low along the
   horizon. The two long "cigar" veils of the first try were removed.
3. Landforms as above; no box, cone or pyramid silhouette (a spike left between a cleft and a plan corner on the
   hero's right end was found and removed).
4. No paired dark marks over a door.
5. The perimeter fence is two runs with a gate gap, not one line across the frame; the ground opens between the planes.
6. The cushion bank is one sand sheet (`_da_mid_ground`: a lip at the lane, ripples, sand drifted against the
   emplacement, dunes heaped behind the fence). The sandbags are a U-shaped emplacement round the windsock: sacks of
   uneven size laid overlapping in staggered courses, the top course broken, two short side walls; the scrub is sparse
   tufts of two tones over the whole field, not a band of balls along the runway.

**Self-checks.**
- Lint: no lint line.
- Value: the hero's shaded faces are the darkest far mass against the cloud's lit flank; the back escarpments pale
  under the haze, the near bank at full value.
- 1x (`board_1x`): no drum, no cake, no bead row; the hero whole and clear of the HUD at all three pans.
- Sizes: 104.1 KB of 110 KB (back 12.0, far 34.6, mid 43.5, props 5.3, thumb 6.2, json 2.6 KB); colour rule 0%.
- `npx vitest run src/visuals/test/backdropFit.test.ts src/visuals/test/backdropScenes.test.ts`: 51 passed.

**Proofs** (scratch): `../proof/modern.desert_airbase/board_{1x,value,hud,pairs,lite}_modern_desert_airbase.png`.

**Still missing.**
- The cliffs keep a fine vertical fluting from the height field at 2x; at 1x it reads as fluted rock. A cliff
  builder with real ledges (a step at each hard bed) would be the next step up.
- The quonsets, tower and planes are unchanged from round 3 (the audit raised nothing on them).

**Requests.** None.

**Local helpers** (in `modern.py`): `_da_noise`, `_poly_sd`, `_angular_plan`, `_DaForm`, `_DaField`, `_da_far_ground`,
`_da_forms`, `_da_mid_ground`, `_da_sandbags`, `da_far_paint`, `da_mid_paint`, `da_sky`.

## modern.classic round 1 (REVIEW FIX)

1. Needle (S2): the needle is cut from 53 to 18 lu and the shaft and setbacks lowered (the crown stands well clear of
   the bar at L, M and R). The tip itself still lands 6 lu under the HUD band on phone: the far strip is fitted to the
   band (`bandFit`, `HUD_CLEAR_LU = 6` in `src/`), so its tallest point always sits there whatever its height.
   Request: `docs/requests/world56-c-hud-clearance.md` (raise the constant to 8).
2. East end (S2): the city's ground behind the quay is a sheet whose east shore recedes toward the hills in a ragged
   embankment (no grey box, no vertical cut over the water); the waterfront row steps down to the wharf; the back row's
   last tower moved inland. The mole has a dark coursed face, a paved top, a pale coping at its edge and a dark weed
   line at the water; the approach ramp is darker under a pale parapet coping.
3. Trees (S2): `_cs_tree`, City Skyline's own builder: a London plane (low fork, three limbs, a broad broken crown of
   flattened leaf masses at several heights, limbs showing in the gaps) and a narrower street tree; the near bank has
   two planes of different sizes and a street tree, the quay park both kinds. The far hills' lollipops are small
   irregular clumps (`_cs_clump`).
4. Nit: the near trees are a step lighter, so the tower stays the darkest tall shape.

Checks: no lint line; 96.6 KB of 110 KB, colour rule 0%; the two vitest files 51 passed; proofs redone.

## modern.monsoon_river (Monsoon River)

**Plan.** The code already carried part of job 6 (a cave spring, an upright bamboo clump, a bridge moved onto the
cliffs) but the installed art predated it, and the jungle was still kit hills under a carpet of identical round crowns
with lumpy rock pillars beside the falls. Rebuild the far jungle as one ground with karst towers and a grown canopy,
put the bridge across a real cleft between two towers, paint the monsoon sky and the mist.

**Audit items fixed.**
- S1 bridge in the sky: the great fall now pours from a cave at the back of the cleft between two karst towers, and the
  rope bridge spans the cleft from tower top to tower top on two plank platforms, with sky behind its deck (the back
  wall is lower than the towers). Tagged `rope bridge` (landmark, far).
- S2 fall from a flat top: both falls leave caves in sheer limestone faces with creepers hanging from the brow, drop
  into plunge pools and run on as streams down their own gullies to the river.
- S2 bamboo: the upright clump of job 6 kept (about 150 lu wide, culms of their own heights, a few dead ones); the row
  of five equal moss balls at its foot is now four bushes of uneven size and spacing.
- S2 identical puffs: `_MrCrowns`/`_MrField` grow the canopy on the ground as crowns of their own sizes (emergent giants
  among them), in stands of one tone with strays, gaps of dark understorey; no outlines or specular highlights on the
  crowns, a soft high light from the left; mist lies in two torn bands along the valleys and between the ridges
  (`mr_far_paint`). The karst towers use the Desert's landform engine with a rounded crown (`dome`), sheer grey faces
  and almost no talus, in the far strip and the back.
- The temple ruin stands on the ridge (it stood on a cushion of canopy), creepers over its terrace fronts in place of a
  ring of floating bushes; palms in groups on the bank (they stood in the river).

**Round 0 applied.** 1: no sun disc, `mr_sky` paints a rain bank over the right with a slanting veil under its base,
a lit heap low behind the towers (the brightest light behind the hero), broken cumulus shrinking toward the horizon.
2: torn streaks only low on the horizon. 3: karst towers on angular plans, no cones; the near bank one sheet. 4: none.
5: the river bank's long horizontal is broken by the village, the bamboo and palm groups. 6: no round things in a row
(the moss balls fixed; the crowns are not separate balls).

**Self-checks.** Lint: no lint line. Sizes: 102.3 KB of 110 KB (back 13.5, far 32.3, mid 43.1, props 5.6 KB); colour
rule 0%. The mid strip is saved at q60 to fit its 48 KB (it was at the budget before too: the bamboo); at 1x its flat
colours show no artefacts. `npx vitest run src/visuals/test/backdropFit.test.ts src/visuals/test/backdropScenes.test.ts`:
51 passed. Proofs: `../proof/modern.monsoon_river/board_*`.

**Still missing.** The rain tree on the near bank keeps its stacked flat crown discs from round 3; the near ferns are
paired pill leaves. Both read at 1x but are the weakest near pieces.

**Requests.** None. **Local helpers:** `_MrCrowns`, `_MrField`, `_mr_ground`, `_mr_forms`, `mr_far_paint`, `mr_sky`
(and `_DaForm` gained an optional rounded crown, used only by Monsoon River).

## modern.desert_airbase round 1 (REVIEW FIX)

1. (S2) The cumulus behind the great mesa: painted as many small cauliflower lobes (`r_top` 0.055, `r_bot` 0.12 of
   its height, four turrets stepping down to the right) with a flat shaded base and the lit flank on the left; its top
   lowered from -482 to -426 lu so the flank shows between the phone's bar and the mesa top (checked on the 1x board).
2. (S2) The drips: the apron is now a straight scree slope (`_DaForm(scree=...)`, 0.62 rise per lu at its head) in
   place of the steep curve whose upper part the paint took for cliff, so the cliff meets it at a level, broken line;
   a fan of rockfall swells under each gully. The far forms' cliffs take 64% of their height (was 56%). Varnish streaks
   fewer (a stricter threshold) and thinner, fading out within 34 px-per-lu of the caprock, well above the talus.
3. (S2) The back buttes right of the control tower: caprock on scree cones (cliff 34-36% of their height), a bench
   between them, uneven tops (`rough`), aprons that merge into the sand; every back form now has a scree apron and a
   rough top. Sizes 102.8 KB of 110; lint clean; the two vitest files 51 passed; proof boards redone.

## cosmic.ringed_giant (Ringed Giant)

**Plan.** The giant as the backdrop, clean and lit from one sun; the moonlet as one ground of violet dust; the Fleet's
outpost built from WORLD-D's World's Fair kit; the docking tub replaced by a flush pad and a hangar vault.

**Kit taken.** `kit.py` and `SCENE_GUIDE.md` checked out from main-ipy06f (c564bad and later, as "worlds fair kit round
0" asks; I had not edited kit.py). Used: `kit.rocket_gantry` (the hero rocket on its gantry, `pal=kit.WF_MOON`) and
`kit.saucer_tower` (the port's control tower). Not used: `monorail` and `boomerang_roof` (the strip had no room for a
second transport line or pavilion without crowding the pad and the rocket).

**Audit items fixed.**
- S1 wheel on a stick: the habitat wheel turns in orbit in the back strip, off the giant's right limb in open sky (it
  stood in front of the giant's bands in the job 6 version), with its spindle, hub and a blinking light. On the ground:
  vaulted habitats under regolith berms, an airlock with a lit door, a walkway on legs to the dome (job 6, kept and set
  on the new ground), the relay dish on its lattice mast.
- S2 docking tub: the box with its dark hole and clamp arm is gone. The mid strip has a landing pad flush with the
  regolith (a deck of plates, a marking ring, uneven edge lights) where the yard shuttle stands, and behind it a hangar
  vault half buried in a long berm: a low arched portal with shut doors, a lit wicket door, a concrete apron.

**Cosmic brief applied.** Rocket-age craft on a gantry (the finned rocket, a fuel line to two fuel spheres on legs), a
lander on a landing ring (four splayed legs with footpads, a gold-foiled descent stage, a cabin with window and hatch,
a ladder), pressurised domes and walkways, beacons, a hangar. Every piece has a job and a scale cue (doors, ladders,
windows, rails). Moon rock (boulders half sunk in groups by crater rims), crystal shards breaking through the dust in
four clusters of mixed sizes (`_rg_cluster`), violet-grey ground, mint as the signal colour (pad and ring lights,
beacons). The giant: one ball, its bands painted by latitude about its tilted axis with a slow wave and a storm oval,
a soft terminator on the right, the rings' shadow across the ball, the planet's shadow across the rings behind it,
ringlets with the dark gap (`rg_back_paint`, the same sun as `rg_light` on the far and mid strips).

**Self-checks.** Lint clean. Sizes 74.4 KB of 110; colour rule at most 0.01%. The two vitest files: 51 passed. Proof
boards in `../proof/cosmic.ringed_giant`. **Still missing:** the vault's berm reads a little like a flat mound from
the phone's view; the left truss with its two arrays is the same as before.

**Requests.** None. Local helpers: `_rg_crater_dz`, `_rg_shard`, `_rg_cluster`, `_rg_lander`, `_rg_far_ground`,
`_rg_mid_ground`, `rg_back_paint`, `rg_light`. Shared cosmic helpers (`dome`, `habitat`, `crater`) are only called.

## cosmic.nebula_shipyard (Nebula Shipyard)

**Audit items fixed.**
- S2 the ark floats: it now sits on keel blocks along its whole length (a concrete foot and a timber cap, their heights
  following the keel line, spaced unevenly), and four cradles hug the hull: a sole on the floor, two arms rising to the
  turn of the bilge with braces and pads against the plating. The old thin struts under the plated half are gone.
- S2 the ribs read as a coil spring: the bare stern is frames, not hoops. Each frame is a flanged rib (outer and inner
  flange, web ties), deep at the keel and slight at the crown; the three aft frames are still open U's rising from the
  keel; the turn toward the camera dropped from 22 to 9 degrees; a deep keel beam; stringers run only where frames are
  closed. The work front: plates fitted aft of the seam in strakes of their own lengths (a ragged edge, darker for
  unpainted), a scaffold tower with five platforms at the front, the welding point kept.
- S2 the nebula is pancakes: the felt blobs are gone. `ns_nebula` paints one nebula as a drift rising from the lower
  left, warped by large-scale noise, with ridged filaments along it, two dark dust lanes across it and a hot young
  star in its heart lighting it (warm white core, dusty violet, a cool grey-teal at its thin edges). It is painted at a
  third of the size and scaled up, and its alpha is stepped in four cel levels: a smooth alpha took 19 KB of the back
  strip's 14 KB budget; the steps read as layered cloud like the painted cumulus elsewhere.

**Cosmic brief applied.** Ships of different sizes and stages: the ark half plated in its drydock, and a second berth
on the right with a smaller hull just begun (keel blocks, keel beam, six open frames stopped at their own heights,
two stringers) and a tower crane lowering the next frame (tagged `berth crane`). The distant blob hulls are down to
one finished ship far off in orbit.

**Self-checks.** Lint clean. Sizes 94.0 KB of 110 (back 13.8 KB); colour rule 0%. The two vitest files: 51 passed.
Proofs in `../proof/cosmic.nebula_shipyard`. **Still missing:** the second berth's frames are thin at 1x; the yard
floor's even mint light row and seams are unchanged; the mid strip is unchanged from round 3.

**Requests.** None. Local helpers: `_ns_fbm`, `ns_nebula`, `_ns_berth`.

## End of session

- **Scenes at the bar (all committed, lint clean):** modern.classic (round 1 answered), modern.desert_airbase (round 1
  answered), modern.monsoon_river, cosmic.ringed_giant, cosmic.nebula_shipyard.
- **Rounds answered:** all scenes round 0, cosmic scenes round 0, modern.classic round 1, worlds fair kit round 0 (kit
  taken from main-ipy06f, used in Ringed Giant), modern.desert_airbase round 1.
- **Local copies and requests:** `docs/requests/world56-c-hud-clearance.md` (raise `HUD_CLEAR_LU`). `_DaForm` in
  modern.py gained optional `dome`, `scree` and `rough` (defaults keep its old behaviour); no shared helper changed.
- **Setup check:** `npx vitest run tests/integrity src/visuals/test`: 73 files, 4124 passed, 1 skipped.
  `sizes.py`: `sizes: OK`.
- **Questions:** none.

## modern.classic round 2 (REVIEW FIX)

1. (S2) The needle: the strip's highest point is always fitted 6 lu under the HUD (`bandFit`, `HUD_CLEAR_LU = 6`), so
   lowering the tower alone cannot move its tip (round 1's finding). This time the needle is shortened from 18 to 12
   lu and the aircraft light moves off its tip onto a lantern on the crown, 12 lu lower. The tower is still the far
   strip's highest point (layers.json `top` 347), but on the HUD board its tip, and the light below it, now sit well
   clear of the war bar at L, M and R (checked on `board_hud`). I have not traced why the clearance grew more than
   the 6 lu cut; the request to raise `HUD_CLEAR_LU` still stands for a real fix.
2. (S2) The near-bank trees: the left one is now a smaller tree of the right one's kind (a London plane, 64 lu), and
   both crowns are fewer, flatter leaf masses (9 in place of 13, height 0.42-0.56 of their width), each angular and
   jagged (`p` 1.6, `jag` 0.42) with two torn tufts at its rim, so the outline is broken; the trunk's fork and limbs
   show in the gaps. The park trees in the far strip use the same helper and changed the same way.
3. (nit) The mole: a dark wet band above the waterline and staggered vertical joints in its two courses.
Sizes 92.6 KB; lint clean; the two vitest files 51 passed; proofs redone.

## modern.monsoon_river round 1 (REVIEW FIX)

1. (S2) The drums: the karst towers are a new form, `_MrKarst`, in place of the shared butte form. Each is two to four
   tiers of its own heights; each tier's wall rounds over at its top into a ledge (the ledges carry the canopy), the
   next tier rises further in and set off to one side, so the side swells and pinches and the whole tower leans; one
   to three V notches cut down its face; the summit is a rounded, uneven crown set off-centre. The back strip's
   towers are the same form, hazed, broader and lower, so they no longer read as pale tubes. The cleft's back wall is
   lower (top 136) and the great fall's lip with it, so the rope bridge, now anchored on the two summits, has sky
   and the lit heap behind its deck.
2. (S2) The hero's value: the twin towers and the cleft wall take a darker rock (`tone` 1), the darkest mass in the
   far strip, against the lit heap; the lone left tower is pale (`tone` 2), smaller and set back into the haze.
   Checked on `board_value`.
3. (S2) Plates and lids: the temple is a ruined shrine of three crisp terraces (each with a lit lip), a stair up its
   front, a sanctuary with a dark door and a corbelled top of five inward-stepping courses to a finial, fallen
   blocks at its foot, roots and creepers over the terraces. The rain tree is a short trunk forking into five limbs
   bent at elbows, under one broad low umbrella of 24 jagged leaf masses in two layers. The longhouse has a steep
   thatched hip with deep eaves and a ridge roll.
4. (S2) Repeats: the ferns are clumps of fronds of their own sizes (each frond a narrowing, bending blade) at uneven
   spacing, with low broad-leaved plants among them. The huts differ in height, spacing and roof (one hipped, one
   steep, one low), and the first has a lean-to with a log pile. The two cave mouths are different shapes (a wide
   low mouth, a tall narrow one), each with a ragged rock lip.
Sizes 103.3 KB; lint clean; the two vitest files 51 passed; proofs redone.

## cosmic.ringed_giant round 1 (REVIEW FIX)

1. (S2) The giant under the HUD: the back strip is not pinned to the HUD (only far and mid are), so lowering works
   here. The giant sits 120 lu lower (z 2) and the back strip gains the moonlet's farthest hazed ridge across its
   foot (the strip's frame cut the ball's lower edge straight otherwise). On `board_hud` the ball's top now clears the
   war bar at L, M and R.
2. (S2) One hero: every outpost hull other than the rocket takes a dusted violet-grey (`RG_DUSTED`, `RG_DUSTED_DK`),
   a step under the rocket's white: the vaults, the dome's ring and door, the sphere tanks, the fuel tanks, both dish
   bowls, the vault's portal. The near dish's mast is lower (bowl top at z 140, not 232), so its bowl stands against
   the far ground, clear of the giant's disc at L, M and R.
3. (S2) Pills: the far habitats and the mid habitat are vaults half buried under regolith berms that slope into the
   ground (`_rg_vault`: the curved roof and a strip of front show, a squared airlock with a lit door at one end, a
   window row); no bands. The cargo pods by the antenna are pressure spheres on legs with equator girders and a
   pipe header (`_rg_sphere_tanks`). The rack of capsules is two long fuel tanks on concrete saddles, piped into a
   header that runs toward the pad, with a valve wheel. Both domes sit on a low ring of regolith bags with a door
   facing the camera (`_rg_dome`), with no disc skirt and no rim lights.
4. (S2) Floating gravel: the asteroid belt is removed; the wheel alone gives the sky its scale.
Nits: the vault's portal is a squared frame (jambs and lintel) with two flat doors facing the camera, panel lines and
its seam, and its berm slopes down at both ends; a `kit.boomerang_roof` canopy stands over the apron's crew door.
Sizes 65.3 KB; lint clean; the two vitest files 51 passed; proofs redone.

## cosmic.nebula_shipyard round 1 (REVIEW FIX)

1. (S2) The ark's support and tags: the goliath crane (the "work bench" on two A-frames) is gone from the mid strip,
   and nothing tall stands in front of the ark's belly at L, M or R. The ark is tagged as the far landmark, the two
   floodlight masts as near pieces; the fit guard passes. The keel blocks vary: each its own width and depth, every
   fourth doubled, the caps in two timbers, the spacing 21 to 35 lu.
2. (S2) The nebula is one drift deep in the upper sky, right of the dock's top girder (from x 860 to 1480, rising to
   the left: about a third of the width), in colours a step over the sky's, with three long filaments past its ends,
   one dark lane down its length and a small young star in its heart; the stars show through where it is thin. The
   gantry's top beam stands against clear sky.
3. (S2) The Fleet's identity: the ark has a pointed nose cone, swept tail fins at the stern (the near one plated with
   a violet stripe, the dorsal one still bare framing) and one even band of portholes between two dark strakes. The
   second berth is a smaller finned ship on its slip: the nose cone up and plated, four ring frames with stringers
   behind it, a plated fin and a bare one at the stern. The yard's control is a `kit.saucer_tower` between the
   berths, in place of the fuel spheres.
4. (S2) Repeats and pills: the tan capsules are gone: the floor carries plate stacks on dunnage, a gas bottle rack and
   a frame section on a flatbed trailer (where the torus stood); the tow line in the sky is a yard tug towing two
   strapped plate bundles. The welding rigs are clustered by the work (two together in different poses, one apart,
   lower).
Nits: the bare frames follow a stronger taper toward the stern; the floor's mint lights are in groups at the dock's
ends and middle, the berth and the tower.
Sizes 82.0 KB; lint clean; the two vitest files 51 passed; proofs redone.

## modern.desert_airbase round 2 (PASS, nits)

- The rockfall fan under the great mesa's gully is dropped: the scree under it is now one clean cone.
- Not done: the deeper joints in the mesa faces' fluting and the thin shelf at the great mesa's notch. I could not
  isolate the shelf in the far form's height field in the time I gave it, and the joint pass needs a change to the
  shared face painting; both stay open nits for a later pass.
Sizes 102.9 KB; the two vitest files 51 passed.

## cosmic.ringed_giant round 2 (REVIEW FIX)

1. (S2) The giant is back up and smaller: radius 64 (from 168), centre z 108, so the whole ball, both ring arcs, the
   near arc crossing in front and the rings' shadow on the ball show between the far ridge and the war bar at L, M
   and R (`board_hud`); only the ball's foot dips behind the back strip's hazed ridge (now lower, 40 lu). It is
   smaller than the three quarters asked for: the back strip's frame (`BACK_FRAME`, screen y -600 to -180) cuts
   anything below screen y -180, and the bar's clearance caps the top near -305, so the window for the whole ball
   is about 125 lu; a bigger giant needs a taller back frame (a runtime change outside my paths).
Nits: the saucer tower's disc now stands well clear of the rings at L, M and R. The left truss's two arrays are
thin flat panels tipped up toward the sun (no drums).
Sizes 63.8 KB; the two vitest files 51 passed; proofs redone.

## cosmic.nebula_shipyard round 2 (PASS, nits)

- The nebula's colours are a step lighter, so its rim fades into the sky or a touch above it; the dark is only in
  the lane down its middle.
- The keel blocks thin out toward the bow (spacing 1.7 times forward of the seam) and their caps are a lighter
  timber, so the row reads as blocks under a keel.
- The slung hull plate in the mid strip moved 94 lu left (the short floodlight mast moved right to make room): at
  phone M the second ship's nose and fins both show. At M the plate now stands in front of the control tower's
  shaft; the saucer top stays clear.
Sizes 79.6 KB; the two vitest files 51 passed; proofs redone.

## modern.monsoon_river round 2 (PASS, nits)

- The three hazed back towers behind the right-hand karst (x 1080, 1160, 1250) are dropped into the rain bank that
  stands there; the back strip keeps its left group and the one at the right edge, which have the tiered form.
- The rain tree's umbrella mixes masses of four sizes, more jagged and of their own heights, and nine small torn tufts
  break its top edge.
Sizes 103.3 KB; the two vitest files 51 passed; proofs redone.

## Close

All five scenes passed review (`DONE c`): City Skyline, Desert Airbase, Monsoon River, Ringed Giant, Nebula Shipyard.
Open optional nits, not done: Desert Airbase's fluting joints and notch shelf; the saw-teeth on the Ringed Giant's
rings' lower inner edge at desktop 2x; the request to raise `HUD_CLEAR_LU` stays with the runtime's owner.

## cosmic.ringed_giant round 3 (orchestrator: the giant again, after the R3 look review)

- The giant is a giant again: radius 136 (round 2: 64; the classic's planet: 100), centre z 38, so it rises behind
  the moonlet's far ridge and the horizon crops it to a great cap, its top about 8 lu under the war bar at phone L,
  M and R. The rings roll 24 degrees and open 20 degrees toward the camera, so their far arc sweeps up off the
  ball's right shoulder in one wide bright band (the near arc and the left tip set behind the land).
- The back strip's hazed ridge is back to 60 lu, so the back frame's straight cut under the ball never shows.
- Boards next to R2's version and today's: `docs/art-round/reports/item56-c-rg/board_844x390.webp`,
  `board_1280x720.webp`.
Sizes 65.4 KB; the two vitest files 51 passed; proofs redone.

## cosmic.ringed_giant round 5 (REVIEW-2 nits, orchestrator)

- The saucer-topped control tower in the far strip moved from x 640 to 726, past the ring's lower-right end: at phone
  M and R and in the opening view its white disc stands on the dark sky and the hills, apart from the ring.
- The giant's and the rings' edges: the paint now fades in over a pixel at the masks' edges, and the ringlets are
  broad bands with a wider dark line and no fine ripple, so they read as continuous lines at desktop 2x. A few short
  dark dashes remain where bits of the rings' near arc show between the back ridge's lumps at the ball's foot.
- The dark band of sky between the back ridge and the far hills on desktop is closed by a paler, smoother swell
  behind the far strip's hazed ridge, plus a low hazed swell in the back strip right of the ball; the horizon reads
  as one line.
Sizes 65.9 KB; the two vitest files 51 passed; proofs redone.

## cosmic.ringed_giant: the last nit (after DONE)

The control tower moved 14 lu further right (x 740): at phone R its disc clears the ring's outer ringlet with sky
between them. Sizes 65.8 KB; the two vitest files 51 passed; proofs redone. All five scenes are done (`DONE c`).
