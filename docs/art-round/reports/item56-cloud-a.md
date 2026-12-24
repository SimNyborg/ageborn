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
