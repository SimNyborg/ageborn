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
