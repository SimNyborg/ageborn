# Scene logic audit: the 24 battle backdrops (owner item 56)

The owner (2026-12-24): "Many of the backgrounds are very AI-like, with illogical things such as crooked roofs and
things that make no sense. Fix it, so the backgrounds become beautiful and logical, not AI-like, so you get an
impressive feeling of playing the game."

This is the inventory the fix works from: for every battle scene, every element that is illogical, impossible or
generator-like, with a crop, a severity and a fix in the scene's own world, and what the scene needs to feel
impressive. It changes no art and no code. Track SCENE-AUDIT, branch `scene-audit` (from `orch-check` 459fd75).

## Summary

**The count.** 16 S1, 63 S2, 10 nits and 5 Lite findings over the 24 scenes.

| Age | S1 | S2 | Nits | Lite | Worst scene |
|---|---|---|---|---|---|
| Bronze | 5 | 15 | 2 | 0 | Hill Temples (every temple roof crooked, the stoa's roof floating) |
| Gunpowder | 3 | 3 | 3 | 2 | Treasure Cove (a fort on rock pancakes, a rope bridge to nowhere) |
| Medieval | 2 | 16 | 2 | 0 | Harbour Town (a mast with no ship, sails turning through its rigging) |
| Stone | 2 | 3 | 2 | 0 | Smoke Mountain and Glacier Valley (waterfalls from nowhere) |
| Modern | 2 | 6 | 0 | 0 | Desert Airbase (every mesa a drum, the landmark a cake) |
| Cosmic | 1 | 6 | 1 | 1 | Ringed Giant (a space-station wheel planted on a stick) |
| Industrial | 1 | 10 | 0 | 0 | Iron Valley (the brick works' roof slides off as a blade) |
| Future | 0 | 4 | 0 | 2 minor | Skyway Metropolis (ghost capsules: the median sci-fi city) |

**Why the backgrounds read as AI-made.** Almost nothing is wrong at random. The faults come from a handful of kit
builders and habits, so the fix should change those first; then every scene that uses them improves at once.

1. **Roofs that cannot sit on their walls** (WORLD-D's first cause, confirmed and widened). Three builders:
   - *The rhombus roof:* a 4-segment lathe turned 45° and then squashed (`kit.cube_house`, `terrace_row`, the
     bothy, the brick works, the signal box). The squash after the turn makes a rhombus, so the apex leaves the
     centre and one eave flares past the wall. Over a long hall it becomes a sliding blade (Iron Valley S1).
   - *The two-board gable:* `kit.temple` builds the roof as two boxes, each tilted with `rot=(0, ang, yaw)`, which
     cross at the ridge and miss the pediment's pitch, so every temple in Bronze has a lopsided roof (S1).
   - *Hand-placed slabs:* the stoa's roof is a separate tilted box that floats over its colonnade (S1).

   **Kit fix:** one roof module that builds gable and hip roofs in the building's own frame (ridge on the centre
   line, eaves equal, the eave line at the wall top), then turns the whole building. `kit.gable_roof` already does
   this right for gables. Retire the 4-segment lathe for roofs; a terrace gets one continuous roof.
2. **Things joined to nothing.** Six of the S1s are one object without its context (two of them job 5's new
   "near pieces"): a mast without its ship (Harbour Town), a galley's stern as a bent pipe (Aegean), rope bridges
   between sea stacks on the sand and from a post on nothing (Treasure Cove, Monsoon River), a station wheel on a
   pole that stops under its hub (Ringed Giant), a viaduct that runs into a chapel or stops in the air, a bare
   standard pole, a chimney beside its roof. **Review fix:** follow every structure to its feet, its ends and its
   way in (`ai-tells.md` X-4), on a crop, before it ships.
3. **Water without a source.** Every waterfall in the game springs from the top of a rock or a ridge: Smoke Mountain,
   Glacier Valley (both S1), Viaduct Gorge, Monsoon River; the gardens' sky bridge pours from mid-air. **Kit fix:**
   `kit.waterfall` takes its source (a stream course, a glacier's edge, a cave spring) and the lip is part of a slope
   that runs on behind it.
4. **Landforms as stacked primitives.** Rock and land are boxes and lathes with flat tops, flat bottoms and rounded
   edges: islands as stone pillows (Aegean, Harbour Town), a fort on rock pancakes (Treasure Cove S1), mesas as
   grooved drums (Desert Airbase S1) and tin cans (Basalt Moon), a hoodoo as a barrel, a city's side walls as
   cushions (the Siege S1), the gorge's cliffs as pebbles. **Kit fix:** landform builders with a foot that widens
   into the ground or the surf (talus, scree, foam), angular irregular plans, strata and joints.
5. **Scatter that ignores the ground** (WORLD-D's third cause, confirmed): bushes floating on the open sea (Treasure
   Cove), a tower block on the water (City Skyline), and sprites placed without the baked art under them: the
   frigates' lanes cross the Star Fort's island (S1), the windmill's sails sweep through the mast's rigging (S1).
   **Kit fix:** scatter samples the surface (height and a land mask); a check draws every sprite's whole path and
   sweep over the composed layers at the phone's and the desktop's layer scales.
6. **Tree crowns as free pads** (WORLD-D's fourth cause, confirmed): the great olive, the moor's hawthorn, the
   gorge's Scots pine, the moor's disc tree, the oaks, the moss pads on rocks. The same flat stacked pads make every
   near tree in the game look like one bonsai, whatever the species. **Kit fix:** a tree builder that grows limbs to
   the clump centres (each clump at a limb's tip) with a silhouette per species (olive, hawthorn, Scots pine,
   stone pine, acacia, oak).
7. **Beads and clones** (WORLD-D's fifth cause, confirmed): walls and hedges as chains of identical round beads
   (`kit.dry_wall`, Bronze and the moor), vines as lollipops at 17 lu steps, olive rows at 22 lu, terraces of huts,
   and whole fabrics of one block (Modern's city, the Future's capsules, the jungle canopy of one puff). **Fix:** walls
   in coursed flat stones with a cope; rows with gaps, ages and builds; fabrics with a few distinct buildings and
   avenues of light.
8. **Windows as eyes.** Dark soft blobs in pairs over a dark door read as faces at game scale: the Aegean town (S1),
   the Castle Hills cottage, the Harbour Town quay houses, the signal box. **Kit fix:** a window builder with a frame,
   a sill, glazing bars or shutters, spaced by the facade's bays.
9. **Houses at random yaws** (WORLD-D's second cause): confirmed in Bronze's white village and Castle Hills'
   cottages; at game scale it only adds to the "crooked" read. A row or a street shares one yaw.
10. **Sprite order for Lite.** Lite keeps a scene's first 3 moving sprites in file order, so the Windmill Polder's
    landmark mill loses its sails and its drawbridge its leaf, and the Basalt Moon's dish mast its dish. **Fix:**
    structural sprites first, ambient traffic after; or bake a still pose and let the sprite only animate it.

**What already works.** The scenes have specific ideas: the volcano, the glacier tongue, the Trojan horse before a
burning city, the step-gabled harbour, the four mills of four builds, the cotton mill and the viaduct train, the
karst towers, the ringed giant, the ark in its gantry. In battle, the troops and the lane stay readable on top of
every scene. The fix is about logic and craft, not about new concepts.

**Impressive, across the game.** Every scene's notes below name one hero, three planes and the ambient life. Three
things apply everywhere:

- **The desktop's empty sky.** At 1280 x 720 the art fills the lower third and the sky above is empty and flat.
  Taller heroes in the back plane (a volcano's plume, a ringed giant, karst towers, a skyline) and skies with
  designed cloudscapes would use it; the phone, which shows less sky, keeps its framing.
- **One hero per half.** Job 5 placed landmarks per half; most are still small and pale. The hero should be the
  scene's largest, most contrasted shape in the far plane, a value step lighter than the near plane and darker than
  the sky.
- **Near pieces that belong.** A near piece frames the lane only when it is part of the place (the mill's own
  chimney, the castle's oak). Both new S1s are near pieces made as single statements (the galley's stern, the mast).

**Compared with live** (`main` 35372c9): 14 of the 16 S1s are the same in live. Two are new, both job 5 near
pieces: the Aegean galley's stern and Harbour Town's mast (with the windmill turning through its rigging). The rest
of job 5 (broken rows, a landmark per half, less haze, the Future's value step against the robots) made the scenes
better, so the fix should build on `orch-check`, not on live.

**The order to fix, worst first.**

1. The roof module (Bronze's temples and stoa, the moor's bothy, Iron Valley's brick works and terraces, every
   cube house).
2. The objects joined to nothing: Harbour Town's mast and windmill, the Aegean galley, Treasure Cove's rope bridge,
   the Monsoon's rope bridge, the Ringed Giant's wheel, the Star Fort's frigate lanes.
3. The landforms: Treasure Cove's islet, the airbase's mesas, the Siege's side walls, the Aegean town and islands.
4. The four waterfalls and the aqueduct.
5. The S2 sets: tree crowns, beads and clones, windows, the Future's identity, the Siege's smoke and groves.
6. The Lite sprite order.

**Other scenery.** The Home diorama (the floating island stage with each arena's landmark silhouette) and the War
Path map are DOM and SVG art, not the Blender kit, and none of the kit's faults appear there: no crooked roofs, no
beads, no floating scatter (the Home island floats by design, as the stage of its own fiction). The one shared
tell is cloned clusters: the War Path's Bronze region repeats one cluster of two cypresses, a palm and a round tree
four times in one view, and the Cosmic region scatters one crystal-and-mushroom clump at even spacing
(`S/scene-audit/crops/warpath_bronze_1.png`, `warpath_cosmic_1.png`; the Home stage in `home_1.png`; S2 each).

## How to read this

- **Tree audited:** `orch-check` 459fd75, the next release (WORLD-D's job 5 scenes). **Live** for comparison:
  `main` 35372c9 (`S/wt-review-before`), what players have today.
- **Severity.** **S1**: wrong at game scale, a player would notice in a battle. **S2**: wrong on a closer look (a
  still, a crop, a second battle in the scene). **nit**: a detail. **Lite**: wrong only on the Lite graphics preset.
- **Where.** The layer (`back`, `far`, `mid`, or a runtime sprite) and the position in strip lu: x from -260 to
  1460 as authored, y up from the ground line (negative is up, so y -200 is 200 lu above the ground). A battle shows
  the strips through parallax, so a strip x is not a world x.
- **Crops** are in `S/scene-audit/crops/<age>_<scene>_<n>.png` (S = `/tmp/claude-0/s/448263306536/scratchpad`),
  cut from the installed layers composed with their static sprites, with a lu grid. The game-scale views are
  in-battle captures (High, DPR 2, troops on the lane): phone 844 x 390 at three camera positions (L = left base,
  M = mid lane, R = right base) and desktop 1280 x 720 at two, in `S/scene-audit/caps/`, stacked per scene in
  `S/scene-audit/views/game_<age>_<scene>_<vp>.png`. The tools are in `S/scene-audit/tools/`.
- **Sprites.** Sails, crowns, leaves, dishes, jibs and boats are runtime sprites (`sceneSprites.ts`), not in the
  rendered strips. High draws a scene's first 6 moving sprites per half and Lite its first 3
  (`SPRITE_LIMITS`, in file order), so a structural sprite listed fourth or later is gone on Lite. Those are listed
  as **Lite** findings.

## The ages

In the order they were delivered (worst first as judged at the start: Bronze, Medieval, Cosmic, Industrial, Gunpowder,
Stone, Modern, Future). The summary's table gives the final order by S1 count.

---

## Bronze (Bronze Age: Hellas)

S1: 5. S2: 15. Nits: 2. Lite: none structural (only a moored boat, gulls and a crow drop).

The age that looks worst, and the one that matches the owner's words exactly: every temple roof in the age is
crooked, the classic's stoa has its roof floating over it, the harbour's hero is a heap of dice with faces, and the
besieged city's side walls are soft cushions. One kit fix (the temple roof) clears five findings across three scenes.

### Hill Temples (classic)

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **The stoa's roof floats.** A flat roof slab hangs about 12 lu over the colonnade's entablature with sky between, and its right end runs through the columns of the small temple beside it. At game scale it reads as a plank hovering over the building (phone M and R). It is a separate box tilted 14° toward the camera (`bronze.py` line 136). | far, x 1018-1262, y -205 to -215 | S1 | A real stoa roof built in the stoa's own frame: a lean-to rising to a back wall, or a low gable whose eaves rest on the entablature along its whole length, tiled ends finished with a hip or a pediment. No gap anywhere. | `bronze_classic_1` |
| 2 | **The landmark's roof is lopsided.** The hill temple's two roof boards cross at the ridge: the left board's upper end sticks up past the ridge, the right one starts higher and runs longer, and the pediment under them has a lower pitch than either. The gable's peak is off the temple's centre line. | far, x 345-510, y -215 to -250 | S1 | Kit level (`kit.temple`): build the roof as one gable prism in the temple's local frame (ridge on the centre line, pitch equal to the pediment's, equal eaves on both sides, the pediment as its end), then yaw the whole temple. Not two boxes each tilted with `rot=(0, ang, yaw)`. | `bronze_classic_2` |
| 3 | The shrine on the bank has the same crooked gable: the boards cross with a knot at the ridge and the right eave hangs lower and further out than the left. | mid, x 205-290, y -100 to -150 | S2 | The `kit.temple` fix of #2. | `bronze_classic_3` |
| 4 | The small temple at the stoa's end has the crooked gable too, and it stands at the stoa's level, overlapping its end, where the script means it "on the knoll above". | far, x 1250-1335, y -175 to -260 | S2 | The `kit.temple` fix; move it up and back onto its knoll, clear of the stoa. | `bronze_classic_1` |
| 5 | The stoa's dark interior is a rounded plum "sausage" whose round ends stick out past the end columns. | far, x 1025-1245, y -140 to -190 | S2 | A straight back wall in shadow, square-ended, inside the colonnade. | `bronze_classic_1` |
| 6 | The great olive (the left half's near piece) is a straight trunk with an elbow-pipe knot, three straight limbs and a crown of flat stacked pads: it reads as an umbrella pine or a bonsai, and the top pads float above the limbs' ends (limbs end at about y -130, pads reach -175). | mid, x 590-725, y -40 to -175 | S2 | An olive: a short, thick, split trunk with twisting grooves, leaning; four or five gnarled limbs, each ending inside its own clump; a crown wider than tall, irregular, silver-green with paler undersides and gaps that show branches. | `bronze_classic_6` |
| 7 | The cyclopean wall is a single course of identical round boulders, like a string of marshmallows, and it stops mid-slope; its gate tower is a round drum like a silo. | far, x -160 to 150, y -120 to -190 | S2 | Polygonal blocks of three or four sizes in two or three courses with a battered face, ending in a bastion or turning to enclose the hill; a square gate tower with a lintel gate. | `bronze_classic_7` |
| 8 | The vineyard is three rows of identical round vine heads on posts at exact 17 lu steps ("lollipops"), and the near cypress (164 lu) hides the white village behind it. | mid, x 700-1020, y -75 to -115 | S2 | Vine rows as continuous low hedgerows on wires and posts, following the terrace contour, with a vintner's hut or a cart track; move the tall cypress off the village. | `bronze_classic_4` |
| 9 | The olive groves are heaps of round green balls with their trunks hidden, so they read as moss mounds or hedges; on the far hills the olives are small mushrooms. | mid, x -250 to -40 and 1060-1340, y -60 to -125 | S2 | Groves in loose rows across the slope, each tree a squat irregular crown on a visible grey trunk, ground showing between the trees. | `bronze_classic_5` |

**Impressive.** The idea is right (an acropolis under a smoking volcano), but the hero is small, pale and crooked,
and the volcano is washed out behind haze. Make the acropolis the scene: a bigger hill temple with a correct roof
on a terraced rock with a monumental stair up to a gate (propylon), the marble warm on the lit side and a clear
shadow side; the volcano behind it as the back plane's silhouette with a thin plume leaning with the one wind; the
village knoll and the stoa terrace as the far plane's secondary notes, lower and cooler. Frame the lane with the
corrected olive on one side and a cypress pair on the other (the mid plane, darkest values). Ambient: the altar
smoke and the goats exist; add a small procession climbing the stair (a `path` sprite) and swallows. Remove: the
bead wall (or make it a real wall), the small temple overlapping the stoa, the far olive mushrooms.

**Compared with live:** the stoa roof, the crooked temple roofs, the cella sausage and the bead wall are the same in
live. Job 5 added the great olive (new, bonsai-like) and broke the cypress pairs (better).

### Aegean Harbour

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **The town is a heap of dice with faces.** About a hundred rounded white boxes in a symmetric cone, each with two dark window dots over a dark door slot, so at game scale the hero reads as a pattern of little faces; the "stair streets" are ladders; the few roofs are skewed brown pyramids (the kit's rhombus roof). | far, x 250-650, y -95 to -310 | S1 | Fewer, distinct houses: flat-roofed blocks with parapets of several widths and heights, a few barrel vaults, windows as paired shuttered openings off the centre line (never two dots over a door), doors at street level on stepped lanes drawn as stepped ramps, not ladders. The town clings to one side of a cliff headland, so its silhouette is not a cone. | `bronze_aegean_harbour_2` |
| 2 | **The beached galley's stern is a bent pipe.** Four straight segments rise about 90 lu over a flat hull lying on the paved quay, with a loose oar leaning beside it. At game scale (phone R) it reads as a hook or a crane arm, not a ship. | mid, x 990-1130, y -60 to -170 | S1 | A galley drawn up stern first onto a shingle slip at the quay's end, propped on timber shores; the hull's sheer rises in one curve into a stern post about a third of the hull's length that curls inward; the steering oar lashed at the quarter; the mast unstepped on trestles beside it. | `bronze_aegean_harbour_1` |
| 3 | The islands lie on the sea like stone pillows: the town's ledges, the lighthouse islet and the second island have flat tops, flat bottoms and rounded undercut edges, so they float rather than rise from the water. | far, x 250-640 and 690-870 (y -95 to -120); x 1000-1460 (y -140 to -260) | S2 | Rock that rises from the water with a widening foot, cliff faces broken by vertical cracks, a foam line at the foot (Treasure Cove's foam sprite), a sea-worn shelf; the second island lower and hazier so the sea reads between. | `bronze_aegean_harbour_3` |
| 4 | **Period:** the chapel on the top is a white drum with a blue dome and a bell gable, an Orthodox church of the Christian era, and the walls carry bougainvillea, a plant of the Americas; both are 1,500 years or more out of the age. | far, x 440-560, y -260 to -310 | S2 | A shrine of the age at the top: a small temple or a palace with a light well and horns of consecration; flowering oleander or a vine on the walls. | `bronze_aegean_harbour_2` |
| 5 | The small temple on the second island has the kit's crooked roof. | far, x 1110-1180, y -245 to -265 | S2 | The `kit.temple` fix (Hill Temples #2). | `bronze_aegean_harbour_3` |
| 6 | The bronze statue on the quay is a flesh-brown figure the size of a soldier on a knee-high plinth, so it reads as a person standing on a box at the lane's edge. | mid, x 805-885, y -70 to -125 | S2 | Larger than life on a tall stepped plinth, in a verdigris patina (blue-green at low saturation), so it reads as a monument. | `bronze_aegean_harbour_4` |
| 7 | A cypress grows out of the harbour edge, its base on the water line. | mid, x 40-70, y -85 to -215 | nit | Stand it on the rocky bank. | `bronze_aegean_harbour_5` |

**Impressive.** The harbour has the best concept of the age: sea, a white town, a lighthouse fire, galleys. It
needs one hero with weight: a dark limestone headland rising from the sea on one side with the town clinging to it
and a palace or temple at its crown, the lighthouse as the counterweight on its islet, the sea as the quiet middle
plane between them, and the quay with the beached galley (fixed) and the market stalls as the near frame. Ambient
exists (the galley crossing, the moored galleys, the fire, gulls); add surf foam at the rocks' feet and a slow
sail on the horizon. Remove the stone pillows and the dice-face windows.

**Compared with live:** live had rows of one cube house (worse) but no galley stern (the hook is new in job 5). The
pillows, the chapel and the statue are the same.

### Siege of the Bronze City

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **The city's side walls are cushions.** At both ends the walls "receding to the back corners" are big rounded slabs that bulge forward, rise above the front wall and lift off the tell at their far end, with no merlons; at game scale the city reads as a sofa with two arms (phone L and M). | far, x 255-320 and 790-880, y -110 to -225 | S1 | Real receding walls: straight segments with the front wall's battered face, merlons and coursing, smaller and hazier toward the back corners, their foot on the tell's slope. Or end the front wall in two strong corner towers and drop the side walls. | `bronze_bronze_city_siege_1` |
| 2 | The command pavilion's "standard on a tall pole" is a bare pole 130 lu high with nothing on it. | mid, x 1050-1060, y -40 to -170 | S2 | A standard on top (a bronze disc or ox-horn emblem with a red cloth, from the game's own symbols), or a shorter pole with a moving banner sprite. | `bronze_bronze_city_siege_3` |
| 3 | The ram's shed (the near piece) is a hide gable on a table of four posts, turned 32° so the roof reads twisted; its six wheels hardly show. | mid, x 300-410, y -55 to -130 | S2 | A "tortoise": a long low A-frame on six solid wheels in profile, its hide roof reaching nearly to the ground on both sides, the ram log slung from the ridge on ropes with its bronze head out of the front. | `bronze_bronze_city_siege_2` |
| 4 | The smoke columns are strings of equal round balls. | far, x 440-560 and 700-790, y -200 to -360 | S2 | Smoke that widens and thins as it rises, sooty at the base and pale at the top, with broken edges (both already lean with one wind). | `bronze_bronze_city_siege_4` |
| 5 | Olive groves in four straight rows of identical round trees at 22 lu steps on the flat plain right in front of the besieged city. A besieging army would have cut them for firewood and siege works. | far, x -250 to 140 and 880-1320, y -125 to -145 | S2 | Stumps and a few felled trunks near the camp; living groves only on the far slopes, in rows that follow the contour, with gaps and old and young trees. | `bronze_bronze_city_siege_5` |
| 6 | The wooden horse's head is a box on a plank neck, and it stands on a sledge with tiny wheels. | far, x 150-265, y -95 to -255 | nit | A carved head with a mane of planks and a sledge with four big solid wheels. | `bronze_bronze_city_siege_6` |

**Impressive.** The strongest story in the age: the horse before the gate of a burning city. Make the gate the
focal point: the city higher on its tell and a little nearer, the gate's lintel and lion relief readable, the horse
in front of it, smoke darkening the sky over the city (a warm, smoky grade on this scene's sky only). The camp frames
the lane at both ends (the pavilion with its standard, the ram in profile). Ambient exists (banners, smoke, chariot,
crows); add sparks rising from the fires at night. Remove the cushion walls and the parade-ground olive rows.

**Compared with live:** all six are the same in live.

### Bronze: the order to fix

1. `kit.temple`'s roof (Hill Temples #2, #3, #4; Aegean #5) and the stoa's roof (Hill Temples #1).
2. The galley's stern (Aegean #2) and the town (Aegean #1, with #4's period fix).
3. The siege's side walls (Siege #1).
4. The S2s: the olive near piece, the groves, the islands, the pavilion's standard, the ram, the smoke, the bead
   wall, the vineyard, the statue, the stoa's cella.

---

## Medieval

S1: 2. S2: 16. Nits: 2. Lite: none structural (crows, a swan, the cart, a gull and the moor's low mist drop).

Castle Hills holds together; the faults are in Harbour Town (a ship's mast planted on the quay with no ship, and a
windmill whose sails sweep through its rigging) and in the moor's bothy, which has the kit's rhombus roof. The
age shares two kit faults with every other: windows drawn as dark blobs that read as eyes, and walls and hedges
built as chains of identical round beads.

### Castle Hills (classic)

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | The water wheel turns on dry grass about 15 lu from the mill, with no axle into a wall, no race and no water under it (the pond ends left of it). | mid, x 460-505, y -50 to -95 | S2 | The wheel against the mill's gable end on its axle, in a stone-lined race fed from the pond through a sluice, the tail water running off toward the bank. | `medieval_classic_2` |
| 2 | The castle stands on a flat oval plate with a rounded lip and a dark rim, like a cake stand, instead of on the hill's rock. | far, x 330-600, y -145 to -170 | S2 | A rock scarp under the walls; the curtain walls' battered feet step down the slope; the path ends at the gate (it does). | `medieval_classic_1` |
| 3 | The thatched cottage's two round dark windows sit close together like eyes; the barn is a barrel under a lid. | mid, x 730-790 and 832-890, y -60 to -130 | S2 | Framed rectangular windows with a cross mullion, a sill and shutters, spaced by the timber frame's bays; the barn in vertical boards under a roof with eaves. | `medieval_classic_3` |
| 4 | The hedgerows and the orchard are chains of identical round lumps at even steps. | mid, x -260 to 260 (y -90 to -100) and x 1050-1250 (y -60 to -110) | S2 | Hedgerows as continuous irregular bands with an oak standing in them, gaps and a gate; orchard trees of different ages and crowns. | `medieval_classic_5`, `medieval_classic_4` |
| 5 | The near oaks' crowns are stacks of puffs above two limbs that reach only the crown's underside. | mid, x 30-170 and 960-1060 | nit | Limbs that branch into the crown, each clump on its own limb, sky holes that show branches. | `medieval_classic_6` |

**Impressive.** The age's best scene already: a castle on its hill, a village, a mill pond. It gains from weight:
the castle a little bigger and less symmetric on a real rock spur, its keep the highest point; the mill working
(#1) so the pond, the race and the wheel tell one story; a drifting cloud shadow across the downs and chimney smoke
in the village for life; the near oak as the frame (it is). Remove the bead hedges.

**Compared with live:** the same in live (the plate, the wheel, the hedges); job 5's tree builds and the bigger
castle are better.

### Harbour Town

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **A ship's mast is planted on the quay with no ship.** The mast, its yard with the furled sail and its shrouds are anchored on the quay stones; there is no hull. The windmill beside it (hub x 780) turns its sails through the mast's yard and shrouds. Both read at game scale (phone M and R). New in job 5. | mid, x 680-765, y -95 to -300; the sails x 730-830 | S1 | A cog moored alongside the quay: the hull with its castles, the mast stepped in it, the shrouds to its chainwales. Move the windmill clear of all rigging (on the town wall's bastion at the right end, say). | `medieval_harbour_town_2` |
| 2 | The treadwheel crane is a dark box on a post with a jib: no treadwheel shows, so it reads as a gallows or a post box. | mid, x 590-650, y -85 to -150 | S2 | A timber crane house with a pitched roof on a stone base, the jib out of its gable over the water, the big treadwheel seen through its open side, a rope, a hook and a barrel. | `medieval_harbour_town_2` |
| 3 | The church on the hill hovers: the far layer's pale horizon band (at y -250) is painted across its tower and nave, its base fades into the haze, and its nave roof overhangs at one end only. | far, x 230-455, y -210 to -365 | S2 | The church on a churchyard terrace with a wall, the town's roofs climbing to it; the horizon glow applied behind the hill, never across a building. | `medieval_harbour_town_1` |
| 4 | The quay houses' windows are dark soft blobs, two on each upper floor, and read as eyes. | mid, x -260 to 330, y -60 to -130 | S2 | Framed windows with leaded panes suggested by a mullion, sills and shutters. | `medieval_harbour_town_4` |
| 5 | The stepped street is a stair seen head-on, so it reads as a stack of grey plates between two egg-shaped posts, and it climbs into the harbour water behind. | mid, x -125 to -60, y -60 to -125 | S2 | A lane of steps climbing across the view between two houses, with a wall and a handrail, ending at a door or an arch. | `medieval_harbour_town_3` |
| 6 | The fishmonger's stall reads as a red bench, and the two boats drawn up are dark pebbles. | mid, x 1110-1190 and 1270-1390, y -55 to -80 | S2 | A stall with an awning on poles and a counter of fish; two clinker boats on their sides on the shingle, oars and a net over one. | `medieval_harbour_town_5` |
| 7 | The offshore islands are flat green lozenges with undercut edges, floating on the sea. | far, x 1080-1460, y -140 to -210 | S2 | Low islands rising from the water with a beach or rocks at the foot and a foam line. | `medieval_harbour_town_5` |
| 8 | The right third is an empty beach and sea: the town stops at x 850, so in a mirror battle the opponent's half shows almost nothing. | mid and far, x 850-1460 | S2 | Carry the harbour to the end: a mole with the lighthouse at its tip, net sheds, a slipway with boats, the windmill on a bastion. | `medieval_harbour_town_5` |

**Impressive.** The stepped gables against the sea are this age's most specific image. Make the harbour the hero:
a moored cog as the near piece (#1), the crane as the waterfront's landmark beside it, the step-gabled warehouses
behind, the church above the town, and a mole that runs out to the lighthouse on the right so the opponent's half
has its own landmark. Ambient exists (two cogs, the windmill, gulls, smoke); add a cog sailing in under full sail
(a `path`) and pennants on the masts.

**Compared with live:** live had one row of identical timber houses (worse) and no mast (the mast is new). The
crane, the church, the islands and the empty right are the same.

### Misty Moor

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **The bothy's roof is crooked.** Its thatch is the kit's rhombus roof (a 4-segment lathe turned 45° and squashed to half its depth, `medieval.py` line 712): the apex sits over the left third, the right eave flares far past the wall and the left one barely overhangs. A lopsided tent at game scale (phone R). | mid, x 1040-1140, y -75 to -130 | S1 | Kit level: hipped and gable roofs built in the house's own frame, the ridge along the long axis and centred on the walls, equal eaves; thatch with a thick rounded edge and a ridge cap. | `medieval_misty_moor_1` |
| 2 | The bothy's chimney stands beside the roof, not through it, and smokes. | mid, x 1100-1115, y -115 to -150 | S2 | The chimney on the gable end, through the ridge, with a stone cap; the smoke from its top. | `medieval_misty_moor_1` |
| 3 | The near hawthorn has a crown of six flat pads tilted like plates on a bent trunk: it reads as an umbrella acacia or a bonsai, and the top pads are not on the limbs. | mid, x -10 to 190, y -40 to -195 | S2 | A wind-shorn hawthorn: a low, dense crown streaming to one side, twiggy edges, many thin branches, the trunk leaning with the wind. | `medieval_misty_moor_3` |
| 4 | The abbey's tower is a rounded pill with an egg-shaped black hole for its belfry, and its merlons perch on the rounded top, the left one hanging past the edge. | far, x 540-600, y -190 to -345 | S2 | A square tower with crisp edges and coursing, a pointed belfry opening with louvres where the bell swings, a broken top (one corner higher, jagged) instead of merlons. | `medieval_misty_moor_2` |
| 5 | The dry-stone wall is a chain of identical round grey beads, along the bank and up the hill. | mid, x 520-940 (y -55 to -65); far, x 850-1170 (y -130 to -160) | S2 | Flat stones in courses under a cope of upright stones, its top following the slope, a stile or a gate in it. | `medieval_misty_moor_4` |
| 6 | The little tree by the bothy is a flat green disc on a stick that meets the disc's edge, not its centre. | mid, x 1025-1060, y -110 to -160 | S2 | A rowan or a small hawthorn of the near tree's build. | `medieval_misty_moor_1` |
| 7 | The trilithons are evenly spaced, round-topped slabs, like gravestones. | mid, x 290-430, y -60 to -150 | nit | Rough sarsens of different widths and heights under flat lintels, one fallen. | `medieval_misty_moor_5` |

**Impressive.** A moor with a ruin and a stone circle is a strong, specific mood. Make the abbey's west front the
hero against a brighter gap in the cloud: a big empty window with the sky through it, the tower crisp (#4), a value
step darker than the sky and lighter than the moor's near bank. The near hawthorn (#3) frames the left; the stone
circle sits in the middle distance. Ambient exists (fog banks, crows, the bell); add a cloud shadow drifting over
the heather. Remove the bead walls.

**Compared with live:** the bothy's roof, the chimney, the tower and the bead walls are the same in live; the near
hawthorn is new in job 5 (bonsai-like, as is its live small version).

### Medieval: the order to fix

1. Harbour Town's mast and windmill (#1).
2. The rhombus roof in the kit (Misty Moor #1; the same builder makes the cube houses' roofs in Bronze and others).
3. Harbour Town's crane, church and empty right; the moor's tower and hawthorn; Castle Hills' mill.
4. The kit-wide S2s: windows as framed openings, walls and hedges without beads.

---

## Cosmic

S1: 1. S2: 6. Nits: 1. Lite: 1 (the Basalt Moon's dish mast loses its dish).

Better than its first look: in battle the far ridge hides the table mountains' feet (in the composed stills they
float), and the shipyard reads as a shipyard. One S1: the Ringed Giant's space-station wheel planted on the moon on
a stick. The rest is generator-like rather than impossible: tin-can mesas, the same column build four times, a
nebula drawn as rain clouds, a tub for a docking bay.

### Basalt Moon (classic)

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | The table mountains are drums with a flat lid and a lip, like tin cans fading into fog at the foot. (Their foot is behind the ridge in battle, phone and desktop; in a still composed at the authored offsets they float, so keep it behind the ridge if the layers change.) | back, x -260 to -40, 390-490, 930-1180, 1250-1460; y -200 to -350 | S2 | Mesas with a caprock that overhangs a little, vertical gullies, a scree apron widening down to the plain, an uneven top. | `cosmic_classic_2`, `cosmic_classic_1` |
| 2 | The same fluted-column build stands four times at four sizes, three of them in one phone view. | far, x 170-200, 290-360, 520-760, 1200-1350 | S2 | One great column cluster as the hero; the others become different forms: a crater rim with ejecta rays, a lava-tube skylight, a broken column field. | `cosmic_classic_1` |
| 3 | A dotted line of identical flat discs on the ground. | mid, x 170-240, y -60 to -70 | nit | A row of solar panels on frames with a cable to the habitat, or nothing. | `cosmic_classic_3` |
| 4 | **Lite:** the dish (sprite 4 of 4) is dropped, so the mast on the left column stands bare. | far, x 190, y -203 | Lite | List the dish before the moving traffic (or bake a still dish into the layer and keep the sprite for its turn). | `cosmic_classic_4` (High), `cosmic_classic_5` (Lite) |

**Impressive.** The purple sky, the ringed planet and the basalt organ pipes are this age's own. Make one hero:
the great column cluster, its lit side catching the planet's light with a hard terminator, the planet bigger and
lower so it sets behind the horizon. A small base camp (a lander, two domes, the rover's tracks) is the human scale
in the middle plane. On desktop the art fills the lower third and the sky above is empty: a planet and a moon at
two sizes, a band of the galaxy, would use it. Remove the repeated column builds.

**Compared with live:** the same tin cans (live had five in a row, at one height) and columns; job 5's greys are
better against the purple troops.

### Ringed Giant

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **A space-station wheel planted on the moon on a stick.** The "habitat wheel on a pylon" is a 130 lu spoked ring standing on the ground on a thin pole that stops below the hub (it meets the lower spokes only). A habitat wheel is an orbital form (it spins for gravity); on the ground it reads as a ship's wheel or a fairground wheel, and nothing holds it up. | far, x 225-375, y -110 to -300 | S1 | Put the wheel in orbit: a small station turning slowly in the sky in front of the giant (a back-layer sprite), its silhouette against the bands. On the ground, a base that works on a moon: low habitats under regolith berms, an airlock, a pressurised walkway, the dish. | `cosmic_ringed_giant_1` |
| 2 | The docking bay is a white tub with a black rounded hole, the shuttle perched on its rim. | mid, x 500-750, y -55 to -110 | S2 | A pad flush with the ground (a painted ring and lights) and a half-buried hangar vault with doors; the shuttle on its legs on the pad. | `cosmic_ringed_giant_2` |

**Impressive.** The ringed giant rising over the horizon is the strongest sky in the game. Keep it the hero, a
little lower and larger so its rings cross the whole left half; the station in orbit (#1) gives it scale. The
surface base lit at night (windows, beacons) is the middle plane, the dish the near frame (it is). Ambient exists
(the shuttle, the asteroids); the station's slow turn adds the one motion the sky needs.

**Compared with live:** the wheel on its pylon is the same in live; job 5's cargo rack and dome are better than
live's twin trusses.

### Nebula Shipyard

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | The ark floats in its gantry: the hull touches nothing. The clamps hang on thin lines above it and the goliath crane's beam under it leaves a gap. | far, x 445-770, y -160 to -310 | S2 | The hull on keel blocks and cradles on the deck, or gripped by clamp arms from the gantry's top beam, the cables taut to hardpoints on the hull. | `cosmic_nebula_shipyard_1` |
| 2 | The bare ribs aft are identical tilted ellipses at even steps, so the frame reads as a coil spring. | far, x 160-440, y -150 to -300 | S2 | Ribs that follow the hull's taper toward the stern, stringers and a keel that carry them, a work front where plates are being fitted. | `cosmic_nebula_shipyard_3` |
| 3 | The nebula is a row of flat-bottomed grey cloud pancakes, like rain clouds over an airless moon. | back, x -260 to 1460, y -300 to -430 | S2 | A nebula as one large soft structure deep in the sky behind the stars: a low-saturation gradient with filaments and dark lanes, never a flat cloud base. | `cosmic_nebula_shipyard_2` |

**Impressive.** A ship being built is a story a player gets at once. Make the ark bigger in the left half with its
work front facing the lane (welding sparks exist), the gantry's trolley lowering a plate, deck lights and beacons.
A real nebula (#3) would give this scene a sky of its own. Remove the cloud pancakes.

**Compared with live:** the same ark and ribs; live's nebula was a saturated violet (worse).

### Cosmic: the order to fix

1. The Ringed Giant's wheel (#1).
2. The ark's support and ribs, the nebula, the docking tub.
3. The Basalt Moon's tin cans and the repeated column build; the dish on Lite.

---

## Industrial

S1: 1. S2: 10. Lite: none structural (only Iron Valley's narrowboat drops).

The age reads as a believable place: a viaduct with a train, a cotton mill, chimneys, a gorge, airship hangars. Its
one S1 is the kit's rhombus roof stretched over a 156 lu brick works, which comes out as a dark blade sliding off
the hall. The same builder gives every terraced house its own skewed pyramid, so the terraces read as rows of huts.

### Iron Valley (classic)

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **The brick works' roof is a sliding blade.** The kit's 4-segment lathe roof, turned 45° and squashed to a quarter of its depth over a 156 lu hall (`industrial.py` mid, `gr.lathe(... segs=4, rot=(0, 0, 45), squash=(1.0, 0.24))`), starts at the left eave, rises to a point and hangs 15 lu past the right end, while the right half of the wall has no roof over it. A slanted dark lid at game scale (phone L and M, desktop). | mid, x 280-460, y -55 to -125 | S1 | `kit.gable_roof` (it exists and is correct) along the hall's length, with a raised lantern on the ridge as the far foundry has; equal eaves. | `industrial_classic_1` |
| 2 | The terraces are rows of detached huts: every house has its own skewed pyramid roof, with gaps and small steps between them. | mid, x -260 to 10 and 1040-1210, y -50 to -110; far rows on the hills | S2 | One continuous pitched roof along each terrace, stepping at the party walls on a slope, chimney stacks with pots on the party walls, the fronts in one plane. | `industrial_classic_4`, `industrial_classic_5` |
| 3 | The viaduct's left end runs straight into the side of the hill chapel, and its right end stops in the air short of the hill. | far, x -30 to 30 and 1240-1260, y -175 to -210 | S2 | The deck lands on embankments that run into the hillsides, with abutments and wing walls; the chapel stands clear of the line. | `industrial_classic_2`, `industrial_classic_3` |

**Impressive.** The viaduct with its train is the best ambient motion in the game; the mill and its chimney are a
good hero. It gains from a smoggy sky with a low sun glowing through it, smoke from chimneys of different heights
all leaning with one wind and filling the empty upper half of the desktop view, and the terraces as continuous
rows stepping up the valley sides. Remove the hut terraces.

**Compared with live:** the blade roof, the terraces and the viaduct's ends are the same in live; job 5's mill and
chimney are much better.

### Viaduct Gorge

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | The waterfall pours from between two round boulders on the ridge, with sky behind them: no stream feeds it. | far, x 450-495, y -230 to -290 | S2 | A river coming down a cleft from the mountains behind, its course visible through the forest, falling in steps into the gorge under the viaduct with spray rising. | `industrial_viaduct_gorge_1` |
| 2 | The gorge's cliffs and the viaduct's abutments are smooth grey blobs, like river pebbles. | far, x 230-330 and 570-700, y -90 to -280 | S2 | Rock faces with bedding planes and vertical joints, scree at their feet, the piers founded on rock ledges. | `industrial_viaduct_gorge_2` |
| 3 | The tunnel portal reads as a boulder standing on two white stilts. | far, x 30-140, y -220 to -305 | S2 | A dressed stone portal with a dark arch cut into the hillside and the track running into it. | `industrial_viaduct_gorge_3` |
| 4 | The signal box has the kit's skewed pyramid roof over three black square windows that read as eyes. | mid, x 290-390, y -60 to -140 | S2 | A hipped roof built square on the cabin; windows with frames and glazing bars, the lit lamps inside. | `industrial_viaduct_gorge_4` |
| 5 | The near Scots pine is a long bare trunk under a crown of six stacked flat pads, much wider than its two short limbs reach. | mid, x 870-1000, y -40 to -290 | S2 | A Scots pine: an orange upper trunk, an irregular flat-topped crown of a few clumps on long crooked branches, each branch reaching its clump. | `industrial_viaduct_gorge_5` |

**Impressive.** A two-tier viaduct over a mountain gorge with a steam train and a waterfall is a postcard. Make the
gorge deep and rocky (#2) so the viaduct spans something, the waterfall fed by a river from the snow peaks (#1),
the train's smoke trailing along the arches. The near pine (#5) frames the right. Ambient exists (the train, the
sheen, the hawk).

**Compared with live:** the waterfall, the blobs and the portal are the same in live; job 5's tree kinds and the
wires are better.

### Zeppelin Docks

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | The airship frame (the near piece) reads as a wire basket or a lobster trap: bare rings and stringers with no skin, scaffold or people. | mid, x 730-1000, y -60 to -180 | S2 | The forward bays covered in fabric, a work scaffold with ladders, a gas cell half inflated inside, so it reads as an airship being built. | `industrial_zeppelin_docks_1` |
| 2 | The saw-tooth shed's base tapers to points at both ends, so the long low shed reads as a ship lying on the field. | far, x 545-760, y -140 to -160 | S2 | Square gable ends, windows along the side, the glazed faces of the teeth lit. | `industrial_zeppelin_docks_2` |
| 3 | The airship in the left hangar is seen nose-on as a disc with radial lines, with the searchlight tower right in front of its centre: it reads as a fan or a clock. | far, x -50 to 135, y -100 to -290 | S2 | The hull coming out of the hangar in three-quarter view, or the doors half open on its flank; the searchlight tower moved clear. | `industrial_zeppelin_docks_3` |

**Impressive.** Airship hangars are a rare, specific setting. Make the moored airship at the mast the hero (bigger,
its nose on the mast, the ground crew's lines), the hangars as the backdrop's mass, and the near frame (#1) as a
ship in the making. Ambient exists (the moored airship sways, one drifts across, gulls); add the searchlights
sweeping at night.

**Compared with live:** live had a row of ship-shaped shed bases (worse); the cage frame is new in job 5; the
nose-on airship is the same.

### Industrial: the order to fix

1. The brick works' roof and the terraces' roofs (the rhombus builder; Iron Valley #1, #2; the signal box).
2. The viaduct's ends, the gorge's waterfall source and rocks, the tunnel portal.
3. The airship frame, the shed, the hangar's disc; the pine's crown.

---

## Gunpowder (Age of Muskets)

S1: 3. S2: 3. Nits: 3. Lite: 2 (the polder's landmark mill loses its sails, the drawbridge its leaf).

Treasure Cove carries most of it: the pirates' fort stands on a stack of rock pancakes and a rope bridge joins two
sea stacks that stand on the sand. On the Star Fort Coast the frigates' sprite lanes run across the island, so a
three-master slides over the rocks. The Windmill Polder is the most logical scene in the game on High; on Lite its
landmark mill has no sails.

### Star Fort Coast (classic)

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **The frigates sail over the island.** The two ship sprites run along fixed lanes (shipA at y -96 from x 700 to 1058, shipB at y -143 from x 1110 to 714, far layer) that cross the fort's island and its rocky shore: in battle a three-master's hull sits on the rocks behind the cypresses (phone M). | far sprites, x 700-1110, y -96 and -143 | S1 | Lanes on open water only, checked at the phone's and the desktop's layer scales: beyond the island (smaller, hazier) or between the island and the near shore where only water shows; fade in and out behind a headland, never over land. | `gunpowder_classic_1` (lanes drawn over the strip), `gunpowder_classic_2` (in battle) |
| 2 | The frigates' sails are stacks of round cushions, like cotton balls. | far sprites | nit | Square sails with a slight belly, reef bands and yards. | `gunpowder_classic_2` |
| 3 | The bank's sand and grass lumps butt with a straight vertical seam. | mid, x -100 and 1050, y -30 to -100 | nit | Blend the dune into the grass with a ragged edge and marram tufts. | `gunpowder_classic_3` |

**Impressive.** The star fort is the right hero, but it is small and pale on a flat island. Make it bigger and seen a
little from above so its star shape reads, cannon in the embrasures, the flag on the ravelin (it exists), the
lighthouse as the right half's note; frigates under sail on the open sea (#1), with a puff of cannon smoke now and
then as a salute. The stone pine frames the right (it does).

**Compared with live:** the lanes and the sails are the same in live.

### Treasure Cove

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **The fort stands on a stack of rock pancakes.** Its islet is four flat, rounded slabs stacked on the sea with a flat bottom, with rows of bushes evenly spaced on each shelf; the bastions are soft, rounded blobs. The scene's landmark, centre of every phone view. | far, x 140-700, y -100 to -320 | S1 | A rocky islet with a cliff face rising from the surf (vertical joints, overhangs, a sea cave), the fort's walls following the rock's outline with crisp masonry edges, steps cut in the rock up from a landing stage, foam at the foot, plants in the crevices. | `gunpowder_treasure_cove_1` |
| 2 | **A rope bridge joins two sea stacks that stand on the sand.** Neither stack has a way up, and the bridge leads nowhere. | mid/far, x 850-1090, y -80 to -200 | S1 | The rope bridge from the cove's cliff path to the fort's islet (a real crossing), or none; sea stacks stand in the surf. | `gunpowder_treasure_cove_2` |
| 3 | Green bush blobs float on the open sea with nothing under them. | far, x 690-800 and 920-1010, y -140 to -215 | S2 | Scatter only where the ground is land (the kit-level fix: sample the terrain's height and mask before placing). | `gunpowder_treasure_cove_3` |

**Impressive.** A pirates' cove wants a hero with menace: the fort on a black cliff islet (#1), a wreck on the reef,
the sloop at anchor, the near palm framing the left (it does). Ambient exists (the sloop, parrots, the swaying
crown, the surf foam); add a Jolly Roger on the fort's tower and waves breaking on the reef.

**Compared with live:** live had two matching islands (worse); the pancake islet, the rope bridge and the floating
bushes are the same.

### Windmill Polder

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **Lite:** the landmark gallery mill's sails (`bigsail`, sprite 4 of 6) and the drawbridge's leaf (sprite 5) are dropped, so the hero mill stands without sails and the bridge is a white frame over the canal with no deck. | mid, x 360 (mill) and 610 (bridge) | Lite | Put the structural sprites first in the file (the big sails, the leaf, then the far mills' sails, the barge last), or bake still sails and a lowered leaf into the layer and let the sprites only animate them. | `gunpowder_windmill_polder_1` (High), `gunpowder_windmill_polder_2` (Lite) |
| 2 | The near pollard willow is a thick leaning tube under a crown of upright leaf "fingers", like a giant thumb or a hand. | mid, x 80-160, y -40 to -215 | S2 | A knotwilg: a short, upright, knobbly trunk with a swollen head, a fan of straight thin rods rising from it, lightly leafed, on the ditch's edge. | `gunpowder_windmill_polder_3` |
| 3 | The drawbridge's white balance frame reads as a goalpost in the fields; even on High its leaf is a thin sliver. | mid, x 560-660, y -60 to -140 | S2 | A Dutch drawbridge: the white balance beam on two tall posts, chains down to a deck over the canal, the road meeting it on both banks. | `gunpowder_windmill_polder_1` |
| 4 | A row of identical lollipop poplars at even steps on the horizon. | far, x -40 to 60, y -200 to -250 | nit | Poplars of a few heights with gaps, along a dike. | `gunpowder_windmill_polder_4` |

**Impressive.** Four mills of four builds, stolp farms, a step-gabled town and a canal: specific and logical. It
needs depth more than fixes: the town and church a value step back, the near knotwilg and the gallery mill as the
dark near plane, a cloudscape with big Dutch skies on the desktop's empty upper half, and the barge on the canal.

**Compared with live:** live had three mills of one build (worse).

### Gunpowder: the order to fix

1. Treasure Cove's islet and rope bridge (#1, #2).
2. Star Fort Coast's ship lanes (#1).
3. The polder's sprite order for Lite (#1).
4. The S2s and nits.

---

## Stone

S1: 2. S2: 3. Nits: 2. Lite: none structural (hunters, crows, deer and vultures drop).

A believable age: volcano, glacier, savanna, hide camps, herds. Both S1s are one pattern: a waterfall that springs
from the top of an isolated rock with nothing above to feed it.

### Smoke Mountain (classic)

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **Water from nowhere.** The waterfall springs from the face of an isolated stack of boulders, just under its top, with no stream above it. A white column in the middle of every phone view. | mid, x 640-690, y -60 to -205 (sprite `falls` at 660, -196) | S1 | A cliff that is part of the slope behind, with the stream visible coming down to the lip from the snowfields; the fall drops into a plunge pool that drains as a stream across the bank. | `stone_classic_1` |
| 2 | Flat moss pads stick out of the rock's faces horizontally, like shelf fungi or floating discs. | mid, x 530-690, y -120 to -215 | S2 | Moss as a thin skin over the rock's top surfaces, running down into the cracks; ferns on the ledges. | `stone_classic_1` |
| 3 | The birches are lollipops: round puffs on thin white sticks. | mid, x -160 to -100 and 100-260 | nit | Birches with drooping fine branches and small, loose clumps. | `stone_classic_2` |

**Impressive.** The volcano is the right hero and it dominates the middle; give it a glow at the crater in the
dusk skies and the plume leaning with one wind across the sky. The waterfall (#1) becomes part of the mountain
side. The near spruce stand frames the left (it does); aurochs and hunters cross (they do).

**Compared with live:** the same waterfall rock and pads in live.

### Glacier Valley

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **Ice from nowhere.** The frozen waterfall hangs from the flat top of an isolated rock tower; nothing feeds it. | far, x 790-870, y -150 to -300 | S1 | The icefall hangs from the lip of a hanging valley or from the glacier's own side, or from a snowfield in a notch; the tower becomes a cliff that runs back into the mountain. | `stone_glacier_valley_1` |
| 2 | The valley walls on either side of the glacier are two leaning slabs, like opened book covers, each with one rib along it. | far, x 250-330 and 480-570, y -100 to -400 | nit | Rock walls with buttresses and gullies, snow in the couloirs. | `stone_glacier_valley_2` |

**Impressive.** A glacier tongue between twin peaks is a hero that only this age has. Keep it, let the icefall
(#1) come off it, and put the mammoths' path in front of the snout (they cross the far plane already). The ice cave
and the camp frame the lane.

**Compared with live:** the same in live.

### Sabre Savanna

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | The natural arch stands on a flat stepped platform like a pedestal, and its ring is a horseshoe of one thickness. | far, x 300-600, y -140 to -285 | S2 | The eroded remnant of a sandstone fin: thick legs widening into the ground, a thinner span, rubble at its feet on the plain, strata through both legs at the same heights. | `stone_sabre_savanna_1` |
| 2 | The "chimney rock" beside it is a banded drum, like a barrel. | far, x 580-630, y -170 to -245 | S2 | A hoodoo: a pillar narrowing upward under a harder cap rock, irregular. | `stone_sabre_savanna_1` |

**Impressive.** The savanna has life (the herd, the sabre-tooth on its kopje, the dust devil, vultures) and a fine
near acacia. The arch needs to read as rock (#1) to carry the far plane; a low sun behind the dust haze would give
the warm, big sky the desktop view lacks.

**Compared with live:** the same arch in live.

### Stone: the order to fix

1. The two waterfalls' sources (Smoke Mountain #1, Glacier Valley #1).
2. The arch and the hoodoo; the moss pads.
3. The nits.

---

## Modern

S1: 2. S2: 6. Lite: none structural (pigeons, a vulture, fog and birds drop).

The Desert Airbase's table mountains are all one build, a grooved drum, and its landmark is a two-tier drum like a
cake; the Monsoon River's rope bridge hangs in the sky from a post that stands on nothing. City Skyline is logical
but its city is a texture of one block.

### City Skyline (classic)

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | The city is a carpet of near-identical white stepped blocks with window bands: no streets, no districts, one landmark (the Deco tower). It reads as a texture. | far, x -260 to 920, y -140 to -300 | S2 | Fewer, bigger, distinct buildings: the Deco tower, a stepped crown, a slab, tenements with roof tanks, a church; avenues as gaps of light; value steps by distance. | `modern_classic_1` |
| 2 | A white tower block stands on the water across the river, with no shore under it. | far, x 1030-1085, y -170 to -230 | S2 | Stand it on the far shore's wharf, or drop it. | `modern_classic_2` |
| 3 | The suspension bridge's city end lands on a grey mushroom dome in the river, not on an anchorage. | far, x 820-900, y -110 to -150 | S2 | A masonry anchorage and an approach viaduct on the city's shore; the deck meets the riverside street. | `modern_classic_2` |

**Impressive.** A river city with a suspension bridge and a Deco tower is a real image. Make the skyline a
silhouette with a few readable towers against a sunset (#1), the bridge as the right half's landmark with its
cables lit at night, the timber water tank as the near frame (it is). Ambient exists (bridge traffic, the tug, the
freight train, pigeons).

**Compared with live:** live had a wall of blocks too (job 5 made the park notch and the tank, better).

### Desert Airbase

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **The mesas are drums.** Every table mountain is a cylinder with a flat lid and vertical grooves, and the landmark is a two-tier drum, like a cake or a water tank; the desert reads as a field of tanks. The largest shapes in every phone view. | far/back, x -260 to 460 and 650-1460, y -100 to -340 | S1 | Mesas and buttes with angular, irregular plans, caprock edges, talus aprons, gullies and strata, one great mesa with a broken skyline (the kit's `butte` with an irregular plan, never round). | `modern_desert_airbase_1` |

**Impressive.** The gate guardian, the tower, the hangars and the parked transport tell the story well. With real
mesas (#1) the landmark becomes a red-rock wall behind the field; heat shimmer, a windsock (it exists) and a plane
landing (it does) carry the life.

**Compared with live:** live's buttes were drums too (job 5 made one great one, but kept the drum build).

### Monsoon River

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | **A rope bridge hangs in the sky.** It runs from the top of the waterfall's karst block to a lone post that stands on nothing above the canopy. | far, x 260-570, y -295 to -350 | S1 | A rope bridge across the river gorge between two karst towers, each end on a platform on the rock, with a path or a ladder up; or low over the river from the stilt village to the far bank. | `modern_monsoon_river_1` |
| 2 | The waterfall falls from the flat top of a karst block with no river above it. | far, x 330-420, y -110 to -300 | S2 | Water that comes out of a cave in the karst face (a karst spring) or over a saddle between two towers. | `modern_monsoon_river_1` |
| 3 | The bamboo near piece is a 380 lu fan of identical arching culms from one point, like a fountain or a broom. | mid, x -100 to 300, y -40 to -260 | S2 | A clump of many upright culms of varied heights from a spreading base, arching outward only at the tops under their leaves, a few dead culms; 150-200 lu wide. | `modern_monsoon_river_2` |
| 4 | The jungle canopy is a carpet of identical round puffs. | far, x -260 to 1460, y -150 to -340 | S2 | Emergent trees standing above the canopy, palms and lianas, darker gaps where the river and the karst show, a mist band between layers. | `modern_monsoon_river_3` |

**Impressive.** Karst towers over a monsoon river, a stilt village and a temple in the jungle: this age's most
atmospheric scene. Make the karst towers the hero with the temple between them, mist in the valleys, rain (a sky
theme) over the jungle; the river in front with the patrol boat (it exists). Remove the sky bridge's floating end.

**Compared with live:** the rope bridge and the canopy are the same in live; job 5's karst towers and bamboo are new.

### Modern: the order to fix

1. The airbase's drum mesas (#1) and the monsoon's rope bridge (#1).
2. The waterfall's source, the bamboo, the canopy.
3. City Skyline's fabric, the floating tower block and the bridge's anchorage.

---

## Future

S1: 0. S2: 4. Lite: 2 minor (the holo kiosk loses its hologram; the gardens' waterfall loses its shimmer, the fall
itself is baked).

Nothing here is impossible; the Future reads AI-like for another reason: it is the median sci-fi city. Grey
capsule towers with window bands, translucent ghost capsules in the haze, a pyramid of identical lozenges. Its fix
is identity, not logic.

### Spire City (classic)

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | The city fabric is a field of grey rounded boxes of a few sizes, with no districts or structure: the generic sci-fi city. | far, x -260 to 1460, y -110 to -330 | S2 | Give the Future one architectural idea of its own and use it everywhere: for example towers grown in white ceramic ribs with gardens in their crowns, linked by skybridges at shared heights, a few landmark silhouettes (the twisted tower, the crown spire) and the rest lower and quieter. | `future_classic_1` |

**Compared with live:** better than live (job 5 broke the white-on-white).

### Skyway Metropolis

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | The ghost towers in the haze are translucent grey capsules with no detail, like placeholders. | far/back, x -160 to 330 and 880-1460, y -150 to -330 | S2 | Distant towers as clear silhouettes with a value step, their crowns and skybridges readable, or nothing. | `future_skyway_metropolis_1`, `future_skyway_metropolis_2` |
| 2 | The arcology is a symmetric pyramid of eight identical beveled lozenges, each with a hedge on top. | far, x -40 to 280, y -50 to -440 | S2 | Terraces of different depths and heights, set back unevenly, with structure showing (columns, cantilevers), gardens that spill over the edges, one side cut open by an atrium. | `future_skyway_metropolis_1` |

### Terraformed Gardens

| # | What | Where | Sev | Fix | Crop |
|---|---|---|---|---|---|
| 1 | The waterfall pours from the middle of an arched sky bridge between two plain pylons; no water reaches the bridge. | far, x 850-1050, y -100 to -320 | S2 | Make it an aqueduct: the bridge carries a channel from the terraced hills (visible at its end) and spills into the lake, or pipes climb the pylons to a header tank. | `future_terraformed_gardens_1` |

**Impressive (the age).** Each scene needs one silhouette nobody else has: Spire City's twisted tower and arch,
Skyway's arcology and needle tower, the gardens' dome and aqueduct. Keep the city behind them lower, quieter and
cooler, so the white robots read in front. Ambient exists in all three (flying cars, the maglev, the monorail,
drones); light trails at night and the lit windows would give the Future the glow it should own (signals, not
decoration).

### Future: the order to fix

1. The ghost capsules and the city fabric (identity).
2. The arcology's lozenges; the aqueduct's source.
