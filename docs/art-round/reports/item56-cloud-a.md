# Item 56, cloud worker A: report

Branch `world56-a`, from the freeze commit `9dc22c4`. Scenes, in order: `stone.classic` (Smoke Mountain),
`bronze.classic` (Hill Temples), `stone.glacier_valley`, `stone.sabre_savanna`, `bronze.aegean_harbour`,
`bronze.bronze_city_siege`.

REVIEW's "all scenes round 0" findings (feedback/a.md: no bare sun disc, torn cloud ends, no cone or box landforms,
no accidental faces, depth instead of a frieze, no round repeats at 1x) are applied in every scene below.

## Setup check

- Blender 5.0.1 (bpy), pillow, numpy in `.venv-blender`; `npm ci`; Chromium from `/opt/pw-browsers/chromium`
  (`PW_CHROMIUM_PATH`: the project's Playwright does not find the preinstalled browser by itself).
- Iron Valley rendered here is byte-identical to the installed files (all six files `cmp` equal).
- The polder's reference proof set was made and kept open beside every board.

## Smoke Mountain (`stone.classic`)

### Plan

- **Hero:** the volcano, centre of the far strip. Its silhouette is no longer a symmetric cone with a flat top: an
  older eroded summit forms a shoulder on its left with a saddle between, a parasitic cone on the right flank, a
  broken crater rim that dips on the near side. Dark rock (graded in the far paint) against the pale lit plume and
  the brightest cumulus behind it.
- **Value ladder:** near spruce stand and bank darkest; the volcano the darkest far mass against the lit cloud; far
  ranges pale and blue in the haze; the sky deeper above.
- **Light:** the sun high on the left, off frame (no disc). Forms lit from the left by the normal pass. Cloud shadows
  on the plan: one over the left foothills and the near spruce knoll, one on the right foothills; the volcano's sunlit
  flank and the meadow shelf in front of it in the light.
- **Species:** Norway spruce (stands on the near knoll and the bank, forest on the foothills), birch with drooping fine
  branches (rebuilt locally: kit.birch is a lollipop), Scots pine on the cliff spur.
- **Audit:** S1 #1 water from nowhere: the cliff becomes the front of a spur that runs back into the mountain; the
  stream comes down the spur in a cleft to the lip and the fall drops into a pool that drains across the bank.
  S2 #2 moss pads: removed; moss as a thin skin on the ledges' tops. Nit #3 lollipop birches: a local birch builder.
- **Else at 1x:** faceted snow cones in the back and far ranges (asset pack) become one continuous ridged range each
  with saddles and snow in couloirs; the foothills' row of hill cushions and the meadow shelf's row of rock pillows
  become terrain sheets; the plume's string of beads becomes a painted column of smoke that widens, thins and bends
  downwind; the runtime sun and runtime clouds give way to a painted sky; the bank's rows of round grass balls become
  tussocks and low creeping patches.

### Result

- **Commit:** the first `Art: item 56, Smoke Mountain` commit on `world56-a` (its hash is recorded in the next
  scene's section, so no commit is amended).
- **Audit items fixed:**
  - S1 #1 water from nowhere: the cliff is now the bedded front of a spur that is part of the bank's height field and
    runs back toward the mountain. A stream sunk in a dark bed runs down the spur to the lip (the fall's `source`),
    the fall drops into a pool, and a brook drains the pool across the bank toward the lane.
  - S2 #2 moss pads: removed. The ledges carry grass tops only.
  - Nit #3 lollipop birches: a local `_birch` in `stone.py` with a white trunk, a few forks and hanging leaf masses.
- **Other changes:**
  - Hero: the volcano with a broken crater rim and an older eroded summit on its left shoulder; the parasitic cone
    from the plan was dropped (it read as a second cone and buried the props). Rock graded in the far paint.
    Painted plume from the crater, bent downwind, instead of the bead puffs. One ambient puff stays.
  - Ranges: back and far ranges are one ridged terrain sheet each with saddles and snow down the couloirs, replacing
    the faceted cones.
  - Foothills and the meadow shelf are terrain sheets with spruce forest that stops at the cone's foot.
  - Light: sun high left, off frame, no disc. Cloud shadows over the left foothills and the right range; the
    volcano's flank and the camp shelf in light. Column shadows in the mid strip.
  - Sky: painted gradient, torn streaks, three far cumulus, a lit heap behind the volcano (runtime clouds off).
  - Species: Norway spruce on the near knoll, the bank and the spur; the local birch in two groups and beside the
    erratic. Scots pine on the spur was tried and dropped (its pads read as bonsai at 1x).
  - Ground: tussocks and one low creeper row replace rows of grass balls; the hearth ring has eight stones of
    different sizes; the erratic sits half-buried with a contact shadow.
- **Self-checks:** posterize: the volcano reads as the one dark far mass against the lit cloud and snow; near spruces
  darkest. 1x crop: no stepping-stone stream, no round repeats in a line, no bead smoke. Tags: landmark "volcano",
  near "spruce stand", "erratic", "spur spruces" (HUD-fit guard passes). No lint line. Sizes: total 110,186 B, json
  3,068 B. `backdropFit` and `backdropScenes` tests: 51/51.
- **Missing / nits:** the plume is faint at phone scale (it sits partly under the top HUD bar); a small dark outcrop
  lump on the old summit; the desktop's top-left cloud touches the frame edge.
- **Local kit copies:** `_birch` (instead of `kit.birch`), `_range` (instead of the faceted range cones). Requests:
  `docs/requests/world56-a-birch.md`.

## Hill Temples (`bronze.classic`)

Smoke Mountain's commit is `ade5406b`.

### Plan

- **Hero:** the acropolis: a bigger Doric temple (7 columns, turned so its lit side shows) on a plateau cut square
  into the rock, a lower terrace with a propylon at the head of a monumental stair, a tholos at the terrace's end, and
  retaining walls with a coping. The volcano island behind it on the sea as the back plane's silhouette with a thin
  plume bent downwind; the village knoll and the stoa as the far plane's lower notes.
- **Value ladder:** near cypresses and the great olive darkest; the marble the brightest mass with a cool shade side;
  the volcano mid-value in the sea haze, darker than the sky; the mainland ridge palest.
- **Light:** the sun high on the left, above every frame's top (no disc in view). Normal-pass light from the left on
  every strip; cloud shade on both ends of the far and mid strips, the acropolis in the light.
- **Species:** olive (rebuilt locally), Italian cypress, grapevine on wires, maquis.
- **Audit:** #1 stoa roof (kit job-6 fix kept; checked), #2/#3 temple gables (kit job-6 fix kept; checked on all three
  temples), #4 the small temple overlapping the stoa (removed), #5 cella sausage (kit job-6 square cella; checked),
  #6 great olive (local olive builder), #7 bead wall (job-6 coursed wall kept, set on the new ground), #8 vineyard
  (job-6 wired rows kept; the tall cypress moved off the village), #9 olive balls and mushrooms (local olive builder
  in loose rows). Plus the round-0 items: no sun disc, the cone volcano, the cushion hill rows.

### Result

- **Commit:** the `Art: item 56, Hill Temples` commit on `world56-a` (hash in the next section).
- **Audit items fixed:**
  - #1, #2, #3, #5: the kit's job-6 fixes were already in the freeze (gable prism, hipped stoa roof on the
    entablature, square cella); checked at 1x on the temple, the shrine and the stoa, no change needed.
  - #4: the small temple at the stoa's end is removed; cypresses take its place.
  - #6 and #9: a local `_olive`: a flared foot, a split trunk whose two stems cross, five to seven kinked limbs, each
    ending in three or four lumpy masses of their own sizes, the crown wider than tall with the limbs showing. Groves
    are loose rows with gaps and trees of their own sizes; the far "mushrooms" are the same builder small. The great
    olive moved to the left frame (right of the shrine it slid over the acropolis at the phone's far pan; the HUD-fit
    guard caught it).
  - #7: the coursed cyclopean wall and gate tower now follow the new ground.
  - #8: the vineyard terraces sit on a slope cut for them; the tall cypress stands at the vineyard's end, off the
    village.
- **Other changes:**
  - Ground: the far hills and the front swells are one terrain sheet (they were twelve round hills in a row); the
    acropolis plateau and lower terrace and the stoa terrace are cut into it, limestone where it is steep. The mid
    bank is one sheet with the shrine's knoll and the vineyard slope (it was fifteen rock cushions).
  - Back: the volcano island is a terrain sheet with a shoulder and a shallow breached caldera, darker than the sky
    (it was a pale lathe cone with a flat top), plus two low islets; the plume is painted from the caldera.
  - Sky: painted; small cumulus with their bases at their own heights, smaller toward the horizon; torn high streaks;
    the runtime sun kept as a sun for the sky themes but moved above every frame's top, no runtime clouds.
  - Mainland ridge: one soft ridged sheet (was grey cushions).
  - Mid ground cover: tussocks and a low creeper row instead of round grass balls; six limestone boulders half sunk
    with contact shadows instead of fourteen loose rocks.
  - Village houses stand on the ground under their middles, their backs cut into the knoll (the lint found them
    floating on the steeper knoll).
- **Self-checks:** posterize: the temple is the brightest mass; cypresses and the great olive darkest; volcano
  mid-value against the sky. 1x crop: no round repeats in a line (the far grove thinned after the first 1x look),
  no faces, no frieze across the hero's plane. Tags: landmark "acropolis", near "great olive", "cypress pair".
  No lint line (a clone run in the far grove was fixed by cycling the trees' sizes). Sizes: total 108,307 B, json 2,189 B,
  far quality 86. Guard tests 51/51.
- **Missing / nits:** the procession on the stair and swallows (REVIEW's ambient idea) are not added; the village is
  small at phone scale and its cube houses read soft-cornered (kit `cube_house`); the far ridge on the far left still
  has one sharp peak.
- **Local kit copies:** `_olive` (instead of `kit.tree(preset="olive")`). Helpers `_range`, `_ridge`, `_wave`,
  `_tussocks` are imported from `stone.py`. Request: `docs/requests/world56-a-olive.md`.

## Glacier Valley (`stone.glacier_valley`)

Hill Temples' commit is `69e56cc9`.

### Plan

- **Hero:** the glacier between the twin horns (kept: the loft, its crevasses, moraines, the serac snout and its cave);
  the land round it rebuilt so the ice runs in a real valley.
- **Audit:** S1 #1 ice from nowhere: the icefall drops from the lip of a hanging valley, a snowfield trough cut into a
  spur of the peak behind it. Nit #2 slab valley walls: the walls are part of one ground sheet, rising from the ice's
  edge in a concave curve with buttresses, snow lying on the gentler ground.
- **Also at 1x:** rows of cone peaks in the back and far strips, a row of snow cushions on the floor and the bank, the
  kit spruces' snow lumps (cotton balls), the meltwater as a chain of ovals, the terminal moraine as a row of stones,
  the frozen fall as five even pipes, a bare sun disc and runtime clouds.

### Result

- **Commit:** the `Art: item 56, Glacier Valley` commit on `world56-a` (hash in the next section).
- **Audit items fixed:**
  - S1 #1: the icefall hangs from the lip of a hanging trough cut into a spur that rises back into the flank of the
    peak behind it (`GV_HANG`); its snowfield's tongue spills over the lip, its columns are of their own widths and
    lengths, the fall's source is the snowfield (`note_fall`).
  - Nit #2: the valley walls rise from the ice's edge as concave slopes with buttresses into the horns and shoulders,
    all one terrain sheet (`_gv_far_z`); rock where steep, snow on the gentler and higher ground.
- **Other changes:**
  - Back and far ranges: ridged sheets with saddles (`_range`, `_ridge`), no cones; the col the glacier is born in is a
    real low point between the horns.
  - Floor and bank: terrain sheets (no cushion rows); spruces and the camp placed on the ground.
  - Spruces: a local `_snow_spruce` with one thin snow cap per tier instead of the kit's snow lumps.
  - Meltwater from the snout and the channel from the cave: one sunk ribbon each.
  - Terminal moraine: a scatter of stones of their own sizes, sunk.
  - The ice cave moved right (x 950) so it no longer slides over the glacier at the phone's far pan (the HUD-fit guard).
  - Sky painted (small cumulus at their own heights, torn streaks), the runtime sun kept for the themes but above every
    frame's top, runtime clouds off. Light from the left by the normal pass, a cloud's shade over the right shoulder.
- **Self-checks:** posterize: the near spruces darkest, the ice and snowfields brightest, the walls mid. 1x crop: no
  pipes, no ovals, no cushion rows; the spruce stands are of their own heights. Tags: landmark "glacier", near "big
  spruce", "ice cave". No lint line. Sizes: total 111,876 B, json 2,554 B, mid quality 86. Guard tests 51/51.
- **Missing / nits:** the far-right range's rock shows vertical streaks from its ribs; the twin horns are still the
  biggest forms and fairly symmetric; the mammoth path in front of the snout was not moved.
- **Local kit copies:** `_snow_spruce` (instead of `kit.spruce(..., snow=True)`). Request:
  `docs/requests/world56-a-snow-spruce.md`.

## Sabre Savanna (`stone.sabre_savanna`)

Glacier Valley's commit is `6123633e`.

### Plan

- **Hero:** the natural arch, now as rock that belongs to the plain; the sabre-tooth's kopje, the herd and the near
  acacia stay.
- **Audit:** S2 #1 the arch on a stepped pedestal, a horseshoe of one thickness: the eroded remnant of a sandstone fin
  standing on the plain, thick legs that widen into the ground in heaps of fallen blocks, a thinner span, strata at the
  same heights through both legs, rubble on the plain. S2 #2 the chimney rock as a banded drum: a hoodoo, a pillar of
  its own girths narrowing upward under a wider cap rock.
- **Also at 1x:** the horizon plateau as stacked slabs, the plain and the bank as rows of cushions, one fan of grass
  repeated along the bank, the bare runtime sun and clouds; the review asked for a low sun behind the dust haze.

### Result

- **Commit:** the `Art: item 56, Sabre Savanna` commit on `world56-a`.
- **Audit items fixed:**
  - S2 #1: `_arch` is a fin remnant on the plain (no mesa); the legs flare into heaps of fallen blocks, the span thins,
    three strata bands run through both legs at the same heights, rubble lies out on the plain.
  - S2 #2: `_hoodoo`, a leaning soft-rock pillar with harder beds standing out, a wider cap rock on top and a talus
    skirt.
- **Other changes:**
  - Back: the escarpment as one ground sheet (`_ss_scarp_z`): a cliff band with level beds over a talus slope, a gap
    under the moons' place, a flat-topped butte standing off it.
  - Far: the plain as one ground sheet; every tree, kopje, mound, tent and grazer placed on it; the far herd in loose
    groups (`kit.scatter`). A normal-light pass from the low sun on the left, a cloud's shade on the right.
  - Mid: the bank as one ground sheet with the watering hole's hollow; tussocks of their own sizes in drifts
    (`_tussocks`, shared with Smoke Mountain); everything on the bank set at its ground height.
  - Sky painted: a low sun setting behind the escarpment's rim, a torn streak across it, small cumulus over the plain at
    their own heights, a high mare's tail. The runtime sun stays a sun but above every frame's top; runtime clouds off.
  - The pond's shimmer has two points instead of three, to keep the json in its budget with the two marks.
- **Self-checks:** posterize: the near acacia and kopjes darkest, the arch mid, the escarpment pale in the haze. 1x
  crop: no pedestal, no drum, no cushion rows. Tags: landmark "arch", near "great acacia". No lint line. Sizes: total
  102,400 B, json 3,060 B. Guard tests 51/51.
- **Missing / nits:** the kopjes are the kit's boulder heaps (round stones; they read as granite at 1x, so I left them);
  the mid's deer and the near acacia are unchanged.
- **Local kit copies:** none.

## Aegean Harbour (`bronze.aegean_harbour`)

Sabre Savanna's commit is `60372e47`.

### Plan

- **Hero:** the headland town as the review describes it: one limestone headland rising from the sea, the town
  clinging to its harbour slope, a shrine of the age at its crown, the lighthouse on its islet as the counterweight, the
  sea as the quiet middle plane, the quay as the near frame.
- **Audit:** S1 #1 the town as dice with faces; S2 #3 the islands as stone pillows; S2 #4 the chapel and bougainvillea
  (job 6 already replaced them with a temple; checked); S2 #5 the second island's temple roof (the `kit.temple` fix,
  checked); S2 #6 the statue; nit #7 the cypress on the water (job 6 moved it onto the bank; checked). S1 #2 the galley's
  stern (job 6 redrew it as a galley drawn up on a slip; checked at 1x, kept).
- **Also at 1x:** the bare runtime sun and clouds, the far islands as rock blobs.

### Result

- **Commit:** the `Art: item 56, Aegean Harbour` commit on `world56-a`.
- **Audit items fixed:**
  - S1 #1: about 25 houses instead of about a hundred, each a crisp block of its own width and height with a parapet of
    its own height, a door at street level on one side, one window off the door's line (open with folded shutters, or
    shut), barrel vaults on a few; gaps between the groups so the slope shows; two stepped lanes as runs of steps on the
    ground. The town sits on one side of the headland, so its silhouette climbs to the crown and the cliff, not a cone.
  - S2 #3: the headland, the lighthouse islet, the second island and the far islands are ground sheets rising out of
    the sea: a sea-worn shelf and a low sea cliff at the foot, the slope stepping in terraces, a sheer cliff with dark
    cracks over the water on the right, foam at the rocks' feet. The second island is lower and hazier, its houses
    removed, so the sea reads between.
  - S2 #6: the statue as a striding warrior in verdigris bronze (kilt, tapered torso, crested helmet, round shield, a
    spear held upright) on the stepped plinth.
- **Other changes:** sky painted (small cumulus at their own heights, torn streaks), the runtime sun above every
  frame's top, runtime clouds off; light from high on the left; oleander in flower in the scrub.
- **Self-checks:** posterize: the near cypresses and the galley darkest, the town and the sea mid to light, the
  islands pale. 1x crop: no grid of windows, no pillows. Tags: landmark "headland town". No lint line. Sizes: total
  79,146 B, json 2,274 B. Guard tests 51/51.
- **Missing / nits:** the near banks at both ends of the quay are still rounded rocks; the houses' walls are a
  little soft at the edges at 1x.
- **Local kit copies:** `_ah_house` (a house of the age in place of `kit.cube_house`, whose two windows over a door
  read as a face). Request: `docs/requests/world56-a-house.md`.

## Siege of the Bronze City (`bronze.bronze_city_siege`)

Aegean Harbour's commit is `4a88191d`.

### Plan

- **Hero:** the gate of the burning city with the horse in the camp before it; the camp frames the lane at both ends.
- **Audit:** S1 #1 the cushion side walls (job 6 ended the front wall in two corner towers; checked at 1x, kept); S2 #2
  the bare standard (job 6 put a bronze disc with horns and a red cloth on it; checked); S2 #3 the ram's shed; S2 #4 the
  smoke as strings of balls (job 6's plume was still a stack of discs at 1x); S2 #5 the olive rows (job 6 felled them;
  checked); nit #6 the horse's head (in `fauna.py`, not mine; left).
- **Also at 1x:** the plain as rows of cushion swells, the tell as stacked boxes, the bank as a row of cushions, the
  bare runtime sun and clouds; the review asked for smoke darkening the sky over the city.

### Result

- **Commit:** the `Art: item 56, Siege of the Bronze City` commit on `world56-a`.
- **Audit items fixed:**
  - S2 #3: the ram's "tortoise" in profile: a long A-frame on six solid wheels, its hide roof reaching near the ground,
    seams down the slope, the ram log slung from the ridge on ropes with its bronze head out of the front.
  - S2 #4: the smoke painted (`sb_far_paint`): sooty and narrow at the fire, widening and paling as it rises, bent
    downwind into a brown pall over the city's right half (`sb_sky`). The moving smoke at the foot stays.
- **Other changes:** the plain and the tell as one ground sheet, the tell's terraces cut square into it with mud-brick
  retaining faces; the far tents on the ground; the bank as one ground sheet (about level, the camp's trampled
  ground); the sky painted with the sun off the frame and runtime clouds off; light from high on the left.
- **Self-checks:** posterize: the camp and the horse darkest, the walls mid, the smoke dark against the pale sky. 1x
  crop: no beads, no table shed, no cushion rows in front. Tags: landmark "wooden horse". No lint line. Sizes: total
  101,629 B, json 2,413 B. Guard tests 51/51.
- **Missing / nits:** the back strip's dunes on the right are soft humps (the shared `ridge`); the horse's head and
  sledge (nit #6) are `fauna.wooden_horse`, outside my files; the citadel's platform is still a box.
- **Local kit copies:** none.

## REVIEW round 1 fixes

### Smoke Mountain (`stone.classic`), round 1

1. **The fall's cliff read as a built wall.** The `kit.strata_cliff` block is gone. The crag is now part of the bank's
   ground sheet (`_sm_spur`, `_sm_is_rock`): bare rock only in the steep band between a ragged foot line and the
   spur's top, as tall as the crag is there, so it is tallest at the notch and tapers out into turfed slopes at both
   ends. Its top follows the ground, with the notch the stream has cut 7 lu into the lip. The beds are painted pixel
   by pixel (`_crag_beds`, the terrain's quads stepped them): beds of their own thickness that dip to the right and
   wave, a dark parting under each, joints here and there. The crag's right end is turned from the sun and darker.
   Outcrops and scree fan out under both ends, and three lit blocks break the top edge.
2. **The stream did not read.** It now comes down the spur toward the camera from the pines on the skyline (a stream
   running across the view foreshortens to a hairline at 12 degrees) in a V-cleft cut into the ground, 16 lu across:
   its left wall in shade, its right lip lit, the water on the floor, white at two steps. It pours from the notch into
   a dark pool ringed with lit foam, and the brook winds across the bank to the lane in a shallow bed.
3. **The plume hid behind the HUD bar.** It is painted along a bent path (`_bent_plume`): it climbs 8 lu out of the
   crater, bends over and streams 440 lu downwind at a low angle. In the Lite battle shot it reads as a grey band
   under the bar. The ambient puffs rise 2.5 lu/s and drift 14 lu/s to match.

Nits: the old summit moved left and down (x 340, 172 high), so it stands as a lower shoulder with a saddle, and a
dark lava channel with a lit edge runs from the breached right rim down the right flank. The cone's forest is four
stands with clearings, small trees inside and larger ones along their edges. The dark lump was one of the old
summit's outcrops; outcrops are off. The desktop's top-left tower is now a smaller heap clear of the frame's edge.
Sizes: total 110,817 B, json 3,069 B. No lint line. Guard tests 51/51.

### Hill Temples (`bronze.classic`), round 1

1. **The hero's value and the tangent.** The volcano island is now grey-brown lava rock (`isle` 0x6E625C), the back
   strip's haze cut to a light veil (`look` back 0.14/0.06/0.12), with the sea haze painted on its lower third only.
   The volcano moved to x 470, behind the acropolis: at phone L, M and R, in the Lite battle shot and on the desktop
   the temple's colonnade stands in front of the dark cone and never meets its outline. The far strip's side light is
   stronger (`ks` 0.4), so the temple has a clear shadow side.
2. **The cone.** The left rim stands highest; the crater; the right rim 24 lu lower with the breach notched into it,
   and from the breach a near-black lava channel runs down the right flank, widening. The ridge line is ragged. Five
   gullies of their own lengths are cut into the front as V-clefts and painted per pixel (`_isle_clefts`): the shaded
   left wall dark, the sunlit lip paler, each wandering a little.
3. **The great olive.** A new builder, `_olive_mass`: the same short, thick, split, leaning trunk, its limbs reaching
   into one irregular crown about twice as wide as tall, built of 34 overlapping masses without outlines (so they
   merge), two small gaps where limbs show, silver-green a step lighter than the cypresses, pale undersides along the
   lower edge.
4. **The grove's bead row.** Three loose groups across the slope with gaps, each with one old wide tree and young
   ones beside it, all of their own sizes and leans, built with `_olive_mass`.

Nits: the village's houses are crisp faceted blocks (`_ah_house` now builds walls and parapets with
`kit.faceted_box`: the sunward face lit, the camera face mid, the far side in shade). The procession and the swallows
are left out (they would need new props; the budget allows them, but I put the time into the other scenes' fixes).
Sizes: total 104,871 B, json 2,189 B. No lint line. Guard tests 51/51.

### Glacier Valley (`stone.glacier_valley`), round 1

1. **The hero's value.** The valley walls (the inner faces of the twin horns and the walls along the ice, out to the
   shoulders) are bare rock now and painted per pixel about two value steps down in a cool shade (`_gv_wall`,
   `_gv_wall_shade`); snow stays only where a face turns up (a ledge). The white tongue is framed by dark rock. The snout's
   blocks are three-value boxes: a blue shadow side, a lit face, snow on the broader tops.
2. **The glacier's head.** The flat slab came from the valley-wall term, which held the ground at the ice's height
   all the way to the back of the strip. The walls now end with the ice, and beyond its head the basin's snow rises to a
   col shaped as a saddle whose skyline curves up into both horns (checked as a smooth skyline from 331 at the col to
   364 and 373 at the horns' shoulders). No far peak was added (the back strip pans at another rate, so it would not stay
   in the col).
3. **The snout.** A broken ice cliff of nine blocks of very different widths (7 to 36 lu) and heights, leaning both
   ways (`_tilt_box`, a faceted box with a roll), dark-blue clefts between them (a dark slab behind the cliff), two
   blocks fallen onto the moraine, the meltwater portal at the foot.
4. **The icefall.** A U-shaped notch cut into the ridge between two shoulders, its snowfield filling the trough and
   sloping down to the lip (the fall's source note now sits on that snowfield). The fall is one frozen sheet over the
   lip that splits into columns of very different widths and lengths, fanning out as they drop, with a cone of fallen
   ice and a few blocks at its foot.
5. **The ice cave mound.** Rebuilt as a low outcrop of four jointed crag blocks (`_crag`: an irregular ring battered
   inward in two stages, a ragged top with each corner at its own height, three values by face), a thin snow cap on the
   upper faces only, joints down the front, the cave mouth with icicles. It is about half the old height and narrower.
6. **The camp.** Moved left of the snout (tusk arch at x -66, tents at -10, 82 and 114, rack, fire), the big spruce
   moved further left, the spruce stand and the ice boulder that stood before the snout at the right pan removed or
   moved. The tusk arch and the three tents are tagged near, and the guard passes at both phones and all three pans.

Nits: the spruces' snow lies in two to four uneven clumps per tier on the camera's side, about a third of the tiers
bare, the tip green (no grey cone). The far-right range's streaks: not changed this round (they come from the back
range's snowline; I gave the time to the six items). Question 2: kept as answered.
Sizes: total 105,787 B, json 2,773 B. No lint line. Guard tests 51/51.

### Sabre Savanna (`stone.sabre_savanna`), round 1

1. **The acacias.** A new builder, `_thorn`: the trunk forks low (16-28% of the height) into four or five limbs that
   fan up and out, each kinking sideways at its own joints; the crown is a flat, thin canopy of many small clumps in
   three layers (a dark underside, the body out to a scalloped rim with two or three breaks where sky shows, a paler
   sunlit top shifted toward the sun). Young trees are spindly with two limbs and a sparse crown. Every tree has its own
   height and width; the great acacia, the frame trees, the far plain's trees and two young ones all use it.
2. **The arch and the hoodoo.** Painted per pixel as dark warm silhouettes (`_ss_silhouettes`) over the pale dust
   haze: about 60% toward a deep brown, the span's underside darkest, a rim of warm light on the faces turned to the
   low sun on the left.

Nits: the butte has an irregular plan, a caprock whose rim is broken by bites and a wide talus apron; the dust devil
is drawn in a frame twice as wide and in the plain's own colours, so it reads narrow at its dust skirt and widening
upward; the termite mounds are irregular leaning chimneys with one to three side chimneys of their own heights
(`_chimney_mound`); the kopjes carry split angular slabs and dark joints (`_kopje_blocks`), and one request covers
both the ridge humps and the kopjes (`docs/requests/world56-a-savanna-kit.md`).
Sizes: total 103,479 B, props 14,100 B, json 3,069 B. No lint line. Guard tests 51/51.

### Aegean Harbour (`bronze.aegean_harbour`), round 1

1. **The town.** Rebuilt as five packed tiers up the harbour slope: crisp square blocks (`_ah_house`, three-value
   faceted walls) with flat roofs and low parapets, sharing their walls, each row standing higher on the slope so its
   roofs make the next row's terrace; widths 14 to 32 lu and heights 12 to 25 lu drawn per block; lanes as dark gaps
   between houses about one block in five; small dark rectangular windows off the centre line (a `windows="dark"`
   option, so Hill Temples' village stays as it passed). The old stepped-lane boxes and barrel vaults are gone.
2. **The headland.** Dark grey limestone (`AH_ROCK`: top 0x726D67, cliff 0x64605B, cracks 0x504D4A, about two value
   steps under the sea), scrub in a few patches only; the skyline has a shoulder below the crown and a saddle between
   them; the cliff faces carry irregular vertical joints and broken, slightly tilted ledges painted per pixel on the
   rock only (`_ah_cliff_marks`); the surf line stays at its foot. The white town and the temple now stand on dark rock.
3. **The olives** at the quay's ends use `_olive` from Hill Temples.

Nits: the moored galleys moved to x -10 and 1236, clear of the town at every pan, and are tagged near (the guard
passes); the banks at the quay's ends are jointed faceted limestone ledges stepping down to the water.
Sizes: total 79,587 B. No lint line. Guard tests 51/51.

### Siege of the Bronze City (`bronze.bronze_city_siege`), round 1

1. **The ram's tortoise.** Rebuilt as a steep A-frame (ridge 40 over a half-width of 22) turned 50 degrees, so its
   front gable faces the gate and shows its triangle with a light timber A-frame, the ridge beam runs along the top and
   the long hide slope with its seams comes down to 2 lu above the ground; the wheels sit under the eave and barely
   show. The ram log comes out of the front gable with a bronze head with curled horns. The chariot and its horse moved
   to x 824, clear of it.
2. **The city's walls.** A battered mud-brick wall on a tall stone socle, with nine rectangular towers projecting from
   it at uneven intervals (widths 18 to 42 lu, heights wall + 8 to wall + 38), each on its own socle, with a parapet,
   merlons and one or two slits; the two towers flanking the gate are the biggest. The gate is a dark opening with a
   door ajar under a lit stone lintel, and the relieving triangle carries two lions rampant facing a column.
3. **The hero's value.** The smoke spreads into a dark pall over the city (three painted columns, darker tones, less
   lean, a third older fire on the left), about two steps under the sky behind the walls; a smoke shade lies on the
   plain in front of them; the side light is stronger (`ks` 0.36), so the towers have shadow sides. The bell tent that
   stood in the gate's opening at the left base is struck.

Nits: the houses inside the walls are packed three-value blocks of their own sizes; the citadel stands on a battered
faceted podium with a ledge; the wooden horse is a local copy (`_wooden_horse`: a carved head, a plank mane, a plank
body, a sledge on four big solid wheels) and a request is filed (`docs/requests/world56-a-wooden-horse.md`).
Sizes: total 104,743 B, far 38,394 B. No lint line. Guard tests 51/51.

## REVIEW round 2 fixes

Round 2 passed Smoke Mountain, Hill Temples and Sabre Savanna. Glacier Valley came back with three items.

### Glacier Valley (`stone.glacier_valley`), round 2

1. **The horns' faces.** The cause was the terrain pick: snow or rock was chosen per terrain quad, so the snow came out
   as serrated patches and the light stepped from quad to quad. A new per-pixel pass (`_gv_rock`) now paints the
   range's rock and snow from the depth and normal passes: the rock in three values from normals smoothed over a few
   pixels, couloirs of their own widths and lengths running down the faces as dark V-clefts with a lit right edge (the
   sun is on the left), snow filling the couloirs' lower reaches in broken streaks and lying in short streaks along
   straight, gently dipping strata ledges. The horns hold no snowfield. The gentler peaks have one whose edge reaches a
   little down the couloirs. The horns' inner faces along the ice are a step darker, so the tongue keeps the strongest
   contrast. The diagonal streaks are gone.
2. **The icefall peak's top.** The "keyhole" was a steep terrain quad on the left shoulder. It is gone with the
   repaint and a lower, broader shoulder. The needle right of the icefall is lower and broader (318 in place of 368),
   so its edge no longer steps. Behind the notch the ground fell away, so the notch's snowfield ended in a flat plateau
   with a straight back edge (a white box). The cirque now lies under a ribbed peak, lower than the horns, that rises
   behind the snowfield, and the snowfield sags toward its sides. The fall's source moved to y + 124 (lint).
3. **The fall's top.** The flat lid and the snow disc over the lip are gone. An uneven faceted sheet pours over the
   notch's edge and ends in a ragged rim. About twenty columns hang from it, 0.9 to 5.8 lu wide and of very different
   lengths. Some end short, some merge with the one beside them part way down, and they fan out a little. Thin
   meltwater threads run down the middle.

Nits: the snout's blocks are broken shards (`_shard`: top corners at their own heights, a ragged crest) and the flat
snow lids on them are gone. The back range's light comes from smoothed normals, so its vertical streaks are much
weaker. Some short vertical tongues remain at the snow edge on the far-right peaks' steep faces.
Sizes: total 106,577 B, far 38,844 B. No lint line. Guard tests 51/51.

### Siege of the Bronze City (`bronze.bronze_city_siege`), round 2

1. **The ram aimed at the gate.** The shed is turned to yaw 62, so its front with the ram's bronze head faces up the
   plain toward the gate and we see its rear gable and its near long side in three-quarter view, the ridge running
   away toward the city. The rear gable is hide over its A-frame timbers with the ram log's butt out of it (a dark
   opening there read as a tent's door). The eave is raised to 50, so three solid wheels (radius 7, with hubs) show
   under the near side. The ridge tent that stood at its nose moved from x 440 to 476.

Nit: the lintel has a dark shadow line under it, and the two lions are a darker relief on the pale relieving slab.
Sizes: total 104,863 B. No lint line. Guard tests 51/51.

### Aegean Harbour (`bronze.aegean_harbour`), round 2

1. **The quay's olives.** Both are built with `_olive_mass` (the merged crown that passed in Hill Temples) in Hill
   Temples' leaf, bark and underside colours, a little wider than tall.
2. **The second island.** Rebuilt as rock: a higher summit on the left, a saddle, a lower shoulder on the right and a
   ragged skyline. A low cliff (about 22 lu over 2.5 lu of depth) rises toward the viewer over a widening foot, a rock
   shelf just above the water. The cliff takes a darker tone at the island's haze value and carries vertical joints
   (`_ah_isle_joints`, per pixel). The foam line stays. The terrain grid is finer on the island (3 x 2 lu), so the
   cliff's edge does not step.

Nit: the row of small pale-green scrub ovals on the headland is left out (its random draws are kept, so nothing else
moves).
Sizes: total 81,213 B. No lint line. Guard tests 51/51.

## REVIEW round 3 fixes

Round 3 passed Siege of the Bronze City.

### Aegean Harbour (`bronze.aegean_harbour`), round 3

1. **The temple on a ridge point.** A level terrace (z 134) is cut into the second island's summit, 76 x 38 lu, wider
   than the temple's platform turned by its yaw. Its uphill side is a cut rock face and its downhill end a retaining
   face, both in the cliff's darker tone. The skyline runs flat under the temple before it falls away on both sides.
   The island's terrain grid is finer (2 x 1.5 lu) and its smallest skyline wave is gone, so its slopes no longer step.

Sizes: total 80,791 B. No lint line. Guard tests 51/51.

## Outcome

REVIEW wrote `DONE a`: all six scenes passed (Smoke Mountain, Hill Temples and Sabre Savanna in round 2, Siege of the
Bronze City and Glacier Valley in round 3, Aegean Harbour in round 4). The optional nits in the PASS blocks are left
for a later pass.

## Commits

| Scene | First pass | REVIEW round 1 | REVIEW round 2 | Status |
|---|---|---|---|---|
| Smoke Mountain | `ade5406b` | `9413e56d` | | PASS (round 2) |
| Hill Temples | `69e56cc9` | `360ef943` | | PASS (round 2) |
| Glacier Valley | `6123633e` | `61011e91` | `da4cd434` | PASS (round 3) |
| Sabre Savanna | `60372e47` | `0113b34c` | | PASS (round 2) |
| Aegean Harbour | `4a88191d` | `44cf1bd1` | `919f9ceb`, round 3 `338a2a47` | PASS (round 4) |
| Siege of the Bronze City | `5c91b1d9` | `50550851` | `574df11c` | PASS (round 3) |

## Scenes with no lint line (for STRICT)

All six: `stone.classic`, `bronze.classic`, `stone.glacier_valley`, `stone.sabre_savanna`, `bronze.aegean_harbour`,
`bronze.bronze_city_siege`. Each was checked on its last render with `grep -iE "lint|total"`.

## Local kit copies and their requests

| Copy | In | Replaces | Request |
|---|---|---|---|
| `_birch` | `stone.py` | `kit.birch` (lollipop crowns) | `docs/requests/world56-a-birch.md` |
| `_range` | `stone.py` (used by `bronze.py` too) | the faceted range cones | `docs/requests/world56-a-birch.md` (same file, second section) |
| `_olive` | `bronze.py` | `kit.tree(preset="olive")` (round balls) | `docs/requests/world56-a-olive.md` |
| `_snow_spruce` | `stone.py` | `kit.spruce(..., snow=True)` (snow lumps) | `docs/requests/world56-a-snow-spruce.md` |
| `_ah_house` | `bronze.py` | `kit.cube_house` (windows over a door read as a face) | `docs/requests/world56-a-house.md` |
| `_bent_plume` | `stone.py` | `skypaint.plume` (a column that rises straight into the HUD bar) | `docs/requests/world56-a-plume.md` |
| `_thorn`, `_chimney_mound`, `_kopje_blocks` | `stone.py` | `kit.acacia`, the kit's termite mound and kopjes | `docs/requests/world56-a-savanna-kit.md` |
| `_wooden_horse` | `bronze.py` | `fauna.wooden_horse` (box head, small wheels) | `docs/requests/world56-a-wooden-horse.md` |

## Setup check (end)

- `npx vitest run tests/integrity src/visuals/test`: 73 files, 4,124 passed, 1 skipped (rerun after the round 2
  Glacier Valley push: the same).
- `.venv-blender/bin/python art/blender/world/scenes/sizes.py`: `sizes: OK`.
- No changes outside my two scene modules, my scenes' installed files, my `checks.json` entries, this report and my
  request files.

## Questions for WORLD-D / REVIEW

1. The Siege's wooden horse (nit #6: the box head, the small wheels) is `fauna.wooden_horse`. Should WORLD-D take it,
   or may worker A carry a local copy in `bronze.py` next round?
2. Several of my scenes now keep `celestial: "sun"` with `sunAt` above every frame's top (the sky themes and
   `backdropScenes.test.ts` expect a sun), and paint the light's direction into the strips. Is that the reading REVIEW
   wants, or should the scenes move to a celestial value that hides the disc outright?
3. The shared `ridge` humps in the Siege's back strip and the kit's kopjes in Sabre Savanna read as soft round forms
   at 1x. A kit fix would cover every scene that uses them; should I file one request for both?
