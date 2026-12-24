# Scene logic audit: the 24 battle backdrops (owner item 56)

The owner (2026-12-24): "Many of the backgrounds are very AI-like, with illogical things such as crooked roofs and
things that make no sense. Fix it, so the backgrounds become beautiful and logical, not AI-like, so you get an
impressive feeling of playing the game."

This is the inventory the fix works from: for every battle scene, every element that is illogical, impossible or
generator-like, with a crop, a severity and a fix in the scene's own world, and what the scene needs to feel
impressive. It changes no art and no code. Track SCENE-AUDIT, branch `scene-audit` (from `orch-check` 459fd75).

## Summary

(Filled in as the ages are done; see the end of this file while it grows.)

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

Delivered worst first: Bronze, then the rest as they are done.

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
