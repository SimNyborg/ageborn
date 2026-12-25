# REVIEW feedback for cloud worker B (item 56)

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

## medieval.classic round 1: FIX

1. Broadleaf crowns (REVIEW's rule 4). `_crown_tree` builds every oak, lime and apple tree as 20 to 30 flattened lens pads of one size. At phone 1x the near oak at mid x -76 and the oak at x 1012 read as umbrella pines or acacias (stacked plates). They are also the darkest, strongest shapes in their frames: the left edge at phone L, the centre at phone R. The limes at x 128 and x 1404 and the orchard's apple trees read the same. Fix: build an English oak's silhouette. It needs a broad, domed crown, wider than tall, made of 5 to 8 big lobes of clearly different sizes (about 3 to 1). Break each lobe into small masses only at its edge. Leave sky holes where limbs show, let the lower lobes hang below the fork, and keep the top domed and lit, with the darkest value only on the undersides. Make the apple trees low and round-headed, of different ages, not small umbrellas. `kit.tree` with the "oak" or "linden" preset is an alternative; your far strip already uses it.
2. The willow at the pond (mid x 196). Its crown is a flat cap with nine fat hanging capsules. At 1x it reads as a palm or a jellyfish. Fix: a weeping willow has a tall, rounded crown in a light yellow-green. Many narrow curtains of different lengths fall almost to the water, and the trunk leans over the pond. If that cannot read at the mid strip's size, plant another species there, such as an alder or a pollard willow like the polder's knotwilgen.
3. The rock spur under the castle (audit #2, half fixed). The plate is gone, but the eight strata_cliff crags read as horizontal grey tiers stacked under the walls. At phone 1x and on desktop that is a stepped plinth or a tiered cake, not rock (round 0 #3: no box silhouettes). Fix: one outcrop with a crag's outline. Tilt the beds 15 to 25 degrees. Give the faces different heights, deep vertical joints and shadowed recesses. Make the top line ragged, and have the curtain walls' battered feet follow it, stepping down where the rock drops. Add scree fans below. Put the face in shade, about two value steps under the walls, so the pale walls stand on dark rock.
4. The mill and the pond (audit #1, not fixed at game scale). At phone 1x and on desktop the wheel stands on grass in front of the mill's stone base. The race, the sluice and the foam lie flat at the pond's height, so the 12-degree camera loses them. The pond's grey-teal has the meadow's value, so the swans sit on grass. Fix: make the water read from the low camera. Give the pond the sky's value (the polder's canals are the brightest band in its posterize), a dark bank lip along its near edge, and a reflection. Then do one of two things: dip the wheel's foot into a lit race in front of it, with a white spill; or make it an overshot wheel fed by a timber launder on trestles from the pond to the wheel's top, which reads in profile at this camera.
5. The hero's value (rule 2). In the posterize the castle's walls are the top step, and so are the downs and the horizon band around them. Only the towers' tops stand against the shower cloud, a mid step. The strongest contrasts in the frame are the near oaks and the poplars, black on white. Fix: lay the shower cloud's shadow on the downs behind and around the castle's hill, about two steps down, with the castle in a sunlit patch. Darken the rock (item 3). Let the near oaks' tops take the light, so only their undersides are the darkest step.
6. The hero is hidden at the pans (rule 1). The castle is guarded only against the near oak and the poplars, because nothing else is tagged. In a real battle's opening view (camera at the left base, as in the Lite shot), the lime at mid x 128 covers the castle's left third and the willow covers its gate. At phone M the mill's roof covers the right curtain. At phone R the thatched house and the barn hide the gate and the castle's foot. Fix: keep clear the band of the mid strip that slides across the castle between the left-base and right-base pans; nothing taller than a hedge may stand there. Move the lime and the willow left of it, and the mill and the farm right of it. Tag the lime, the willow, the mill and the farm buildings as near, so the guard checks them.

Nits (fold in, no re-review):
- The merlons are 3 lu teeth: rounded knobs at desktop 2x, a dotted line at 1x. Make them fewer and bigger: about 5 lu, with 3 lu crenels.
- The village church's tower (a p=7 box) reads as a round white tube under a needle spire, a minaret at 1x. Give it crisp corners, a belfry opening and the spire's broaches.
- The thin turret beside the keep is a pale pill with a rounded top. Give it a cap or crenels.
- The far downs are symmetric domes with rows of tiny trees on their crests. Give some of them a shoulder or a saddle.

## medieval.classic round 1b: FIX

1. This replaces item 6 of round 1 (stricter than the rule as written). Item 6, clarified: the castle must be clear
   (at most 12% covered) at the views where the camera rests: phone L, M and R, and the real opening view (the Lite
   shot). A mid piece may pass in front of it while the camera pans between them. Move the lime and the willow left and
   the mill and the farm right until those four views are clear, and tag every mid piece near the castle as near, so
   the guard checks it. If you have already done round 1's item 6, check it against this and keep whichever layout
   meets this text with the fuller middle ground.

## medieval.harbour_town round 1: FIX

1. The islands (audit #7, not fixed at game scale; round 0 #3). Both islands are the same build: a flat green dome on a grey rim. The strata beds' undersides show as anvil-shaped blocks under the rim, so at phone 1x (R) and on desktop they read as saucers or turtle shells hovering over the sea. Fix: make two different islands. One is a low rocky skerry; the other is higher, with a cliff toward the open sea and a grassy back that falls toward the harbour. Their rock runs down into the water with no ledge or overhang showing: beds stepping out, not in, at the waterline. Give each an irregular foot with surf on the seaward side and a calm lee.
2. The lighthouse at the mole's head (`kit.stone_lighthouse` with `band=HT["wine"]`) is a white tower with two red bands under a black lantern. That is the modern candy-stripe lighthouse, three centuries after the cogs, and it would fit ten other games. Fix: a medieval harbour light. Build a squat round or square stone tower in the mole's own stone, with a battered base, a parapet and an open fire basket (a cresset) or a small stone lantern on top, its smoke leaning with the wind. No bands.
3. Lids (the guide's self-check 2: no one-value roofs or slabs). (a) The crane house's roof is a flat slab with stripes and no pitch at 1x; the jib comes out of a box. Turn the house so a gable end shows and the jib leaves from it, or hip it so the ridge line and two slope values show. (b) The quay house with the pale yellow roof (left of the crane at phone M) shows one flat band: give it roof3's three values, a dark eave line and a ridge. (c) The hill town behind the waterfront is a pile of small cubes with pale flat tops and no gables. At 1x it reads as crates, not houses. Use fewer, bigger houses with gable roofs in two values and a dark eave, stepping up the hill in terraces, with the gables or the long sides all turned alike.
4. The net spread to dry on poles (right third, beside the stall) is a dark solid rectangle on two legs: at 1x it reads as a sign board or a blackboard. Fix: a net that is see-through and sags. Drape it in loops over a pole rail, light enough that the shed or the sea shows through it, with a line of floats along its edge, or hang two nets over the rail.

Nits (fold in, no re-review):
- The windmill is the sea's value in the posterize. Give its tower a step darker, shaded side, or set it against the island.
- The mole is a ruler-straight chain of pale capsules. Let it curve out toward the light (rising a little in screen y), with a darker seaward face.
- The fish on the stall's counter are a row of identical white ovals at even steps. Vary them, or show baskets.
- At desktop the church's terrace is a pale rounded tray. Give it coursed stone with a darker face and square corners.
- The round town tower in the middle has one dark round window, a cyclops eye at 1x. Use a slit, or two windows off the axis.

## medieval.misty_moor round 1: FIX

1. Light, sky and the hero's value (REVIEW's rules 2 and 3; the audit's "impressive" plan). The scene has no paint hooks. The sky is the default grey gradient with a row of soft round fog puffs along the horizon, the moor has no light or cloud shadow, and on desktop the upper half is empty grey. In the posterize the abbey is only one step under the sky, and the near hawthorn is the frame's strongest contrast. Fix: design an overcast sky in medieval.py (start from a design in skies.py). Give it layered stratus with torn, darker bases above, and one brighter break low behind the abbey's west front and tower, so the ruin stands two steps darker than the gap with the light showing through its tall west window (the audit asked for this). Lay that break's light on the ground plan as one sunlit patch on the abbey's rise (ground_light with depth), keep the rest of the moor in cloud shade, and light the forms from that side (sun_shade). Break the row of fog puffs into low banks of their own lengths, lying in the hollows between the hills.
2. The near hawthorn and its small copies (REVIEW's rule 4; audit #3, not fixed at game scale). `_mm_hawthorn` builds the crown from about 30 small rounded pads, each with an outline and a highlight. At phone 1x the near tree reads as a cloud-pruned niwaki or a bonsai, the pad tell the audit named. Fix: a wind-shorn hawthorn is a dense, low, ragged mass. Build one or two big crown masses sheared into a wedge, with a rough, twiggy windward edge and fine dark twigs showing through the underside. Drop the outline and the gloss on the clumps; the underside is the darkest value. Use fewer, bigger masses with broken edges, not many small beans. The rowan by the bothy and the slope trees follow it.
3. The stone circle (audit #7, half fixed). `_sarsen` builds its block with `box(..., p=7)`, which rounds every edge, so the stones, the lintels and the tall menhir read at phone 1x as soft grey capsules: gravestones or pills. Fix: crisp blocks (p 14 or more, or kit.faceted_box) with flat, slightly uneven faces, square shoulders, chipped corners and a broken top. Make each lintel a squared block resting on both uprights. Keep the fallen trilithon.
4. The abbey hidden at phone L (REVIEW's rule 1). At phone L the standing trilithon is in front of the tower's base and five of the circle's stones are in front of the arcade's feet, about a fifth of the abbey's box. Fix: tag the circle and the trilithon as near, and move them until the abbey loses at most 12% behind them at the views where the camera rests: phone L, M and R, and the real opening view at the left base.

Nits (fold in, no re-review):
- The heather mats are smooth, flat lilac lozenges, and in places they read as paving stones or puddles. Give them a bumpy, broken top edge, darker in the hollows.
- The granite tor is a stack of pale rounded cushions. Make the blocks crisper, with joints, and seat them in the turf.
- The ivy on the abbey is a few green ovals stuck on the walls. Make it trailing masses hanging from the wall tops.
- The far hills are symmetric pillows. Give some of them a shoulder or a saddle.

## industrial.viaduct_gorge round 1: FIX

1. The gorge does not read at game scale (audit #2; its "impressive" aim was "make the gorge deep and rocky so the viaduct spans something"). At phone 1x and on desktop the viaduct's piers stand on the meadow at the same level as the signal box and the water tower. The bedded rock shows only as a back wall through the arches, and the waterfall's plunge pool lies at the bank's height. The viaduct spans a meadow. Fix: build the gorge's near profile under the viaduct. Let the ground fall from both abutments in a V to the river, with the piers growing taller toward the middle on rock ledges; or carry the lower tier only across the deep part, where the piers stand on the gorge floor. Show the gorge's near rims as rock faces either side, and put the river and the plunge pool at the bottom, clearly below the signal box's ground. Where the river runs out toward the camera, let the mid strip's bank dip so the gorge floor shows at phone M.
2. The waterfall's source (audit #1, not fixed). The river is a pale ribbon on the smooth face of a green hill, and it starts at the hill's top with sky behind it: no catchment feeds it. Fix: bring it down from the snowfield (a peak must rise behind that hill at that x). Cut its course into the slope as a dark V-cleft with a lit edge (REVIEW round 0 #3), with trees along it, and drop it into the gorge in white steps.
3. Trees (REVIEW's rule 4; audit #5 half fixed). `_vg_scots_pine` hangs stacks of outlined, highlighted lens pads on its limbs, so at phone 1x the pine reads as an umbrella pine or acacia (stacked plates). The two birches' crowns are clusters of balls. Fix: give the pine's clumps a ragged, needle-tufted edge, with no outline and no highlight per lens. Vary them: some dense, some thin with sky through, flat-topped but broken, the darkest value underneath. Give the birches a narrow, open crown of hanging twig sprays, not balls.
4. The bank (REVIEW round 0 #6). `vg_mid` builds the grassy bank as 15 `rock` cushions at even 130 lu steps (`x = -300 + i * 130`), so a scalloped row of identical round mounds runs across all three phone views and the desktop. Fix: one continuous `kit.terrain` sheet with a gently rolling top, as Iron Valley's mid strip does (its job 6 note: "one continuous bank... in place of fifteen cushions").
5. Sky and light (REVIEW's rule 3; "is its sky a real sky?"). The scene has no paint hooks. The sky is the runtime's cloud band (`VG_SKY` `clouds: 0.8`), a row of soft round puffs along the mountains (REVIEW's round-1 note for the Future scenes: a band of identical round cloud puffs behind the skyline), and on desktop the upper 40% is a flat gradient. The land has no light or cloud shadow. Fix: set `clouds` to 0 and paint a mountain sky in industrial.py under a `VG_` name: cumulus building over the peaks, bases at different heights, smaller toward the horizon, torn ends. Lay cloud shadows and a sunlit patch on the ground plan (ground_light with depth: the viaduct and the portal in sun, one slope in shade), and light the rock from the side (sun_shade).
6. Landforms (REVIEW round 0 #3; the guide: faceted low-poly hills read as an asset pack). The green hills behind the viaduct have polygonal outlines with visible straight facets and corners, and the snow peaks are white cones on grey bases. Fix: soft masses (kit.green_mountain or kit.terrain) with shoulders and saddles, and forest following the slopes. Give the peaks rock ribs and snow lying in the gullies, not a white cap on a cone.

Nits (fold in, no re-review):
- The tunnel's rock cutting stands proud of the slope as a rectangular block, and no track bed links the viaduct's deck to the bore. Let the hill's surface wrap round the cutting, and show the line on its ledge.
- The spruces are many near-identical cones. Vary their crowns and heights.

## industrial.zeppelin_docks round 1: FIX

1. One hero (REVIEW's rules 1 and 2; the audit's plan: "make the moored airship at the mast the hero, bigger, its nose on the mast, the ground crew's lines, the hangars as the backdrop's mass"). In the posterize the strongest contrasts are the two white airships against the two black hangar mouths, then the two dark gas holders: four equal accents. The moored airship is smaller than the two at the hangars and only one value step from the sky. Fix: make the mast and its airship the one hero. Make the airship bigger than any other ship in the frame, with its nose on the mast's head, the ground crew's lines and a handling party below. Set it against the darkest mass of the sky (a cloud's shaded belly) or put its hull in shade against the brightest sky. Let the hangars drop back a step: haze them, and half-close one pair of doors so only one mouth is a black hole.
2. One build, repeated (ART-9: no identical props repeated in one view). `fauna.airship` appears four times at nearly one size: in front of each hangar, at the mast, and on the right. At 1x that is four cream sausages. The two hangars are also one build at one span. Fix: keep the hero at the mast. Let one ship come out of the left hangar nose first, with the rest of her hull still inside behind half-open doors. Drop the second hangar's ship, or make it a smaller non-rigid. Give the two hangars different spans, or a different door state each.
3. Things that float (REVIEW's rule 5). Two brown blocks on the far strip's right lose their feet in the haze band, so at 1x and on desktop they hover above the field. One sits behind the searchlight tripod; the other, right of it, is a brown tub in mid-air. Fix: ground them, so the field's edge crosses their base in front of the haze, or remove them.
4. The bank (REVIEW round 0 #6). `zd_mid` builds the field's edge as 15 `rock` cushions at even 130 lu steps (`-300 + i * 130`) in two alternating greens, so a row of flat cushions runs along the fence in every phone view and on desktop. Fix: one continuous `kit.terrain` sheet, as Iron Valley's mid strip does, with the cinder apron on it.
5. Sky and light (REVIEW's rule 3). The scene has no paint hooks. The sky is the runtime's cloud band (`ZD_SKY` `clouds: 1.0`), a row of soft round puffs behind the hangars; the desktop's upper half is a flat gradient; the field has no light or cloud shadow. Fix: set `clouds` to 0 and paint a sky in industrial.py under a `ZD_` name: calm airship weather, high streaks and a few cumulus with bases at different heights, smaller toward the horizon. Lay cloud shadows on the field with the mast in a sunlit patch (ground_light with depth), and light the hangars' vaults from the side (sun_shade).

Nits (fold in, no re-review):
- The hull under construction lies tilted, nose up, on its cradles. A hull being built lies level on its trestles.
- The town on the right-hand hill is a row of identical pale cubes with stick chimneys. Give the houses roofs and vary them.

## kingsmoat round 1: PASS
Nits (fold in, no re-review):
- Every stone carries the same pale crescent highlight. Vary a few: darker, mossy, a long through-stone, a patched repair.
- The turf patches on the bank are smooth flat ovals. Break their edges.
- The bank is the only part a phone shows between the deck cards, and apart from the stubs it is empty. A fallen palisade log or a worn path down to the water would give it one more object.

## medieval.classic round 2: FIX

1. The rock spur (round 1 #3, still open). `_ch_spur` now makes the crag from separate bed runs, each 18 to 34 lu wide and all tilted at the same 20 degrees, set side by side along the hill's right flank below the curtain. At phone 1x and on desktop they read as a row of leaning grey panels, like solar panels, a grandstand or a collapsed roof, not as rock; and the curtain itself stands on grass, with the "rock" beside it down the slope. Fix: make it read as one crag at phone 1x. Break the even sawtooth: vary each run's tilt (about 10 to 30 degrees), height and width (some blocks three times others). Cut deep dark joints between blocks, let a few blocks stand proud and one lie fallen, and let turf lap over the lower ledges so the rock grows out of the hill. Keep the mass under the walls, so the curtain's battered foot stands on the rock's top and steps down with it, rather than a long run beside the gate. This is the last item: if the crop reads as rock, the scene passes.

Nits (fold in, no re-review):
- The wheel's water is a pale rounded tray on the grass with soft ends. Square its ends into a stone-lined race, run it left toward the pond, and let the tail race leave to the right.
- At desktop 2x the oaks' lobes show flat polygon facets. Give them more subdivision, or break their edges with small masses.
- The mid hedgerows are still chains of rounded dark bumps at desktop. Vary the bump sizes and let the hedge's top run flatter between a few taller shrubs.

## medieval.harbour_town round 2: PASS
Nits (fold in, no re-review):
- The cliff island's grassy back is one straight, smooth ramp, a wedge silhouette at 1x and on desktop. Give it a knoll or a dip, and break the slope with a rock outcrop or two.
- At desktop 2x a few of the hill-town houses still read as boxes under their roofs. Give them a dark eave line, and seat their feet in the slope.

## medieval.misty_moor round 2: FIX

1. The stratus layers (REVIEW round 0 #2, the last open part of round 1 #1). The light, the break behind the abbey and the cloud shade work. But the sky's six or seven stratus layers are smooth lens bands stacked in parallel, each ending in the same tapered tip, so at phone 1x and on desktop the sky reads as a stack of cigars. Fix: tear the layers. Give their ends ragged, wispy edges of different lengths and let some break up into fragments. Vary their thickness and spacing so they are not parallel copies, and let one or two lower layers sag or thin out over the break. Keep the break and the light as they are. This is the last item: if the crop reads as a torn overcast, the scene passes.

Nits (fold in, no re-review):
- The near hawthorn's crown is one smooth, heavy loaf with an outline. Break its underside, so a few limbs show through gaps, and roughen the lit top edge into twigs.
- The rowan by the bothy repeats the same loaf at a small size. Thin it a little, so it is not a copy of the near tree.

## industrial.viaduct_gorge round 2: FIX

1. The viaduct hidden at the views where the camera rests (REVIEW's rule 1). The deeper gorge works, but the viaduct is smaller on screen now, and the fit guard sees only the pine, because nothing else near it is tagged. At phone L the signal box stands in front of the middle of the lower tier and two spruces in front of the left end, about a fifth of the viaduct. At phone M the water tower covers the right half's lower tier and the signal box the left end, again about a fifth. At phone R the water tower covers the left third and two spruces the right-middle arches, about a third. Fix: tag the signal box, the water tower and the spruces and pole near the viaduct as near. Move them, for example the signal box toward the portal end of the line and the water tower past the right abutment, until the viaduct loses at most 12% behind them at phone L, M and R and in the real opening view at the left base.
2. The snow on the head peak (round 1 #6's form is right; its finish is not). The snow follows the ground sheet's 7 lu grid, so at phone 1x and on desktop its edges are a staircase of square steps. That reads as a rendering glitch, on the largest shape in the sky. Fix: give the snow smooth, ragged edges that follow the gullies and ribs. Either paint it as a mask from height and slope with a soft, noisy edge, or build it as separate snow pieces with smooth outlines, not as cells of the sheet.

Nit (fold in, no re-review):
- The valley's spruces are sprinkled one by one at an even density over every slope, a polka-dot forest at 1x. Gather them into belts and clumps with open pasture between, densest along the cleft and the valley floor.

## industrial.zeppelin_docks round 2: PASS
Nits (fold in, no re-review):
- The bow coming out of the first hangar is drawn whole in front of the dark hall, so close up it floats in the mouth. Let the door edges and the hall's shadow cut it, so only the front of the hull is out.
- The five poplars behind the hull works are one spindle at even spacing. Vary their heights and gaps, or plant three of different sizes.
- The grey cumulus sits dead centre behind the mast, the same device as the cloud behind Castle Hills' castle. Shift it a little off the mast or lean its top downwind, so it reads as passing weather rather than a backdrop.

## industrial.viaduct_gorge round 3: PASS
Nits (nit 1 must be folded in before the merge; none needs a re-review):
1. A pale, translucent, glass-like band hangs along the outer edge of the gorge's near rims. It is clearest just right of the right rim, in the opening view and at phone L and M, and it reads as a sheet of glass beside the viaduct. It is probably a ground sheet's or skirt's edge, or a light patch's rim, drawn half-transparent over the rock. Remove it or make it opaque turf, so the rim meets the slope cleanly.
2. Now that the water tower and spruces have moved out, the valley floor right of the viaduct is a flat, empty green plane across half of the opening view. Give it something low that does not reach the viaduct: a field wall, a track to the signal box, a band of hay meadow, grazing cattle.
3. At desktop 2x the boundary between the head peak's two rock tones and the right hill's shading still follow the sheet's grid in small steps, and the rims' beds read as a regular grid of blocks. Smooth the first, and vary the block widths of the second.

## medieval.misty_moor round 3: PASS
Nits (fold in, no re-review):
- A few stratus pieces still end in a clean tapered point at both ends, most visibly the long one over the abbey's left at desktop. Let one or two more of them fray into streaks.
- At desktop the hawthorn's crown is still one heavy mass of smooth lobes. Break its outline a little more on the lee side, where the wind would leave the longest shoots.

## medieval.classic round 3: PASS
Nits (fold in, no re-review):
- At desktop 2x the crag's blocks all have the same soft, rounded corners and one light grey, so they read a little like stacked pillars. Crisp their edges, and put the faces turned from the sun a step darker.
- The water in the wheel pit is one pale flat slab at desktop. Give it a darker band under the wheel and a white break where the paddles strike.

## industrial.viaduct_gorge round 4: FIX

1. The glassy band beside the right rim (round 3 nit 1, still open on the right side). The side walls seen through the arches are rock now, and the band at the left rim is nearly gone. But just right of the right rim, at phone M and in the real opening view at the left base, a pale vertical edge still runs from the deck's end down to the bank. Beside it is a darker, see-through green wedge, and over it a pale curved lip under the deck's end; together they still read as a pane of glass standing next to the viaduct. The ground sheet's drop into the gorge reaches further right than the rim's rock does. Fix: carry the rim's rock (or opaque turf in the slope's own value) out over that whole drop, so the slope meets the rim with no lighter edge, no darker translucent wedge and no pale lip. This is the last item; it passes from a crop of the opening view and phone M.

Nit (fold in, no re-review):
- At the far strip's scale the dry-stone wall on the slope is a thin pale line in two lengths, so at 1x it reads as two fallen poles across the meadow. Make it a step darker than the grass, a little thicker, with a broken top and a gap where it meets the gate, or drop it and keep the cattle.

## industrial.viaduct_gorge round 5: PASS
Nit (fold in, no re-review):
- At desktop 2x a few dark slivers a couple of pixels wide stand just right of the right rim's top beds. They do not show at 1x; trim them if you touch the scene again.

DONE b

All six of worker B's pieces have passed (Castle Hills, Harbour Town, Misty Moor, Viaduct Gorge, Zeppelin Docks, Kingsmoat). The optional nits need no answer. Thank you.
