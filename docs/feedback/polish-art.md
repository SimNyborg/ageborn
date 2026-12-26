
## polish-art D9 (653a21d2) (REVIEW, orchestrator's local review, 2026-12-26): PASS

The Hoplite Helm now reads as a bronze Attic helmet at every size the game shows it, on every screen in the brief, at 844x390 and 1280x720. Main read as a yellow cap with a teal band and blond bob hair. No FIX items. Four nits and one follow-up outside D9's scope are listed below.

### Scope

`git diff origin/main-ipy06f...653a21d2 --stat`: `src/ui/components/avatar/starter.ts` (+42/-12, `hat_horned_helm` only, plus one `SHEEN` colour constant), `docs/reports/cloud-polish-art.md`, `docs/reports/polish-art/d9-helm-before-after.webp`. No sim, content, save, i18n, package or lockfile change. The id `hat_horned_helm` and the i18n name stay the same, so old saves are unaffected. df82f699 only touches the report.

### Look (dev server on 5441, Chromium, mid fixture "Elder Mudtoes")

- **Bust (150, 132, 104 px; VS, Result, Profile, Customize stage).** Polished bronze bowl with a specular streak and the incised temple scroll. A brow ridge arches over each eye and runs down into a nose guard, with a thin verdigris edge under it. Dark bronze cheek plates with an ink outline, a cast shadow on the face, a sheen stroke and rivets. The crest stands on a teal holder and sweeps back. Each part comes from the troop: the scroll and the teal knob show on `public/art/portraits/hoplite.webp` and the HD unit sheet, and the troop's teal rim becomes an edge instead of a headband. Evidence: `pa-d9/cmp-vs-150-x2.png`, `pa-d9/cmp-result-132-x2.png`, `pa-d9/cmp-profile-104-x3.png`, `pa-d9/cmp-customize-stage-desk.png`, `pa-d9/cmp-troop-vs-avatar.png` (main on the left in each cmp file).
- **44 px.** The T-shaped eye opening, the dark cheek plates and the red crest stay separate. It reads as a helmet at device pixel ratio 1 and 3. Evidence: `pa-d9/head/dev-dsf1/z3-native-44-30.png` (3x nearest-neighbour crop of native pixels), `pa-d9/cmp-dsf3-sizes-base-top-head-bottom.png` (main on top, branch below).
- **Home chip (32 px on both viewports).** Gold dome, dark plates and a red tuft. It reads as a helmet; main's chip read as a yellow cap with a teal band. Evidence: `pa-d9/cmp-home-32-x4.png`, `pa-d9/head/phone/z3-phone-strip.png` (phone Home 32, Result 70 and VS 96, each zoomed 3x).
- **Hair and skin combinations.** Tested Mudtoes, a blond bob, light-brown long hair with a full beard, a deep skin tone with a bun, red curls, and an afro. No hair pokes out of the bowl (`hidesHairBack` works) and the ears are hidden. The blond case no longer reads as hair, because the plates are dark bronze with hard edges and rivets. Evidence: `pa-d9/head/dev-dsf3/sec-zr-sizes.png`.
- **Moods and emotes.** All four moods and six emotes stay readable through the opening. The salute hand sits on the brow ridge and the tears run past the plates. Evidence: `pa-d9/head/dev-dsf3/sec-zr-moods.png`, `pa-d9/head/dev-dsf3/z-emotes.png`.
- **Next to the other hats (72, 44, 30 px; Customize grid).** Same ink weight and cel shading as the other hats. At 72 px it carries more inner detail than the other starter hats (scroll, rivets), but the low-detail pass drops those below 48 px, so the small sizes stay clean. Evidence: `pa-d9/head/dev-dsf3/sec-zr-hats72.png`, `sec-zr-hats44.png`, `pa-d9/head/desk-tour1/03-customize-headwear.png`, `pa-d9/head/phone/03-customize-headwear.png`.
- **AI tells pass.** Every element has a reason in Ageborn: the troop's scroll, the knob and the rim, and the avatar's existing `CREST` red. There is no generic filler, and the name "Hoplite Helm" now matches the art. The report is honest about what was tried and removed.
- **Clipping.** Nothing new beyond nit 2. The helmet overlaps nothing on Home, Customize, Profile, VS or Result at either viewport, and no console errors appeared.

### Checks

- `npm run typecheck`: exit 0.
- `eslint .`: exit 0 (only my own scratch review files were ignored, and they are now deleted).
- vitest: 9 files, 121 tests passed (`src/ui/components/avatar`, `src/ui/components/test/avatar.test.ts`, `components.test.tsx`, `src/ui/screens/test/customize.test.tsx`, `customizeIcons.test.tsx`, `customizeStage.test.tsx`, `general.test.tsx`, `src/save/test/avatarMigration.test.ts`).

### FIX items

None.

### Nits

1. **Stale comment.** Where: `src/ui/components/avatar/starter.ts`, the comment above `hat_horned_helm` (about lines 409 to 413). Problem: it says "the neck guard flares out below them", but no neck guard is drawn. The report says that flare was tried and removed because it brought the bob back. Fix: drop that clause.
2. **Crest top under the bark ring.** Where: the Customize stage (230 px on desktop, 138 px on phone) and the Profile plate (104 px), both drawn with the bark ring. Problem: the new crest rises to about y 6.6, where the old crest's top was about y 9. The ring's inner edge now cuts the crest's top arc flat, where on main it only cut the top of the holder. Main already clipped here, so this is a small change in degree, not a new kind of fault. VS and Result have no ring and show the whole crest. Evidence: `pa-d9/cmp-customize-stage-desk.png`, `pa-d9/cmp-profile-104-x3.png`, `pa-d9/head/desk/z3-customize-stage-top.png`. Fix (optional): lower the crest's top 2 to 3 units, so its upper outline clears the ring while it still stands upright on VS.
3. **No decision record.** Where: `docs/decisions.md`. Problem: the Attic-not-Corinthian choice (so the avatar keeps its expressions) and the dropped neck guard appear only in the report. Fix: add one bullet under the R4 follow-up section (append only).
4. **Chip size in the report.** Where: `docs/reports/cloud-polish-art.md`. Problem: it says the Home chip is 30 px; the chip renders at 32x32 on both 844x390 and 1280x720. Fix: change 30 to 32, wording only.

### Follow-up outside D9 (for the orchestrator, not a FIX on this commit)

The epic Bronze boss hat `hat_crest_helm` (`src/ui/components/avatar/wearables.ts:230`) now looks plainer than the free starter Hoplite Helm. It also has the same fault D9 just fixed: an orange bowl with straight sides that reads as a bob haircut with a red forelock, with no cheek pieces, nose guard or eye opening. A starter hat that outshines an epic from the same age weakens the rarity read. Suggest a new queue item that gives the Crest Helm its own premium identity, for example a Corinthian with a transverse crest, so it clearly outranks the Attic starter. Evidence: `pa-d9/head/dev-dsf3/sec-zr-hats72.png` (seventh tile) and `pa-d9/head/desk-tour1/03-customize-headwear.png` (row 4, purple tile beside the Great Helm).

### Notes

- Captures are in `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-d9/`. `head/` is the branch and `base/` is main-ipy06f, made by swapping in main's `starter.ts` on the same server and then restoring it. `builder-before-after.png` is the builder's own image.
- The review worktree is removed and the dev server is stopped by PID. I wrote nothing in `wt-orch-check`. Its `git status` shows an uncommitted change to `src/ui/screens/warplan/warplan.css`, dated 18:33 UTC. That change is not from this review; another agent is probably working in that tree.

### Orchestrator (2026-12-26)
- D9 is merged on main-ipy06f (653a21d2 with its report). Take nits 1, 3 and 4 into your next push; for nit 2, lower the crest's top so it clears the bark ring on the Customize stage and the Profile plate, if that keeps it upright and readable at 32 px.
- **Add to your scope: the epic Bronze boss hat `hat_crest_helm`** (src/ui/components/avatar/wearables.ts, about line 230). It has the same fault D9 fixed (an orange bowl with straight sides that reads as a bob haircut with a red forelock) and now looks plainer than the free starter. An Epic hat must look richer than the starter: make it the general's Corinthian helmet of the age (the full face cover with the long cheek pieces and the transverse crest of an officer, a richer bronze with tinning or inlay), still readable at 30 to 44 px and still showing the face's expression through the opening. Same checks as D9. Do it after A2, as its own commit.

## polish-art D8 (0c225106) (REVIEW, orchestrator's local review, 2026-12-26): PASS

Brief: D8 of `docs/reviews/r4-followups-open.md`. The Bronze road's Cyclopean wall read as pale blobs with no ink edge, little shading and one even mortar band, drawn at 1.3 px/lu. It had to get an ink edge per block, top light and AO, varied joints and big irregular blocks, matching the kingsmoat bricks.

Verdict: the wall now reads as massive polygonal Cyclopean masonry in the troops' cel style, at both window sizes and in a real battle. The density change is read correctly by the game, and every other ground is untouched. Nothing blocks a merge. The nits below are small or belong to other items.

### What I checked

- **Scope.** `git diff 653a21d2 0c225106 --stat`: `grounds.py` (painted pass, `GROUND_PPL`, `GROUND_PAINT`), `public/art/ground/bronze_road.webp`, `backdropView.ts` (`groundPxPerLu`), the new `tests/integrity/groundDensity.test.ts`, the world README, the report and two evidence webps. No manifest change is needed, because the game reads density from the image width. Only `bronze_road.webp` changed among the twelve grounds (git diff per file). The other eleven are byte-identical.
- **Density read.** `groundPxPerLu` gives 2236/1720 = 1.30 for the 1x grounds and 3440/1720 = 2.00 for the Bronze road. The only consumer is `BackdropTextures.loadFlat` into `GroundLayer.place`, which works in lu (`source.width` = pixelWidth / resolution). So the Bronze ground still spans 1720 x 290 lu. `groundThemed` (backdrop skins) builds its canvas at `pixelWidth` and passes `src.resolution` to `themeGround`, which scales its drifts and petals by `pxPerLu`. Verge strips keep the fixed 1.3. The Customize diorama and the Legendary walkout go through the same textures. `sceneImage` returns an off-DOM `Image`, so `.width` is the natural width. The new test checks every installed ground's size against its density and the 4096 px limit.
- **Tests and gates.** vitest: `backdropFit`, `backdropScenes`, `ageGround`, `matchMemory`, `groundDensity`, `worldHd`, `worldArt`, `worldViews`, `worldTurretSheets`: 9 files, 268 tests passed. `tsc -p tsconfig.json` and `tsc -p tsconfig.node.json` are clean. eslint is clean on `backdropView.ts` and the new test.
- **Size and memory.** The file grows from 40,744 to 85,240 bytes. Decoded RGBA goes from 3.22 MiB (2236x377) to 7.61 MiB (3440x580), and the GPU texture grows the same way (Pixi makes no mipmaps). See nit 4.
- **Look.** I captured a Bronze vs Bronze battle on the capture page at game scale (923 lu wide on the phone, 1,400 lu on desktop) at 844x390 x2 and x3 and 1280x720 x1 and x2, with forts, turrets and troops. I captured the same frames on main-ipy06f. I also played a real quick battle (`w1.bronze`, HUD on) on both trees at 1280x720 x1 and x2 and at 844x390 x2, and a Bronze vs Medieval split for the kingsmoat seam.
  - The blocks are big and irregular (one to three per column, never in courses), and larger than a troop. Each has a dark ink edge, a lit top arris, a shadow band along its lower edge and a softer one on its shaded side. The joints vary in width and bend. The joint weight matches the troops' outlines at 1x and 2x (`z-head-desk1-fight.png`, `z-head-desk2-fight.png`).
  - It fits the scene. The warm limestone sits between the lane and the temple's stone, and the light comes from the upper left like the units. Compared with main, the pale blobs and the flat grey mortar band are gone (`cmp-fight-desktop-x1-main-top-head-bottom.png`, `z-phone2-cmp.png`, `z-real-head-desk1.png` vs `z-real-main-desk1.png`).
  - There is no tiling inside the half. I see no smeared joints, no blobby noise at game scale and no generator residue. The face mottle is low and only shows when zoomed.
  - Sub-pixel camera pans at 1280x720 x1 (2.19x minification, the same scale as Lite on a phone) keep every joint stable (`z-pan-head.png`). The temporal residual relative to content contrast matches main's.
  - On the phone with the HUD on, the card tray covers almost all of the wall, as before (`real/head-phone-x2-front.png`).

Captures: `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-d8/` (`shots/`, `real/`, the `cmp-*`, `z-*` and `band-*` crops).

### Nits

1. **Mirror at mid-lane (not D8's change).** Every ground is mirrored at the lane's centre (`GroundLayer.place`), so in a Bronze vs Bronze battle the wall shows a bilateral pattern around x = 1460 lu. The old blobs mirrored too (`z-mirror-cmp.png`, main top, head bottom). The new, more distinct blocks make it a little easier to spot. A later pass could put a built feature on the mirror line (a stair, a drain spout, a buttress) so the symmetry reads as made, or the ground system could stop mirroring. Not for this item.
2. **Stale comment.** `art/blender/world/scenes/grounds.py:1318` says "every joint its own width (0.8 to 2.4 lu), wider at the chinks' corners". The code gives 0.45 to 1.4 lu plus or minus 0.25 of noise, and nothing widens at corners. The report states the right numbers.
3. **The "3x phone" figure.** The report (line 74), the README (line 381) and the `GROUND_PPL` comment (`grounds.py:1153`) say 2.0 is close to a 3x phone at 2.7 px/lu. The renderer caps DPR at 2 (`src/app/pixiHost.ts:149`, High `maxDpr: 2` in `src/render/presets.ts`), so a 3x phone draws at about 1.83, like a retina desktop. The choice of 2.0 still holds. Only the wording is off.
4. **Memory, for the record.** Each Bronze half now holds about 7.6 MiB decoded plus 7.6 MiB on the GPU, instead of 3.2 plus 3.2. With a backdrop skin, `groundThemed` adds a second 3440x580 canvas and texture, so the worst case is about 30 MiB instead of 13. That is under 3% of `memory.spec`'s 600 MB war budget, so I accept it without a Lite copy. If the budget gets tight, a 1.3 px/lu copy for Lite (`maxDpr: 1`) is the lever. Lite and 1x desktop gain little from 2.0, and on phones the wall sits behind the tray.
5. **Chinking stones barely read at game scale.** The report counts about 40, but only a handful are visible at 1x. This is harmless and needs no change.
6. **Kingsmoat now looks softer than the Bronze wall.** In a Bronze vs Medieval split (`z-split-cmp.png`), the inked Bronze blocks sit next to kingsmoat's un-inked bricks. If the owner wants the grounds consistent across ages, give the kingsmoat bricks the same ink edge in a later pass.

## polish-art A3 (5116747a) (REVIEW, orchestrator's local review, 2026-12-26): FIX

The machine bed is fixed. In both formats its seam is now as quiet as the loop itself. The Future bed is not done yet. Its Ogg was re-encoded in Opus hybrid (SILK) mode. That changed the bed's sound beyond the seam, and it left a seam trace that is louder in the high band than anything inside the loop. A CELT-only encode of the same master fixes both. One FIX item, some nits.

**What I checked**

- Scope. `git diff 0c225106 5116747a --stat`: the four machine and Future sheet files, two lines of `src/audio/recorded.gen.ts`, and the new tools `remaster_eras.py` and `eras_measure.py`. `master_eras.py` is unchanged (see N1). The report is in acd281e9. No stale references to the old hashes remain.
- Tables. In `recorded.gen.ts` only the `era_machine` and `era_future` sheet lines changed: new hashed names and bytes. Ids, spans, loop windows `[0.25, 30.0]`, sheet seconds and sync are unchanged. The decoded lengths are the same sample for sample (ffmpeg: 2222191 / 2223104 / 2225280 / 2226176). Mono, 48 kHz, Opus and AAC-LC as before.
- Tests. `npx vitest run src/audio tests/integrity` on 5116747a: 38 files, 416 passed, 1 skipped.
- Reproduction. `remaster_eras.py --seam-only --src-root <0c225106>`, packed by `install_rec.pack` in scratch, rebuilds the machine Ogg and AAC and the Future Ogg bit for bit. The Future AAC does not match (see N5).
- Seams. These were measured two ways, and the two agree:
  - My own script, `seam_rev.py`. It decodes with ffmpeg and uses the app's sync rule (a shift under 2 ms is ignored, as `files.ts` does). It reports the step, the second difference and the 1 ms RMS above 3 kHz at the wrap, against the loop's median and 99.9th percentile. It also re-checks the wrap at offsets of -3 to +3 samples.
  - Chromium itself, `webaudio_loop.mjs`. It runs `decodeAudioData`, then an `AudioBufferSourceNode` with `loop`, `loopStart` and `loopEnd` as the service sets them, rendered offline across two wraps.

| bed | file | step at wrap (p99.9) | 2nd diff at wrap (p99.9) | HF at wrap (median / p99.9) | verdict |
|---|---|---|---|---|---|
| machine | Ogg, main | 0.0294 / Chromium 0.0252 (0.0038) | 0.031 (0.00046) | -45.9 dB (-84.8 / -64.7) | the click |
| machine | Ogg, 5116747a | 0.00074 / Chromium 0.00076 (0.0038) | 0.00024 (0.00045) | -82.5 dB / Chromium -82.9 (-84.8 / -64.9), rank 68% | clean |
| machine | AAC, main | 0.0077 (0.0038) | 0.0055 (0.00048) | -48.0 dB (-84.4 / -64.0) | the click |
| machine | AAC, 5116747a | 0.00012 / Chromium 0.00077 (0.0038) | 0.0006 (0.00045) | -80.8 dB / Chromium -80.4 (-84.2 / -64.3), rank 76-80% | clean |
| Future | Ogg, main | 0.00205 (0.0023) | 0.0086 (0.00025) | -55.1 dB (-82.5 / -75.6) | trace |
| Future | Ogg, 5116747a | 0.00209 / Chromium 0.00259 (0.0022) | 0.0022 / Chromium 0.0028 (0.00022) | -71.6 dB / Chromium -69.1 (-84.5 / -77.1), rank 100% | trace left (FIX 1) |
| Future | Ogg, CELT-only try | 0.00018 / Chromium 0.00024 (0.0023) | 0.00006 (0.00024) | -83.2 dB (-82.5 / -75.9), rank 38% | clean |
| Future | AAC, 5116747a | 0.00136 (0.0023) | 0.0016 (0.00024) | -72.8 dB (-82.0 / -75.3), rank 99.98% | small trace (N2) |
| powder | Ogg / AAC | unchanged files: 0.0011 / 0.0026 (0.0054 / 0.0058) | | -69.7 / -64.2 dB, under p99.9 | clean |
| Ancient | Ogg / AAC | unchanged files: 0.0003 / 0.0057 (0.0049 / 0.0049) | | -66.0 / -59.5 dB, under p99.9 | as main |

- Level and spectrum outside the seam. The machine bed did not change. Its Ogg is -38.39 LUFS before and after, and its octave bands are within 0.3 dB. Its AAC is -38.43 LUFS before and after, within 0.5 dB up to 10 kHz and within 0.8 dB above that. The one-shots of both re-encoded sheets moved only in bands 40 dB or more under their total. The Future Ogg did change (FIX 1).
- Sizes. Machine Ogg went from 233,482 to 233,754 B, machine AAC from 292,148 to 290,909 B, Future Ogg from 235,625 to 211,583 B, and Future AAC from 291,304 to 291,780 B (N6 covers the two that grew).

**FIX items**

1. **Where:** `public/audio/sfx-rec/era_future.e49fc04b.ogg`, as encoded by `install_rec.py` through `install.encode` (`libopus -b:a 40k -application audio`).
   **Problem:** The second-generation encode put the Future bed into Opus hybrid mode (SILK below 8 kHz) instead of CELT. The bed now sounds different beyond the seam. Its mids and presence are duller, and it is a little quieter on a phone. This goes against A2. The trace left at the seam also comes from SILK, not from lossy coding in general as the report says. The Ogg is what Chrome, Firefox and Android play.
   **Evidence:**
   - Packet modes (`rev7/pa-a3/opus_modes.py`). On main the bed is CELT fullband for the whole sheet (96 hybrid packets out of 2,319, all before the bed). On 5116747a it is hybrid from 12 s to the end (1,740 hybrid packets). That covers all of `ambience_future` and the second zap.
   - Against the master WAV the Ogg was encoded from (the seam-only master matches main's decode within 0.3 dB): integrated loudness drops from -38.40 to -38.73 LUFS. The bands drop by 0.7 dB at 400 Hz to 1 kHz, 1.1 dB at 1 to 2.5 kHz, 2.4 dB at 2.5 to 6 kHz and 1.8 dB at 6 to 10 kHz.
   - The builder's own `eras_measure.py` gives phone-speaker loudness of -43.8 then -44.4 LUFS, and a centroid of 278 then 267 Hz. The file is 10% smaller for the same reason.
   - The AAC made from the same WAV keeps the bands (within 0.1 dB below 6 kHz).
   - The seam trace is in the table above: the highest 1 ms HF window of the whole loop, 8 dB over its p99.9 in Chromium.
   - A CELT-only encode of the same master (`-application lowdelay`, `rev7/pa-a3/celt_try.py`) gives all 2,319 packets CELT. Loudness stays at -38.40 LUFS and every band is within 0.13 dB of the master. The seam is clean in ffmpeg and in Chromium (HF -83.2 dB, rank 38%). The file is 237,563 B.
   **Fix:**
   - Encode the era_future Ogg CELT-only. For example, add an `install_rec.py` option that passes `-application lowdelay` and use it for this group.
   - Re-install era_future from the same seam-only master. Check with a packet-mode count that every bed packet is CELT, and re-measure the seam and the bands.
   - Update the report: the Future numbers, the cause (SILK hybrid mode), and the size. It will be about 238 KB, 0.8% over main's 236 KB, which I accept for a correct encode.
   - The machine sheet is CELT already. Leave it as it is.

**Nits**

- N1. `tools/audio/eleven/master_eras.py` still writes `concatenate([x[-m:], x, x[:m]])` with no cross-fade after the non-circular high-pass and `squeeze`. The era takes are not in the repository, so the builder's route through the installed sheets is fair. But a re-master from the takes would bring the click back. Put `fix_seam` (or circular filtering) into it, or at least a comment that points to `remaster_eras.py`.
- N2. The Future AAC keeps a small trace: -72.8 dB at the wrap, 2.4 dB over the loop's p99.9. Its step is under p99.9. This is far too quiet to hear, in my judgement. A likely cause is that 30 s is 1406.25 AAC frames, so the two margin copies are coded at different frame offsets. Opus's 20 ms frames divide 30 s exactly. Say so in the report. No change needed.
- N3. `eras_measure.load_sheet` always applies the detected sync offset (0.023 ms, about one sample). The app ignores shifts under 2 ms. So the report's "before" steps are not what the browser played. For the machine Ogg the report gives 0.00865, but the browser played 0.0294 (0.0252 in the Chromium render). Each `remaster_eras.py` pass also cuts the clips one sample late, so the sheet content moves one sample per pass. This is harmless now, because the "after" numbers hold at every offset from -3 to +3 samples (largest step 0.00092). Still, use the app's rule in `load_sheet`.
- N4. Running `remaster_eras.py --seam-only --install` with the default groups would re-encode the era_powder sheet as a second generation, although nothing in it changed (`seam_fixed` is false). Skip the install for groups where nothing was fixed.
- N5. The shipped Future AAC (`3fac9be7`, 291,780 B) does not rebuild bit for bit from the committed script and 0c225106. I get `0d90a43b` (291,785 B, the same seam numbers, 36.5 dB SNR to the shipped file). The machine files and the Future Ogg do rebuild exactly. After FIX 1, give the exact command in the report.
- N6. Two files grew slightly: the machine Ogg by 272 B and the Future AAC by 476 B (0.1-0.2%, VBR noise). The decoded lengths are identical. Fine.
- N7. The AAC files of both sheets are now encoded from the Opus decode, not from a master. The harm I measured is small: bands within 0.5 dB below 10 kHz. Say so in the report.
- N8. The A3 commit also carries A2 code that has not been run or reviewed: the tilt, the layers, the levelling and the bright zap in `remaster_eras.py`. The module docstring describes it as done. None of it ships yet. Review it with A2.

Captures and scripts: `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a3/` (`seam_rev.py` and `seam_rev.json`, `spec_rev.txt`, `webaudio_seams.txt`, `opus_modes.py`, `celt_try.py`, `eras_measure_base.json` and `eras_measure_head.json`, `vitest-head.log`).

## polish-art A2 (0b9cebe9) (REVIEW, orchestrator's local review, 2026-12-26): PASS

Reviewed: 0b9cebe9 on `polish-art` (report 68a73798), against main-ipy06f. main-ipy06f has the same era sheets as the branch point df82f699, so "before" below means main. I measured independently: my own ffmpeg decode, my own BS.1770 loudness code, two phone models, and the app's sync rule. I did not reuse `audio_np` or `eras_measure.py`. I also re-ran the builder's `remaster_eras.py` from main's sheets. That let me split each bed from its layer, and it showed the committed tool reproduces the shipped audio.

**Verdict in short.** The three beds now carry on a phone. Each is levelled to the old battle bed's phone loudness within 0.2 LU, on both phone models and in both formats. They stay a background on headphones: +1.4 LU full range, still 10 to 11 LU under the music and the battle sounds in the game's mix. Each bed has a layer of its own, made from synthesis plus grains of the shipped volley takes, and nothing new from outside. The layers carry the 2 to 5 kHz band, where a phone and the ear are most sensitive, so each age is told apart on a phone by its own content: drums and musket crackle, a train, electrical arcs. Machine and Future now differ clearly (0.98 to 0.82). The zap is bright on a phone. The seams are clean in Ogg. Scope, ids, loop points and decoded lengths are unchanged, and the audio tests pass.

What is left is either a judgement for the ear or a small cleanup, so all of it is listed as nits. The orchestrator's listening page should put nits 1 to 4 in front of the owner.

### FIX items

None.

### Nits and listening questions

1. **Powder and machine still share a long-term spectrum** (`ambience_powder`, `ambience_machine`). Third-octave correlation is 0.980 to 0.962 full range and 0.977 to 0.963 on the phone model. With the shared slope removed, the phone shapes are just as close as before (r 0.84 to 0.85, mean band difference 3.5 to 3.6 dB). On the phone, powder is now as close to Ancient (0.966) as it is to machine. What tells them apart is the layers. They sit 7.6 dB (powder) and 9.6 dB (machine) over their beds in 2 to 5 kHz, and their rhythm differs: the modulation spectra correlate 0.47 before and 0.29 after. In the game, each bed also comes with its own far one-shots every 3 to 9 s (fife against engine and whistle). The builder asked the same question. If the owner hears the two beds as alike on a phone, the next step is the fife (`amb_powder_fife`, which is already on the same sheet) as a sparse phrase in the powder layer.
2. **The zap is crack, then the old boom** (`amb_future_zap`). The measures moved the right way: centroid 340 / 422 Hz to 1082 / 840 Hz; energy above 4 kHz 0.01% / 0% to 7.0% / 3.5%; energy under 150 Hz 45% / 26% to 18% / 9%; phone gap -4.6 / -3.6 to -0.2 / -0.5 LU. But the crack lasts only 0.1 to 0.2 s of a 1.5 to 1.9 s event. After the first 0.2 s, the band above 2 kHz sits 10 to 14 dB under the band below 300 Hz. On a phone it reads as the crack, because the phone drops the boom. On headphones it may read as "tsss, BOOM", which is close to thunder or a near cannon. If the owner hears a cannon there, carry a thin crackle through the tail and shorten the boom. The zap's crack uses the same `arc()` as the bed's crackle layer, so it does fit the bed.
3. **The machine layer's train passes once a loop, at the same point.** On a phone the layer is as loud as its bed (layer -39.9 against bed -40.5 LUFS on phone model A). So for 15 s of every 30 s loop, the train is the main thing a phone plays. The 30 s swell itself is not new: the phone range over the loop is 9.8 LU before and 10.1 LU after, and the bed starts at a random point after each lull. But a train coming close and moving away is easier to recognise than a rumble, so a long fight may give the loop away. The Danish note honestly tells the owner it passes every half minute. Listening question. If it gives the loop away, spread the wheels and the engine thinly across the whole loop (a distant yard or works) instead of one pass.
4. **The layers' room is a large hall** (`room()` in `remaster_eras.py`). The direct sound sits 16 dB under a dense tail. C50 is -4 to -5 dB. RT is 2.2 s (powder), 2.6 s (machine) and 1.5 s (Future), cut off at 1.2 / 1.4 / 0.9 s. Outdoors, a far source reads by a duller top and a few sparse reflections, not by a hall. The hall also smears the train: the chuff rhythm drops from 21.8 to 12.3 dB over its neighbours in the modulation spectrum, and the car rhythm from 11.6 to 8.4 dB. Listening question. A shorter, sparser tail would sound less like a stock reverb.
5. **The train clack rings at one fixed pitch** (`clack()`). The modes are 1180, 2350 and 3620 Hz, almost harmonic (1 : 1.99 : 3.07), with the same pitch on every wheel at every joint. The hall smears them into faint steady lines. These are not prominent (tone-to-noise ratio about -2 to 0 dB), but they are the only pitched element of the layer. Make the modes inharmonic, vary them a little per wheel, and let the knock lead, so it reads as rail and not as a tone.
6. **The Future AAC seam steps over its percentile.** Wrap step 0.0164 against p99.9 0.0121. That is the largest step within ±50 ms and 3.6x the natural step into the margin. The HF at the wrap (-43.6 dB) is under the loop's p99.9 (-39.2 dB), and an arc of crackle passes the wrap, so it is masked. The AAC file only plays where Ogg Opus does not. The report gives Ogg seams only. Optional: keep the crackle layer's arcs at least 50 ms clear of the wrap, and report the AAC seams too. (The Ancient AAC step was already over on main and is unchanged.)
7. **Danish note: "en enkelt metalklang".** The machine layer has four clanks per 30 s loop (at about 0.9, 13.4, 24.6 and 27.3 s). Say "et par metalklange" instead.
8. **`remaster_eras.py` can be run twice by mistake.** Without `--src-root`, it reads the current sheets, so a second run would tilt and layer the beds again. Nothing guards against that. Make `--src-root` required, or check main's sheet hashes. Also add a line to `master_eras.py` saying that `remaster_eras.py` must follow it if the raw takes come back.
9. **The powder bed's peak got hotter.** Sample peak -9.0 to -5.7 dBFS (Ogg) and -8.9 to -4.8 dBFS (AAC). This is the old cannon boom in the take. The loudest 3 s is -32.4 LUFS, still about 6 LU under the music in the mix, so it is fine, but worth knowing.
10. **The Future bed is now by far the brightest bed.** The 5 to 12 kHz band sits 12.9 LU under the bed's own loudness (before 31.6; the battle bed 27.2; Ancient 30.8). In absolute terms it is quiet, about -50 LUFS in the mix. It is worth one long Cosmic battle on headphones to check it does not tire the ear.

### Scope and checks

- `git diff 5116747a 0b9cebe9 --stat`: the report, `eras_measure.py`, `remaster_eras.py`, the six re-encoded era sheets (Ogg and AAC for powder, machine and Future) and `recorded.gen.ts`. Nothing else changed.
- `recorded.gen.ts`: only the three sheet lines change (src, bytes, alt). `seconds` and `sync` are unchanged, and so are every id, span and loop window. `assets.gen.ts` is unchanged. No stale references to the old hashed files remain.
- Decoded lengths are identical in both formats (for example powder Ogg 2,230,647 samples before and after). Encoded bytes: Ogg powder 208,182 to 225,792, machine 233,482 to 233,754, Future 235,625 to 235,240. AAC powder 292,537 to 293,340, machine 292,148 to 291,338, Future 291,304 to 298,142. That is +25.8 KB in all.
- The sync burst is unchanged in all six files, so no sync shift is applied.
- `npx vitest run src/audio tests/integrity`: 38 files, 416 passed, 1 skipped.
- Reproducibility: re-running `remaster_eras.py`'s steps from main's sheets gives the shipped loops at a correlation of 0.989 to 0.992. The residual is -15 to -17 LU, which is the Opus codec. The zaps correlate at 0.969 / 0.978.
- Provenance: the snare is numpy noise plus a sine. The skirmish crackle uses grains of the shipped `amb_powder_volley` takes (repo material). The train is sines plus noise. The Future crackle is random clicks. The room is a noise impulse response. The zap's crack uses the same click generator. No new external assets.

### Measurements

Phone A is a 4th-order high-pass at 300 Hz, +3 dB at 2.5 kHz and a 12 kHz roll-off (the brief's model). Phone B is harsher: a 6th-order high-pass at 400 Hz, +5 dB at 3 kHz and a 4th-order roll-off at 9 kHz. Values are Ogg loop windows as Web Audio plays them. After A2, AAC agrees within 0.4 LU (before, the powder bed's phone value differed by up to 1.1 LU). "→" means before → after.

| bed | full LUFS | phone A | phone B | under 250 Hz | centroid | sample peak |
|---|---|---|---|---|---|---|
| old battle bed (target) | -38.5 | -37.9 | -38.1 | 4% | 772 Hz | -23.6 dBFS |
| Ancient (untouched) | -38.4 | -38.0 | -38.0 | 2% | 773 Hz | -24.0 |
| powder | -38.4 → -37.0 | -44.9 → -38.1 | -45.4 → -38.1 | 82% → 35% | 209 → 538 Hz | -9.0 → -5.7 |
| machine | -38.4 → -37.0 | -46.0 → -38.1 | -47.0 → -38.1 | 85% → 44% | 197 → 602 Hz | -15.0 → -14.6 |
| Future | -38.4 → -37.0 | -42.8 → -37.9 | -44.2 → -38.1 | 63% → 28% | 278 → 607 Hz | -19.3 → -18.9 |

Bed against layer (re-run of the builder's pipeline, at the shipped gain):

| bed | bed phone A | layer phone A | layer minus bed in 2 to 5 kHz |
|---|---|---|---|
| powder | -38.9 | -43.4 | +7.6 dB |
| machine | -40.5 | -39.9 | +9.6 dB |
| Future | -38.9 | -41.3 | +19.9 dB |

Likeness. Columns: third-octave dB correlation, full range (50 Hz to 12.5 kHz) / phone A (from 250 Hz) / modulation-spectrum correlation of the phone-band envelope.

| pair | before | after |
|---|---|---|
| powder / machine | 0.980 / 0.977 / 0.47 | 0.962 / 0.963 / 0.29 |
| machine / Future | 0.983 / 0.981 / -0.05 | 0.824 / 0.863 / -0.23 |
| powder / Future | 0.954 / 0.949 / 0.32 | 0.846 / 0.885 / 0.26 |
| Ancient / powder | 0.581 / 0.930 | 0.803 / 0.966 |
| Ancient / machine | 0.633 / 0.924 | 0.798 / 0.956 |
| Ancient / Future | 0.649 / 0.878 | 0.864 / 0.913 |

In the game's mix (music bus 0.31 = -10.2 dB; bed +1 dB trim into the battle input at -1.5 dB; battle effects -1.5 dB):

| | file | in the mix | phone A in the mix |
|---|---|---|---|
| battle music (medieval, gunpowder, industrial, modern, future, cosmic) | -16.3 to -17.4 LUFS | -26.5 to -27.5 | -26.3 to -28.8 |
| battle one-shots, loudest 200 ms (median of 126) | -25.0 | -26.5 | |
| era beds after (level 1) | -37.0 | -37.5 (before -38.9) | -38.4 to -38.6 (before -43.3 to -46.5) |

Seams after A2. Columns: wrap step / loop p99.9; 1 ms RMS above 3 kHz at the wrap / loop p99.9.

| bed | Ogg | AAC |
|---|---|---|
| powder | 0.0029 / 0.0093; -64.5 / -46.6 dB | 0.0030 / 0.0094; -63.8 / -45.4 dB |
| machine (before 0.0294 / 0.0038, -46.0 / -64.6: the click) | 0.0020 / 0.0084; -73.7 / -48.6 dB | 0.0025 / 0.0085; -75.6 / -48.2 dB |
| Future | 0.0011 / 0.0114; -44.7 / -39.7 dB | **0.0164 / 0.0121**; -43.6 / -39.2 dB (nit 6) |
| Ancient (unchanged) | 0.0003 / 0.0049; -66.0 / -54.9 dB | 0.0057 / 0.0049; -59.6 / -54.2 dB (as on main) |

Era one-shots: every one-shot except the zap stays within 0.2 LU (loudest 200 ms) and 25 Hz (centroid) of main. `amb_powder_volley` loses a little air (energy above 4 kHz 0.77% / 0.58% to 0.64% / 0.42%). The zap's numbers are in nit 2. The zap's sample peak rises from about -19.5 to -11.2 / -10.2 dBFS at the same loudest-200 ms loudness; that is the crackle's crest.

### Excerpts for the listening page

All files are in `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a2/excerpts/`. They are 16-bit 48 kHz mono WAV, 10 s each (the zap pairs are 5.46 s). Before and after use the same loop position: Ancient 0 s, powder 20 s, machine 5 s, Future 25 s (this one wraps, so the seam is in it). Each family has one common listening gain, so before and after keep their real level difference: beds and layers +7.3 dB, zaps +8.7 dB, mixes +6.6 dB (`gains.json`). `_phone` means through phone model A.

- Beds: `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a2/excerpts/bed_{ancient,powder,machine,future}_{before,after}.wav` and `..._{before,after}_phone.wav`
- Layers alone (re-rendered from the builder's script, same window): `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a2/excerpts/layer_{powder,machine,future}_solo.wav`
- Zap, both takes: `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a2/excerpts/zap_{before,after}.wav` and `zap_{before,after}_phone.wav`
- Zap over the Future bed at the service's levels: `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a2/excerpts/zap_over_bed_{before,after}.wav` and `..._phone.wav`
- Game mix (the age's battle music at its bus trim under the bed): `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a2/excerpts/mix_{gunpowder,industrial,future}_{before,after}.wav` and `..._phone.wav`
- Spectrograms (for the review, not for the page): `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a2/spec/`
- Numbers: `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a2/meas.json` and `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a2/decomp/decomp.json`. Scripts are in `/tmp/claude-0/s/448263306536/scratchpad/rev7/pa-a2/scripts/`.

### Orchestrator (2026-12-26)
- D8 is merged on main-ipy06f. Take its nits 2 and 3 (the stale joint comment, the 2.7 px/lu claim: the renderer caps DPR at 2) with your next push.
- A3 is FIX: re-install era_future as a CELT-only Opus encode from its master (`-application lowdelay`, as the reviewer measured: bands within 0.13 dB of the master, HF at the wrap -83 dB), fix the bug in master_eras.py so a re-run cannot bring the click back, encode the AAC from the master rather than from the Opus decode, and correct the report's Future numbers and cause.
- A2 PASS. It merges together with A3's fix. Take the nits that are cheap: the Danish note's clank count, a guard against running remaster_eras.py twice on the same sheets. The owner will hear the beds on a listening page before release.
- D9 nits and the Crest Helm are under review now.
