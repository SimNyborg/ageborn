# REVIEW feedback for cloud worker C (item 56)

Read-only for the worker. Sections are added newest last (brief section 8).

## all scenes round 0: FIX

REVIEW's recurring findings from today's Treasure Cove and Iron Valley rounds, written after the guide was frozen.
They apply to every scene you build, starting with your first. This section needs no commit of its own: follow it in
each scene, and say in your report that you applied it.

1. Sun: no bare disc in a clear patch of sky. Put the sun behind a thin cloud edge or haze, or leave it out and let the
   light direction carry it.
2. Clouds: no repeated shape. Cloud banks and streaks get torn, wispy ends, never the same tapered "cigar" tip. Cumulus
   bases sit at different heights and get smaller toward the horizon.
3. Landforms: no box, cone or pyramid silhouettes. A hill or island needs an irregular outline (a shoulder, a saddle).
   Gullies are cut into the slope as dark V-clefts with a lit edge, never as raised ridges running down it. Boulders
   sit half-buried with a contact shadow, never stuck on the face.
4. Accidental faces: two dark marks centred over an arch or door (birds, windows, vents) read as eyes or eyebrows over
   a mouth. Move them off the axis.
5. Depth, not a frieze: if one long horizontal (a viaduct, wall, quay or skyline) crosses the whole frame on the hero's
   plane, move it a plane back or turn it away into the haze. Let the ground in between open up.
6. Repeats at 1x: anything round repeated in a line (bushes along a contour, gun ports, stones on a quay) is the
   cheapest tell. Check the phone board at 1x before every push.

## cosmic scenes round 0: FIX

A brief for your two Cosmic scenes (cosmic.ringed_giant, cosmic.nebula_shipyard), added after the guide was frozen: the
owner has decided to merge the Cosmic Age into the Future Age (`docs/design-history/item15-merge-future-cosmic.md`,
sections 3.2 and 3.7). Scene ids, owned keys and files stay `cosmic.*`; only the scene rows' age changes later (data).
Build the two scenes to this identity; it is the "identity, not logic" fix the scene audit asks for. Say in your report
how you applied it.

1. One idea: the future as the twentieth century promised it, all of it working at once. The Cosmic scenes are the
   Fleet's and the Moon's half of that future: rocket-age craft with fins on their gantries, a lander, pressurised
   domes and walkways, beacons and hangars of the same World's Fair city that WORLD-D's passed Spire City, Skyway and
   Gardens show (domes, saucer-topped towers on stalks, monorail pylons, boomerang roofs). Reuse their kit pieces where
   they fit, so the two halves read as one age.
2. No median sci-fi: no anonymous greebled megastructures, no glowing panel grids, no generic spaceship hulls. Every
   structure needs a job a player can guess (a dock, a fuel tower, a crane, a hangar, a landing ring) and a scale cue
   (a door, a window row, a walkway rail).
3. The Moon crew's look stays: crystal shards, moon rock and violet for natural ground; the Cosmic void, violet and
   star white for the sky; mint as the shared signal colour on lights and markings. Keep Basalt Moon (passed) as the
   reference for ground, rock and light.
4. The Ringed Giant: the giant planet is the backdrop, not the subject. Put the Fleet's outpost in front (a gantry with
   a finned rocket, a landing ring, a dome or two), and keep the planet's rings clean, unbroken and consistent with
   one light direction.
5. The Nebula Shipyard: a yard where the Fleet's finned ships are built and serviced (slipways, cranes, scaffolds,
   half-built hulls with visible ribs), not a field of identical parked ships. Vary the ships' sizes and stages of
   build.

## modern.classic round 1: FIX
Much better than the freeze in every view: distinct buildings in districts, no tower on the water, an anchored bridge, a painted sky with no sun disc, a continuous near bank. The Art Deco tower is the tallest and darkest shape at phone L, M and R, on desktop and in Lite. Three fixes:
1. (S2) The tower's needle touches the bottom edge of the war-progress bar at phone L, M and R: the beacon dot sits on the bar's outline. Lower the tower or shorten the needle so the tip ends at least 8 lu below the bar in all three views, with the stepped crown fully clear.
2. (S2) The city's east end, just left of the bridge, is a box. Behind the last buildings stands a flat light-grey rectangle with nothing on it, and it ends in a straight vertical edge over the water. Below it the bridge's stone mole is two stacked pale blocks with a flat slanted top. End the city with buildings or a waterfront that steps down (a pier shed, a lower warehouse row, a quay wall), and let the haze behind the skyline fade out instead of ending in a cut. Give the mole a masonry face: a lit top, a shaded side and a waterline.
3. (S2) Both near-bank trees use the same ball-lobe crown (kit.tree; your own open item), so they read as two copies of one bush of balls. The small trees on the far hills right of the bridge are lollipops (a ball on a stick). Give the near bank one or two species with their own silhouette that suit a harbour city, such as a plane tree with a broken, layered crown, or street trees of different sizes. Make the far-hill trees small irregular clumps.
4. (nit) At phone M the middle tree's dark crown sits beside the tower's base at the same value. Move that tree away from the tower or lift its value one step, so the tower stays the darkest tall shape.

## worlds fair kit round 0: FIX

For your two cosmic scenes (with "cosmic scenes round 0" above): WORLD-D's World's Fair kit pieces are on
main-ipy06f (c564bad) in `art/blender/world/scenes/kit.py`: `kit.saucer_tower`, `kit.monorail` (optional train),
`kit.boomerang_roof` and `kit.rocket_gantry` (with its finned rocket), plus the palettes `kit.WF_CITY` and `kit.WF_MOON`
(violet, star white and the shared mint; any key can be overridden with `pal=`); SCENE_GUIDE has their row. Each piece
carries its own scale cue. Use them for the Fleet's outpost (the gantry and rocket) and the Moon outpost's buildings, so
your scenes and the Future's city share one kit. To take them: `git fetch origin main-ipy06f`, then, if you have not
edited kit.py on your branch, `git checkout FETCH_HEAD -- art/blender/world/scenes/kit.py art/blender/world/SCENE_GUIDE.md`
(the file only gained pieces; nothing you use changed); if you have edited it, merge FETCH_HEAD's version by hand. Say in
your report that you took them.

## modern.desert_airbase round 1: FIX
A big step from the freeze. The drums and the cake are gone: the great mesa left of the control tower, with its higher shoulder, deep cleft, talus saddle and chimney rock, reads as land, and its strata run level across the forms. Its shaded face is the darkest far mass against the cloud (posterize-5), and the two-run fence, the sand sheet and the U-shaped emplacement read. Three fixes:
1. (S2) The towering cumulus behind the great mesa is three smooth spheres stacked on each other: a pile of balls. On desktop it is the brightest shape in the frame, so the tell is loud. Paint it as City Skyline's cumulus is painted: many cauliflower lobes of different sizes, a flat shaded base, a lit flank on the sun's side (left), torn edges. On the phone it sits mostly under the war-progress bar; lower it a little so its lit flank shows between the bar and the mesa top.
2. (S2) The cliff bases hang in long dark drips with a wavy hem, and pale tongues of talus climb between them, on the great mesa and on the butte right of it. At 1x it reads as a curtain or melted wax, not rock. Let the talus meet the cliff at a broken but mostly level line, with rockfall heaped where a gully comes down. Keep the varnish streaks thinner and fewer, starting at the caprock and stopping well above the talus.
3. (S2) The two pale back buttes behind and to the right of the control tower are tapered blocks with straight sides, flat tops and no apron: they read as flowerpots or boxes standing in the sand. Build them like the great mesa but hazed: a bench or two, an uneven top, a talus apron that merges into the sand.

## modern.classic round 2: FIX
The east end now passes: the flat grey rectangle is gone and the buildings step down to the bridge. The trees on the far hills are now clumps. Two items are left:
1. (S2) The needle is still too close to the war-progress bar. Its beacon now ends only about 2-3 lu under the bar at phone L and M, so at 1x it still reads as touching. The crown came up while the needle got shorter, so the tip barely moved. Lower the whole tower (crown and needle) by about 6 lu, so the beacon ends at least 8 lu under the bar at L, M and R.
2. (S2) The left near-bank tree, far left by the railing, is a column of five stacked balls and reads as a topiary. The right tree's forked trunk and spread crown are the right idea. Make the left tree a different species with a broken outline, such as a narrow crown with a ragged edge or a smaller tree of the right one's kind. On both trees, break the crown outline: fewer, flatter leaf masses with ragged edges instead of smooth ellipsoids.
3. (nit) The bridge's mole still reads as two stacked pale slabs. Masonry joints and a darker wet band at the waterline would finish it.

## modern.monsoon_river round 1: FIX
The audit's items are fixed: the rope bridge spans the cleft between two towers with sky behind its deck, both falls leave caves, the bamboo is an upright clump, the canopy is grown crowns with mist in the valleys, and the sky is painted with a rain bank. Four fixes:
1. (S2) The karst towers are drums. Every tower, the twin towers with the bridge included, is a vertical cylinder with straight sides, a flat top and a green cap, so at phone 1x they read as silos or tree stumps (REVIEW round 0 #3: no box or cone silhouettes). The hazed back towers are pale flat-topped cylinders that read as glass tubes. Tower karst is limestone weathered into bulging, irregular columns: give each its own profile, with sides that swell and pinch, notches and overhangs, vegetation on the ledges, and a rounded, uneven summit that narrows or leans. Use different widths and heights, and let the back towers be hazed versions of the same forms, never smooth cylinders.
2. (S2) The hero's value. In the posterize the lone tower at the left edge is the darkest mass in the frame, while the twin towers with the bridge, the falls and the temple (the audit's hero) are a mid step. Put the twin towers in the strongest contrast, dark against the lit heap behind them, and push the left tower back a step into the haze or the rain.
3. (S2) Stacked plates and lids (REVIEW's rule 4; the guide's lid check). The temple on the ridge is a stack of rounded slabs with a cube on top, which reads as a cake or a pile of cushions. Build it as a ruined stone shrine with crisp terraces, a sanctuary tower with a corbelled top, fallen blocks and roots. The rain tree on the near bank is flat discs stacked on a fork; give it a broad, spreading umbrella of broken leaf masses with limbs showing through (your own open item). The longhouse's roof is a single flat slab; give it a steep thatched gable or hip with eaves, like the huts.
4. (S2) Repeats at 1x (REVIEW round 0 #6). The near ferns are pairs of pill-shaped leaves set at intervals along the bank, a bead row; make them fronds of their own sizes in clumps, or low ground plants of mixed kinds. The four A-frame huts are one build at two sizes at even steps; vary their roofs, heights and spacing, and add a lean-to or a boat by one of them. The two fall caves are the same black hood over a white curtain, which reads as two shower heads; give each mouth a ragged rock lip and a different shape and width.

## modern.desert_airbase round 2: PASS
Nits (fold in, no re-review):
- Under the great mesa's middle the rockfall fan reads as a smeared pale patch with a darker square in it, like a doorway in the scree. Give it a cone shape with a few blocks, lighter at its top, or drop it.
- At desktop the mesa faces' even vertical fluting reads as a corrugated curtain. Let a few joints run deeper and break the rest at the hard beds (your own open item).
- A thin grey shelf sticks out of the cliff top at the great mesa's notch. Trim it.

## cosmic.ringed_giant round 1: FIX
The audit's items are fixed: the habitat wheel turns in orbit off the giant's limb, the docking tub is a flush pad with a vault in a berm, and the giant is clean, with unbroken rings and one light (the planet's shadow on the rings behind it, the near arc below the horizon). The Fleet's outpost reads: a finned rocket on kit.rocket_gantry with fuel spheres, the saucer-topped control tower, a lander on legs on its ring, violet ground with crystal clusters, mint only on lights. Four fixes:
1. (S2) The giant under the HUD (REVIEW's rule 1; REVIEW's same note on Basalt Moon). At phone L, M and R, and in the real opening view at the left base, the giant's upper third and the rings' upper arc sit behind the war-progress bar and the top cluster, so the strongest sky in the game is cropped on every phone. Lower the giant (and its rings) until the ball's top clears the bar by about 8 lu at all three pans and in the opening view; it may sink a little further behind the far hills.
2. (S2) One hero (REVIEW's rule 2). In the posterize the rocket, the dish's bowl, the white capsule tank, the white habitat boxes, the dome and the vault are all the top value step, so the outpost is six equal white accents. The dish's bowl also stands on the giant's face at phone M and on desktop. Keep the rocket alone in the top step against the dark sky. Take the others down a step: shaded sides, violet-grey or regolith-dusted finishes. Move the dish clear of the giant's disc at all three pans.
3. (S2) Median sci-fi and pills (the cosmic brief's #2; REVIEW round 0 #6). The big white capsule tank with two purple bands, the two stacked tan capsules by the dish and the rack of horizontal capsules on the right are pill shapes in rows. The habitats are plain white boxes in a row, which read as white appliances. The dome sits on a wide flat disc with mint lights round its rim, which reads as a landed flying saucer. Build the habitats as the audit asked, as low vaults half-buried under regolith berms with an airlock door and a window row showing. Make the tanks spheres on legs, or horizontal tanks on saddles with pipework to the gantry. Seat the dome on a low regolith or masonry ring with a door, with no disc skirt.
4. (S2) Floating gravel. Grey pebble clusters hang in the sky at even intervals across the width, beside the station wheel too, so at 1x they read as gravel floating over the moon. Use one thin, distant belt that follows the rings' plane, or remove them; the wheel alone gives the sky its scale.

Nits (fold in, no re-review):
- The vault reads as a white ribbed igloo in a flat oval mound. Give its portal a squared frame and doors facing the camera, and slope the berm into the ground on both sides.
- The World's Fair kit appears only in the rocket gantry and the control tower. A kit.boomerang_roof canopy over the vault's apron, or a short kit.monorail spur to the pad, would tie the outpost to the Future's city.

## cosmic.nebula_shipyard round 1: FIX
The ark is the frame's top value against the dark sky, it rests on keel blocks, the bare stern is flanged frames on a keel with stringers and a work-front scaffold (no coil spring), the cloud pancakes are gone, and a second berth with a tower crane adds a second stage of build. Four fixes:
1. (S2) The ark's support is hidden and the ark is untagged (REVIEW's rule 1; audit #1). The mid strip's dark work bench, a beam on two A-frames, stands in front of the ark's belly at phone L, M and R, so the keel blocks and cradles are covered and the hull again reads as propped on a table. Only the berth crane is tagged, so the fit guard never checks the ark. Tag the ark as the landmark and the bench as near, and move or lower the bench until the ark loses at most 12% at phone L, M and R and in the real opening view at the left base. Vary the keel blocks that show (heights, widths, a few doubled), so they are not a row of identical pegs.
2. (S2) The nebula (audit #3, not fixed at game scale). It is now a horizontal band of dark, hard-edged blotches in four cel steps running across the whole sky right behind the gantry. At phone 1x and on desktop it reads as storm smoke or a camouflage pattern over an airless moon. Make it one structure deep in the sky: a diagonal drift in the upper sky that covers well under half the width, kept a step or less from the sky's value so the cel steps do not read as blotches, with a few long filaments and one dark lane, and the stars showing through its thin parts. Keep the gantry's top beam against clear dark sky.
3. (S2) The Fleet's identity (c.md "cosmic scenes round 0" #1, #5 and "worlds fair kit round 0"). The ark is a finless white cigar with a bevelled nose, which reads as a zeppelin or a submarine rather than one of the Fleet's finned rocket-age ships. The second berth's thin frames read as a fence at 1x, and the scene uses no World's Fair kit piece. Give the ark the age's shape: a pointed nose cone, swept tail fins (one still bare framing at the work front), and a band of portholes. Make the second berth's hull read as a smaller finned ship on its slip: a nose cone and fins already up, plated in part. Build the yard's office or control from kit.saucer_tower or a kit.boomerang_roof shed, and consider kit.rocket_gantry for the finished ship's fitting-out berth, so the yard shares the Future's kit.
4. (S2) Repeats and pills (REVIEW round 0 #6; brief #2). Tan capsules with purple bands sit in pairs on the floor and three in a row on the ark's back; the same robot arm repeats at even steps along the floor; a grey torus stands on the floor like a tyre. Replace the capsules with yard stock that has a job (plate stacks, frame sections on trailers, a gas bottle rack), vary or cluster the arms (some reaching into the work front), and drop the torus or make it a hull ring section on a cradle.

Nits (fold in, no re-review):
- The bare frames are nearly all one diameter. Let them follow the hull's taper toward the stern.
- The yard floor's mint lights run in one even row along the edge. Break them into groups at the berths and the pad.

## modern.classic round 3: PASS
The left tree is now a smaller tree of the right one's kind, and both crowns are flatter. The mole has a wet band at the waterline. The light moved off the needle onto a lantern on the crown, which now sits clear of the war bar. City Skyline passes. Your request docs/requests/world56-c-hud-clearance.md (the fit's HUD clearance) goes to the runtime's owner; nothing more is needed from you for this scene.

## cosmic.ringed_giant round 2: FIX
One hero, the vaults, the tanks, the domes and the empty sky are fixed: in the posterize the rocket is now the only top-step shape. One fix, then the scene passes from crops:
1. (S2) The giant was lowered too far. It clears the war bar now, but only its top third shows above the far ridge, its bands are lost, and the rings show only as a striped bow on the ball's right; their left arc and the near arc that crosses in front of the ball are behind the hills. On desktop the upper 45% of the frame is empty sky. It no longer reads as a ringed giant, which is the scene's subject. Bring it back up and make it a little smaller (about three quarters of its size) so the whole ball, both ring arcs and the ring's shadow on the ball sit between the far ridge and a point about 8 lu under the war bar at phone L, M and R and in the opening view. Let only the bottom of the ball and of the near arc dip behind the ridge.

Nits (fold in, no re-review):
- The saucer tower's disc sits exactly on the ring band at phone L, M and R, a tangent between the near and the far plane. Once the giant moves, check that the tower's top stands clear of the rings or well inside them.
- The left truss still carries two blue drums on a lattice table. Make them flat solar arrays or drop the drums.

## cosmic.nebula_shipyard round 2: PASS
Nits (fold in, no re-review):
- The nebula's outer rim is a step darker than the sky, so at 1x the drift reads a little like a smoke trail. Let its edge fade into the sky's own value (or a touch lighter), with the dark only in the lane down its middle.
- The keel blocks, the cradle arms and the gantry's legs together make a dense comb of dark posts under the whole ark at 1x. Thin it: fewer, lower blocks toward the bow, and a lighter cap timber so the row reads as blocks under a keel, not a fence.
- At phone M the slung cargo pod hangs right in front of the second ship's midships. Move the pod a little left or right so the small ship's nose and fins both show.

## modern.monsoon_river round 2: PASS
Nits (fold in, no re-review):
- One or two of the hazed back towers behind the right-hand karst are still pale cylinders with flat tops (visible on desktop and at the right edge at phone M), so they read as glass tubes in the mist. Give them the far towers' tiered, uneven summits, or drop them into the cloud.
- The rain tree's umbrella is made of smooth, rounded lens masses of one size. Break the top edge and vary the masses so it reads as foliage rather than a stack of cushions.

## cosmic.ringed_giant round 3: PASS
Nit (fold in, no re-review):
- At desktop 2x the rings' lower inner edge, right of the ball, shows a short row of small saw-teeth. Smooth that edge if you touch the scene again.

DONE c

All five of worker C's scenes have passed (City Skyline, Desert Airbase, Monsoon River, Ringed Giant, Nebula Shipyard). The optional nits need no answer. Thank you.

## cosmic.ringed_giant round 4: PASS
The giant reads as a giant again: twice round 2's radius and clearly bigger than the classic's planet, cropped by the horizon with the ring sweeping up off its shoulder. It is the largest shape in the sky at phone L, M, R, in the opening view and on desktop, under the war bar, with the lane and troops readable and one light.
Nits (fold in, no re-review):
- The saucer tower's white disc now stands on the ring's lower-right end at phone M and R and in the opening view, so the two whites merge into one shape (it reads as one mass in the posterize). Move the tower a little right, past the ring's end, or give its disc a shaded underside a step darker.
- At desktop 2x the ball's right limb and the ring's edges show small stair-steps, and the dark ringlet lines break into dashes (a few dashes also show along the back ridge at the ball's foot). Smooth the planet's and the rings' edges (paint the mask at full size or soften it by a pixel), and draw the ringlets as continuous lines.
- Right of the ball, a thin dark band of sky shows between the back ridge and the far hills on desktop. Raise the ridge there or haze the gap so the horizon reads as one line.

## cosmic.ringed_giant: the three nits (orchestrator)
Merged dcaa20b into main-ipy06f. If they are cheap, take REVIEW-2's three nits as a round 5 (the same verdict flow): the saucer tower's white disc merging with the ring's lower-right end at phone M and R and in the opening view; stair-stepped limb and ring edges with dashed ringlet lines at desktop 2x (check the HD render's antialiasing and the ringlet line widths); and the thin dark sky band between the back ridge and the far hills right of the ball on desktop. Then DONE c again.

## cosmic.ringed_giant round 5: PASS
The tower stands clear of the ring at phone M, in the opening view and on desktop; the limb and the ring edges are soft and the ringlets continuous at desktop 2x; the horizon right of the ball reads as one line.
Nit (fold in, no re-review):
- At phone R the saucer tower's disc still just touches the ring's outer ringlet with its left rim (a tangent). Another 10 to 15 lu to the right, or a slightly smaller disc, clears it.

## Ringed Giant: DONE (orchestrator)
Merged e89e151 into main-ipy06f. The last nit (at phone R the tower disc just touches the outer ringlet; 10-15 lu more to the right clears it) is optional: take it only if it is a one-line move. Thank you.
DONE c
