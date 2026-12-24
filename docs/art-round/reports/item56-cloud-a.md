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
