# Cloud builder POLISH-ART: report

READY FOR REVIEW 5116747a (A3)
READY FOR REVIEW 0c225106 (D8)
READY FOR REVIEW 653a21d2 (D9)

Branch `polish-art`, from `main-ipy06f` at f95ca19b. The brief is D8, D9, A2 and A3 of
`docs/reviews/r4-followups-open.md`, one item per commit in the order D9, D8, A3, A2.

## D9: the avatar's Hoplite Helm

READY FOR REVIEW 653a21d2

**What changed.** `src/ui/components/avatar/starter.ts`, `hat_horned_helm` only (the id stays for old saves; the
name "Hoplite Helm" in `src/i18n/avatar.en.json` is unchanged, the art now supports it). The old art was an ochre dome,
ochre cheek guards framing the face like a bob, a full-width teal band and a crest hanging down the right like a
feather. The new art is an Attic helmet:

- the bowl in polished bronze with a specular streak and the incised temple scroll of the troop
  (`art/blender/units/hoplite.py`, `_helmet_detail`);
- a raised brow ridge that arches over each eye and runs down into a short nose guard, with a thin verdigris line
  along its lower edge (the troop's teal rim, now an edge instead of a headband);
- cheek pieces in the aged dark bronze, hard-edged plates cut round the eyes, parted from the face by their ink
  outline and casting a shadow onto it, with a sheen stroke and two rivets so they read as metal and not as hair;
- the red horsehair crest standing upright on a verdigris holder (the troop's teal knob) and sweeping back, ending
  at the ear instead of hanging to the jaw;
- `hidesEars` (the cheek pieces cover them) and `hidesHairBack` (a bun or ponytail no longer pokes out of the bowl).

**Decisions.** An Attic (open-faced) helmet, not a Corinthian: a Corinthian covers the eyes and mouth, and the avatar
lives on its expressions (emotes, moods). The brief allowed either. I removed a neck-guard flare I tried first,
because its silhouette below the cheek pieces brought the bob back. The main cause of the "blond bob" read was that
the old bronze (#dcaa48) and dark bronze (#9a6428) sit right on the blond (#e0b85a) and light-brown (#9a6a3c) hair
tints, so the fix leans on metal cues (hard plate edges, specular streaks, rivets, the ink line) rather than on a
new hue.

**Checked.** Playwright at 844x390 and 1280x720 on the mid fixture (Elder Mudtoes wears the helm): Home chip
(30 px), VS, Result, Profile and the Customize stage, plus a scratch page with four skin and hair combinations at
150, 72, 44 and 30 px. It reads as a bronze helmet at every size; at 30 px the gold dome, the dark cheek plates and
the red crest still separate. Before (left) and after (right), 150/72/44/30 px:
`docs/reports/polish-art/d9-helm-before-after.webp`.

Tests: `npm run typecheck`, eslint on the file, and vitest on the avatar, components, customize, general and
avatar-migration tests (84 passed).

## D8: the Bronze road's Cyclopean wall

READY FOR REVIEW 0c225106

**What changed.**
- `art/blender/world/scenes/grounds.py`: the wall is no longer 3D lumps. The 3D pass lays only the shadowed void, and
  a painted pass after the render (`paint_cyclopean_wall`, registered in `GROUND_PAINT`) draws the stones in numpy in
  the troops' cel style: a power diagram of big block centres (one block the wall's height, or two or three stacked at
  their own splits, never in courses), the joints bent by a slow warp and rounded at the corners like unhewn stone,
  chinking stones where three blocks meet (about 40 along the lane), each joint its own width (0.45 to 1.4 lu), every
  stone with the troops' ink edge of its own fill (outline v4: fill x 0.46, value at most 0.42), a lit top arris, a cel
  shadow band along the lower edge and a softer one down the right side (light high on the left, as on the units),
  ambient occlusion into every joint, a void darkest under the stone above it, a slow mottle, a few chisel pits and a
  hairline crack in about a fifth of the stones, and an uneven foot that shades the field. It is drawn at 3x and
  averaged, so no edge stair-steps. Seeded: a rerun gives the same bytes (checked).
- The ground renders at 2.0 px per lu (`GROUND_PPL = {"bronze_road": 2.0}`), 3440 x 580 px. The other eleven grounds
  are byte-identical to a render of the old code on this machine (checked kingsmoat and stone_trail; the code path
  for every other ground is unchanged).
- `src/visuals/adapters/procedural/backdropView.ts`: the game reads a ground's px per lu from its width over the ground
  frame's (`groundPxPerLu`, with a fallback to 1.3), so the Bronze road's denser file needs no table and every other
  ground loads exactly as before.
- `tests/integrity/groundDensity.test.ts` (new): every installed ground keeps the frame at its density, stays under
  4096 px, and only the Bronze road is dense.
- `art/blender/world/README.md`: a paragraph on `GROUND_PPL`, `GROUND_PAINT` and the wall.

**Decisions.**
- A painted pass instead of 3D blocks. The ground is a flat plane lit from the camera, so 3D lumps on it get no top
  light and no occlusion; that is why the old wall read flat. The pipeline already has 2D paint passes for scenes, and
  painting gives exact control of the ink edge, the cel bands and the joints. The result still comes out of
  `backdrop.py`, deterministic, through the same install.
- 2.0 px per lu, not the unit sheets' 2.46: 2.46 would make the ground 4232 px wide, over the 4096 px texture limit
  of many phone GPUs. 2.0 matches a retina desktop (about 1.8 device px per lu) and is close to a 3x phone (2.7).
  No separate HD file: the grounds have no HD tier, and adding one meant new loader and memory plumbing for one image.
- **Cost, for the reviewer to weigh:** the file grows from 39 KB to 83 KB, and its GPU texture from about 3.4 MB to
  8.0 MB while a Bronze half is on screen (also on Lite). If that is too much for Lite, the alternative is a 1.3 px per
  lu copy for Lite, which needs the loader to pick by quality.

**Checked.** A real Bronze battle (the sandbox with real art, `format=standard.bronze`) at 1280x720 (1x and 2x) and
844x390. At 1280x720 the wall now reads as big inked blocks with lit tops and shadowed undersides next to the
cel-shaded troops; at 2x it is crisp. On a phone at 844x390 the HUD covers most of the wall, as before. Before (top)
and after (bottom) at 1280x720: `docs/reports/polish-art/d8-wall-before-after-1280.webp`; the 2x crop:
`docs/reports/polish-art/d8-wall-retina.webp`.

Tests: the backdrop fit and landmark guards (`backdropFit.test.ts`, `backdropScenes.test.ts`), `ageGround.test.ts`,
`matchMemory.test.ts` and the new density test pass; `sizes.py` OK; typecheck and eslint clean.

## A3: the machine bed's loop click

READY FOR REVIEW 5116747a

**What changed.** The beds' loop windows were cut from the take's wrap after a non-circular high-pass and compressor
(`master_eras.py`), so the last sample of the window did not run into the first. The raw takes are not in the
repository, so the new `tools/audio/eleven/remaster_eras.py` works from the installed sheets: it decodes a sheet, cuts
each sound out at its manifest span, cross-fades the bed loop's last 40 ms equal-power into its first, resamples the
loop circularly back to exactly 30.000 s (0.13% slower, about 2 cents) and refills the 0.25 s margins from the loop
itself, then `install_rec.py` repacks the sheet. With `--seam-only` it touches only beds whose wrap measures above the
loop's own 99.9th percentile: machine and Future. Powder and Ancient are left as they were (no needless second
generation). The new `tools/audio/eleven/eras_measure.py` measures what ships (`--json` for the numbers).

Every id, span, loop window and sheet length in `src/audio/recorded.gen.ts` is unchanged (the diff is the two
`era_machine` and `era_future` sheet lines: new hashed names and bytes). Ogg 233 to 234 KB (machine) and 236 to 212 KB
(Future); decoded length the same.

**Seams, re-measured** (wrap = the loop's last sample into its first, as Web Audio plays it; step = one-sample jump
against the 99.9th percentile of the steps inside the loop; HF = 1 ms RMS above 3 kHz at the wrap against the loop's
own 99.9th percentile):

| bed | file | step before | step after | p99.9 | HF before | HF after | HF p99.9 |
|---|---|---|---|---|---|---|---|
| machine | Ogg | 0.00865 | 0.00076 | 0.00379 | -47.3 dB | -83.5 dB | -66.1 dB |
| machine | AAC | 0.00771 | 0.00012 | 0.00380 | -49.2 dB | -81.4 dB | -65.4 dB |
| Future | Ogg | 0.00589 | 0.00232 | 0.00220 | -55.8 dB | -71.1 dB | -78.0 dB |
| Future | AAC | 0.00149 | 0.00136 | 0.00230 | -55.8 dB | -73.8 dB | -76.6 dB |
| powder | Ogg / AAC | 0.00059 / 0.00261 | same | 0.0054 / 0.0058 | -71.2 / -65.7 dB | same | -56.1 / -54.0 dB |
| Ancient | Ogg / AAC | 0.00043 / 0.00568 | same | 0.0049 / 0.0049 | -67.5 / -60.8 dB | same | -57.5 / -56.7 dB |
| battle (old bed) | Ogg | 0.00217 | same | 0.00707 | -61.1 dB | same | -48.6 dB |

The machine bed is clean in both formats. The Future bed improves by 15 to 18 dB at the wrap; the master itself
measures -85.1 dB, so what is left is the lossy codec coding the two copies of the margin a little differently, a 1 ms
trace 14 dB over the bed's very dark HF median (-85 dB). A2 adds a bright layer to that bed, after which it is
measured again. The Ancient AAC step is 17% over its percentile with HF well under it, unchanged from main and not
audible in my judgement; I left it.

Tests: `npx vitest run src/audio tests/integrity` 416 passed.

**For the owner (lyt efter på telefonen):** Spil et slag i Industri- eller Moderne-alderen og lyt til baggrundslyden i
et par minutter. Før kom der et lille klik hvert 30. sekund; det skal være væk nu. Det samme gælder Fremtiden, hvor
klikket var svagere.

## A2

Not started yet.

## Commits

| item | commit | status |
|---|---|---|
| D9 | 653a21d2 | READY FOR REVIEW |
| D8 | 0c225106 | READY FOR REVIEW |
| A3 | 5116747a | READY FOR REVIEW |
