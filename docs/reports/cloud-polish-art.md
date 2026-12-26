# Cloud builder POLISH-ART: report

READY FOR REVIEW 2a0e0f01 (Crest Helm optional nits: varied tufts, tapered ends, lower fan, cheek bead)
READY FOR REVIEW 01619d2e (A3 FIX 1, and the A2 sheets rebuilt CELT-only)
READY FOR REVIEW f067a771 (D8 nits)
READY FOR REVIEW 3994bcb2 (Crest Helm, the orchestrator's addition)
READY FOR REVIEW 5be8a8b8 (D9 nits)
READY FOR REVIEW 0b9cebe9 (A2)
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
(32 px), VS, Result, Profile and the Customize stage, plus a scratch page with four skin and hair combinations at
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
  of many phone GPUs. 2.0 matches a retina desktop (about 1.8 device px per lu), and a 3x phone draws the same 1.8,
  since the renderer caps the device pixel ratio at 2 (corrected after review, D8 nit 3).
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
trace 14 dB over the bed's very dark HF median (-85 dB). A2 redoes the cross-fade in the same pass as its own changes
(one generation from main, not two); its seams are in the A2 section. The Ancient AAC step is 17% over its percentile with HF well under it, unchanged from main and not
audible in my judgement; I left it.

Tests: `npx vitest run src/audio tests/integrity` 416 passed.

**For the owner (lyt efter på telefonen):** Spil et slag i Industri- eller Moderne-alderen og lyt til baggrundslyden i
et par minutter. Før kom der et lille klik hvert 30. sekund; det skal være væk nu. Det samme gælder Fremtiden, hvor
klikket var svagere.

## A2: the powder, machine and Future beds on a phone

READY FOR REVIEW 0b9cebe9

**What changed.** `remaster_eras.py` (the A3 script) does the whole pass from main's sheets, so each sheet is
re-encoded once: the A3 cross-fade where the wrap clicks (machine, Future), then for each of `era_powder`,
`era_machine` and `era_future`:

- **Tilt.** A low shelf takes 8-9 dB off under about 200 Hz, and each bed gets a lift of its own where a phone plays,
  so the three stop sharing one shape: the Gunpowder field round 600 Hz, the machine ages at 1.2 and 2.4 kHz with a dip
  at 630 Hz, the Future a high shelf from 3 kHz.
- **A mid-band layer of its own,** synthesised in numpy (no generation service, nothing new from outside), through a
  short darkened room so it sits far off like the bed, circular so the loop stays seamless, its peaks held to 14 dB
  over its own RMS:
  - powder (it plays in Medieval, Shogun and Gunpowder): a side drum's march cadence across the field, three phrases a
    loop at their own times with a roll, and the dry crackle of a far skirmish made of short grains of the shipped
    `amb_powder_volley` takes;
  - machine (Industrial, Modern): a distant train passing once a loop, wheels clacking over the rail joints in pairs and
    the engine's four-beat exhaust, and a works' plate clanking now and then;
  - Future (Future, Cosmic): bright electrical arcs every few seconds and a thin scatter of crackle between them.
- **Level.** Each bed is levelled to the old battle bed's loudness on the phone model, capped at -37 LUFS full range
  so a desktop hears at most a 1.4-1.7 LU rise.
- **`amb_future_zap`.** A bright electrical crack on the thud's own envelope, 2 LU under it, and the weight under 150 Hz
  down 9 dB, levelled back to the old loudest 200 ms. The boom is still there underneath; it now reads as a zap.

`eras_measure.py`'s likeness is now the correlation of the beds' third-octave levels in dB, which reproduces the
review's numbers (0.986 and 0.982 here for its 0.98); the power cosine I used first did not.

Every id, span, loop window and sheet length is unchanged (`recorded.gen.ts` changes only in the three sheet lines).
Ogg sizes: powder 208 to 226 KB, machine 233 to 234 KB, Future 236 to 236 KB; decoded lengths the same. (These sheets
were rebuilt CELT-only after review; the current numbers are in "A3 FIX 1" below.) All eight era
sheets decode in Chromium at the manifest's lengths. The live path plays the sheets unfiltered at their mastered
level (`service.ts`; the `bed()` and `far()` low-passes in `sounds.ts` belong to the ZzFX stand-ins), so what is
measured here is what plays.

**Measurements, before (main) and after** (phone = this repo's model, `PHONE_SPEAKER`: 300 Hz fourth-order high-pass,
+3 dB at 2.5 kHz; phone350 = `audio_np.PHONE`, the review's figure):

| bed | LUFS full | phone | phone350 | under 250 Hz | centroid |
|---|---|---|---|---|---|
| old battle bed (target) | -38.4 | -38.2 | -39.8 | 4% | 772 Hz |
| Ancient (untouched) | -38.4 | -38.2 | -39.2 | 2% | 773 Hz |
| powder | -38.7 to -37.1 | -45.4 to -38.4 | -46.5 to -39.5 | 82% to 35% | 209 to 538 Hz |
| machine | -38.4 to -37.0 | -46.7 to -38.2 | -47.9 to -39.6 | 85% to 44% | 197 to 602 Hz |
| Future | -38.4 to -37.0 | -43.8 to -38.5 | -45.0 to -39.7 | 63% to 28% | 278 to 607 Hz |

Likeness (1.0 = the same spectral shape), full range / phone model from 250 Hz:

| pair | before | after |
|---|---|---|
| powder / machine | 0.986 / 0.977 | 0.958 / 0.953 |
| machine / Future | 0.982 / 0.976 | 0.818 / 0.812 |
| powder / Future | 0.962 / 0.939 | 0.885 / 0.894 |
| Ancient / powder, machine, Future | 0.757, 0.755, 0.730 | 0.877, 0.857, 0.791 |

The machine and Future beds now differ clearly. Powder and machine still share most of their long-term shape: both
started as the same low rumble, and pushing their EQ further apart bought little (0.95-0.96 over every setting I
tried) while amplifying the 40 kbps codec's noise in bands the takes barely had. What tells them apart is the layer's
rhythm (a drum cadence against a train's clatter), which a long-term spectrum does not see. The beds also moved
towards Ancient, which is expected: Ancient was the one bed already voiced for small speakers.

`amb_future_zap` (two takes): centroid 340 / 422 Hz to 1081 / 839 Hz, energy above 4 kHz 0.01% / 0% to 7.0% / 3.5%,
phone gap -5.0 / -4.3 to -0.2 / -0.7 LU, loudest 200 ms -33.4 / -33.3 to -33.5 / -34.2 LUFS. Likeness to
`amb_powder_cannon` 0.97 / 0.94 to 0.89 / 0.80 (phone 0.98 / 0.94 to 0.81-0.86).

The other one-shots on the three sheets are written back as decoded, so they pass a second Opus generation: loudest
200 ms within 0.3 LU, centroids within 20 Hz; `amb_powder_volley` loses a little air (energy above 4 kHz 0.77% to
0.64%).

Seams after A2 (Ogg; step and p99.9, HF at the wrap and p99.9): powder 0.00112 / 0.00932, -67.1 / -49.2 dB; machine
0.00185 / 0.00844, -74.5 / -50.8 dB; Future 0.00071 / 0.01138, -46.5 / -41.2 dB (an arc of the crackle layer passes
the wrap; the layer is circular, so it plays through it). All under their percentiles.

Peaks: the powder bed's distant cannon boom (already in main's bed, 12.5 LU over its average then, 12.8 now) peaks at
-6 dBFS; machine -15, Future -18 dBFS. No clipping.

Tests: `npx vitest run src/audio tests/integrity` 416 passed; typecheck and eslint clean. A Gunpowder sandbox battle
runs without errors at 844x390 and 1280x720; the sandbox does not unlock audio headless, so the sheet's live playback
is covered by the decode check and the tests, not by ear.

**For the owner (lyt efter på telefonen, uden høretelefoner):**

- *Middelalder, Shogun og Krudt:* baggrunden skal nu kunne høres tydeligt på telefonen. Lyt efter en lilletromme, der
  slår march langt væk et par gange hvert halve minut, og spredt knitren som fra fjerne musketter. Den fjerne
  kanontorden er der stadig.
- *Industri og Moderne:* lyt efter et tog langt væk, der kører forbi en gang hvert halve minut (hjulene klapper over
  skinnesamlingerne, og lokomotivet puster), og et par metalklange fra en fabrik. Klikket hvert 30. sekund skal
  være væk.
- *Fremtid og Kosmos:* lyt efter lys elektrisk knitren og korte gnistudladninger. De fjerne "zap"-lyde skal nu lyde
  som elektriske udladninger og ikke som en kanon.
- På computeren er baggrunden kun lidt kraftigere end før. Sig til, hvis noget lyder kunstigt eller for påtrængende,
  især trommen og toget, så skruer jeg ned for laget.

## A3 FIX 1 and the review's nits (feedback of 2026-12-26)

READY FOR REVIEW 01619d2e

**The cause, corrected.** The Future bed's trace at the wrap was not "the lossy codec" as I wrote above: libopus with
`-application audio` switched the dark Future bed into SILK/CELT hybrid mode on the second-generation encode, which
dulled its mids (the reviewer measured -0.7 to -2.4 dB from 400 Hz to 10 kHz) and coded the loop's two margins
differently. Counting packet modes, main's sheets had hybrid stretches as well (powder 1904 of 2324 packets), and so
did the A2 sheets (powder 702, machine 137, Future 88).

**The fix.**

- `install.encode` takes the libopus application (default `audio`, so every other sound is unchanged);
  `install_rec.py --opus-application lowdelay` keeps every packet CELT, and `remaster_eras.py --install` uses it for
  the era sheets. Packet modes now: powder 2324, machine 2315, Future 2319 packets, all CELT. Each Ogg is within
  0.11 dB of its master in every third octave from 100 Hz to 12 kHz and within 0.01 LU in loudness.
- A3 and A2 ship together, so I did not re-install the seam-only Future master: the three sheets are rebuilt by the
  committed script from main's sheets, the same A2 pass the review passed, now encoded CELT-only. The new masters
  correlate 0.997 to 0.999 with the reviewed ones at the same loudness (they are cut one sample earlier, see N3).
- `master_eras.py` (N1): the high-pass and the squeeze run round the loop's wrap (three copies, the middle kept),
  and a wrap that still clicks gets `remaster_eras.fix_seam`; checked on a synthetic take with a hard wrap step
  (0.047 down to 0.00006, under the loop's percentile). Its docstring says `remaster_eras.py` must follow it.
- `remaster_eras.py` (A2 nit 8, N4): `--src-root` is required and must name main's sheets (`SOURCE_SHEETS`), so it
  refuses a second pass over its own output (tested: both refusals fire); `--seam-only` skips the install of groups
  it did not change.
- `eras_measure.load_sheet` (N3) applies the sync shift by the app's rule (ignored under 2 ms or over 80 ms), so
  clips are cut where the browser plays them.
- The AAC (N7): `install_rec.py` encodes both formats from the same master WAV, so the AAC is not made from the Opus
  decode; what is second-generation is the bed inside the master, which comes from main's Opus sheet because the raw
  takes are not in the repository. The 48 kbps AAC adds about 1 dB in 1.6-2.5 kHz on the bright layers against the
  master (as in the reviewed A2 build); it only plays where Ogg Opus does not.
- N2: 30 s is 1406.25 AAC frames, so the two margin copies sit at different frame offsets; Opus's 20 ms frames divide
  30 s exactly. After the rebuild every AAC seam measures under its percentile anyway (table below).
- N5, the exact command that rebuilds the shipped files:
  `git archive f95ca19b src/audio public/audio | tar -x -C ../aud-src` then
  `.venv-blender/bin/python tools/audio/eleven/remaster_eras.py --src-root ../aud-src --out ../aud_a2b --install`.

**Measured after the rebuild** (`eras_measure.py`, the app's sync rule):

| bed | full LUFS | phone | phone350 | under 250 Hz | Ogg seam: step / p99.9, HF / p99.9 | AAC seam: step / p99.9, HF / p99.9 |
|---|---|---|---|---|---|---|
| powder | -37.0 | -38.2 | -39.3 | 35% | 0.00172 / 0.00953, -67.2 / -49.0 dB | 0.00421 / 0.00951, -62.7 / -48.0 dB |
| machine | -37.0 | -38.2 | -39.6 | 44% | 0.00065 / 0.00841, -69.5 / -50.7 dB | 0.00327 / 0.00848, -70.0 / -50.5 dB |
| Future | -37.0 | -38.5 | -39.7 | 28% | 0.00142 / 0.01141, -45.1 / -41.2 dB | 0.00339 / 0.01210, -44.5 / -40.9 dB |

`amb_future_zap` keeps a little more of its crack in CELT: centroid 1059 / 930 Hz, energy above 4 kHz 6.8% / 4.7%,
phone gap -0.4 / -0.4 LU, loudest 200 ms -33.4 / -33.3 LUFS (main -33.4 / -33.3). Sizes: Ogg powder 238 KB,
machine 237 KB, Future 238 KB (main 208 / 233 / 236 KB; CELT at the same bitrate spends more on dark passages
than hybrid did); AAC 294 / 292 / 295 KB. Decoded lengths unchanged; all eight era files decode in Chromium at the
manifest's lengths. `npx vitest run src/audio tests/integrity`: 416 passed.

Not changed (listening questions for the owner's page, A2 nits 1-6, 9 and 10): the powder and machine likeness, the
zap's boom tail, the train passing once a loop, the layers' hall, the clack's fixed pitch and the Future's brightness.
I would rather tune those after the owner has listened than guess now. The Danish note now says "et par
metalklange" (A2 nit 7).

## D9 review nits (feedback of 2026-12-26)

READY FOR REVIEW 5be8a8b8

- Nit 1: the comment above `hat_horned_helm` no longer mentions a neck guard.
- Nit 2: the crest's top comes down from y 6.6 to 9.4 (the bristle lines with it). On the Profile plate (104 px) and
  the Customize stage the bark ring still touches the crest's top next to the verdigris holder, as on main (corrected
  after review); on VS and Result the crest still
  stands upright, and at 32 px it is still a red tuft over the gold dome.
- Nit 3: `docs/decisions.md`, R4 follow-up section (appended): the Attic-not-Corinthian choice and the dropped neck
  guard; also the Crest Helm and the era-bed remaster decisions.
- Nit 4: the report says 32 px for the Home chip.

## Crest Helm: the Epic Bronze boss hat (added by the orchestrator)

READY FOR REVIEW 3994bcb2

**What changed.** `src/ui/components/avatar/wearables.ts`, `hat_crest_helm` only (id and the name "Crested Bronze
Helm" unchanged), plus a small `fanCrest` helper and four colour constants. It is now the general's Corinthian helmet:
one sheet of redder bronze covers the face but for the T of the eyes and a mouth slot (x 49-71, wide enough for the
widest mouth, the shout); long cheek pieces with an ink line, a long nose guard, tinned (silver) brow arches, a gold
palmette inlaid over the nose, a gold crest band, and an officer's transverse crest that fans across the head from
ear to ear in 13 tufts with strands between them. Hair and ears are hidden. The crest's tufts stay under y 9.4.

**Decisions.** A first version edged the eye holes and the mouth slot in tin: the eye rings read as spectacles and the
slot edges as a white goatee, so the tin stays on the brow arches only and the eye holes were tightened round the
eyes. The crest was a smooth arch at first and read as a halo; the tufted edge makes it horsehair.

**Checked.** A scratch page (five skin, hair and beard combinations; 230 px with the bronze ring, 150, 132, 104 with
the bark ring, 72, 44 and 32 px; four moods, six emotes; every Epic hat side by side at 72 and 44 px) and the real
screens with the mid fixture temporarily wearing it (Home chip, VS, Result, Profile, Customize look and general) at
844x390 and 1280x720. It reads as a crested Corinthian helmet at every size, clearly richer than the starter Hoplite
Helm and the other Epic hats, and brows, eyes and mouth stay readable in every mood and emote (the tears and the
salute hand draw over it). On the ringed Customize stage and Profile plate the ring cuts the top of the fan, as it
does for every tall hat. Before (top) and after (bottom), 150/72/44/32 px and next to the Hoplite Helm and the
Mammoth Hood: `docs/reports/polish-art/crest-helm-before-after.webp`.

Tests: the D9 set (9 files, 121 tests) passes; typecheck and eslint clean.

## Final checks (before the last push)

`npx vitest run` (at A2): 577 files passed, 1 skipped (11,418 tests passed, 3 skipped). `npm run build` OK. `npm run
typecheck` and `npm run lint` clean.

Again after the Crest Helm: 576 files passed and one test failed, `src/sim/test/paths.test.ts` ("plays
deterministically: two runs with ranks and Council III picks give the same hash"). The file passes on its own (33 of
33), it passed in the A2 run, and this branch changes nothing in `src/sim`, `content`, `core`, `ai` or `meta`, so I
read it as a timeout of a slow test while the machine was loaded (a dev server and the feedback poller were running).
`npm run build` OK.

## Not done, and questions

- **Nobody has heard the beds.** Every A2 and A3 number comes from measurement; I cannot listen. The owner's phone
  check (the Danish notes above) is the real test, as the review asked before R5.
- **A2 starts from the decoded sheets,** because the raw ElevenLabs takes of the era beds are not in the repository
  (`tools/audio/eleven/takes` holds only music). The three sheets are therefore a second Opus generation at 40 kbps.
  If the raw takes turn up, `master_eras.py` plus the same tilt, layers and level would give a cleaner first-generation
  result.
- **Powder and machine are still alike in long-term spectrum** (0.958); see A2. Question: is the rhythm of the layers
  enough, or should one of them be voiced further apart (for instance a brighter fife-like layer for powder)?
- **The review's other low one-shots** (`amb_ancient_drums` against `amb_machine_shell`, phone gaps of 6-15 LU) were
  not in this brief beyond the zap and are unchanged.
- **Question (D8):** is the Bronze ground's 8 MB GPU texture acceptable on Lite, or should Lite get a 1.3 px per lu
  copy?

## Commits

| item | commit | status |
|---|---|---|
| D9 | 653a21d2 | READY FOR REVIEW |
| D8 | 0c225106 | READY FOR REVIEW |
| A3 | 5116747a | READY FOR REVIEW |
| A2 | 0b9cebe9 | READY FOR REVIEW |
| D9 nits | 5be8a8b8 | READY FOR REVIEW |
| Crest Helm | 3994bcb2 | READY FOR REVIEW |
| A3 fix | 01619d2e | READY FOR REVIEW |
| D8 nits | f067a771 | READY FOR REVIEW |

## Crest Helm optional nits (after DONE POLISH-ART)

The orchestrator's last note offered these as optional. `fanCrest` now takes fixed lists of tuft widths and heights
(13 tufts, widths 0.82-1.2, heights 1.05-1.11 of the outer radius; no randomness), its strands bend slightly, and its
two ends taper to rounded tips beside the bowl instead of a flat cut at ear height. The fan's outer height drops from
34 to 31.4 so the ringed Profile plate and Customize stage hide less of it; VS still shows a proud crest. A darker
aged-bronze bead (`CORIN_DK`, `lo`) runs inside each cheek piece's edge, so the metal is no longer one flat sheet at 72
px and up and stays clean below 48 px. Nit 5 (the angry blush on a covered face) belongs to the emote layer and is
left. The decisions file gets a correcting line for the Hoplite ring wording and one for the CELT-only rule.
