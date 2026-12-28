# R4 review follow-ups (orchestrator, 2026-12-26): all shipped in R5

These are the minor findings of the R4 delta review (028d4abd -> 12182245) and the R4 audio pass that did not block R4.

**Status (2026-12-28, SHIP-READY): all seven shipped in R5** (live on `main` since 2026-12-27; `docs/PROGRESS.md` 2026-12-27). Each was checked in the code on `main-ipy06f` daea4ebe; the line under each heading says where. Nothing in this file is open any more, except the owner's own listen on a phone that A2 asks for, which `docs/PROGRESS.md` lists as an open page for the owner. Evidence paths under /tmp/... are on the orchestrator's machine and not in the repo; reproduce from the description.

## D8 (minor) public/art/ground/bronze_road.webp (new in this delta; art/blender/world/scenes/grounds.py)

**Status:** shipped in R5. `art/blender/world/scenes/grounds.py`: `decor_bronze_road` lays only the void and `paint_cyclopean_wall` paints the wall over the render at the ground's own density (comments marked "D8 of the R4 review"); `public/art/ground/bronze_road.webp` re-rendered.

**Problem.** The new Bronze Age ground's Cyclopean retaining wall is the largest flat area in every Bronze battle, and it reads soft and placeholder-like next to the crisp cel-shaded scene and units. The blocks are pale beige blobs with no ink edge, almost no shading, slightly stair-stepped outlines and a uniform mortar band. The texture is drawn at 1.3 px/lu and upscaled on desk. The moat bank's bricks (kingsmoat) next to it have highlights and depth. This falls short of the owner's 'nothing flat or placeholder-like' bar but does not block a release.

**Evidence.** /tmp/claude-0/s/448263306536/scratchpad/r4d-look/shots/battles/desk/head/31-bronze-rt06.png (1280x720 Bronze battle; the wall fills y 485..555). /tmp/claude-0/s/448263306536/scratchpad/r4d-look/z-wall.png (2x zoom). /tmp/claude-0/s/448263306536/scratchpad/r4d-look/z-groundsrc.png (source texture, bronze_road left, kingsmoat right).

**Fix.** Re-render bronze_road with an ink edge per block, top-light and ambient-occlusion shading, and joints that vary, matching kingsmoat's treatment; or lower the wall's height in the frame. Check it at 1280x720 next to the Bronze scene before merging.

## D9 (minor) Avatar headwear 'Hoplite Helm' (renamed from Horned Helm in fix55-ui; the avatar wearable art and src/i18n/avatar.en.json:197)

**Status:** shipped in R5. `src/ui/components/avatar/starter.ts` (around line 409, "D9 of the R4 review"): an Attic helmet drawn as a helmet, and `wearables.ts` keeps the closed helm apart from it.

**Problem.** The renamed Hoplite Helm reads as blond bob hair with a teal headband and a red feather, not as a helmet. The cheek guards are the same ochre as the bowl and frame the face like hair, and there is no nose guard or eye opening. The mid fixture wears it, so it shows on Home (30 px), VS, Result, Profile and the Customize stage. A name the art doesn't support is the kind of mismatch the 'no AI tells' rule targets.

**Evidence.** /tmp/claude-0/s/448263306536/scratchpad/r4d-look/crop-cust.png (bottom pair: HEAD Hoplite Helm against BASE Horned Helm on the Customize stage). /tmp/claude-0/s/448263306536/scratchpad/r4d-look/z-gen2.png (desk stage). /tmp/claude-0/s/448263306536/scratchpad/r4d-look/shots/tour/desk/head/11-result-later.png (Result avatar).

**Fix.** Give the helm bronze-dark cheek pieces separated from the face by an ink line, a nose guard and a brow ridge, and keep the crest upright as on the Hoplite unit, so it reads as a helmet at 44 px. Or rename the item to what the art shows.

## D12 (minor) src/audio/service.ts (ERA_OF_CUE and SHEETS_FOR_CUE around lines 140-226; SFX_SHEET_IDLE_MS = 60_000 at line 110); public/audio/sfx-rec/era_*.ogg and .m4a. The era beds came in with commit 94a5c86d (P7 steps 3a/3b and the announcer). That commit is inside 028d4abd..12182245 and is live on every battle cue, but the brief only lists 'P7 report', and only as switched off.

**Status:** shipped in R5. `src/audio/service.ts`: an era sheet decodes its bed at half the context's rate (around line 360) and goes the moment its faded bed stops, not after `SFX_SHEET_IDLE_MS` (around lines 587 and 849; comments marked POLISH-PERF D12).

**Problem.** The era ambience beds add decoded audio on top of what the battle already holds. Each era sheet decodes to 8.2 MB (46.4 s, mono) and stays loaded for its whole era plus 60 s of idle time, so two are held around every era change. Decoded audio sits outside the dev hook's image total, so the memory.spec budget never sees it.

**Evidence.** Standard War vs Kettle at Legendary, DPR 2 1280x720, to tick about 10,000 (Industrial); 4 quiet-lock runs plus 4 under load. Decoded audio (dev hook audio.bytes) at the end is 166 MB head vs 148 MB base (+18, +12%) in every run. Peak is 174 / 183 MB vs 157 (+17 to +26). Per window, head sits +9 MB above base in Stone (era_ancient) and +17 MB after the first era change (era_ancient and era_powder both held from tick about 5,000 to 7,600). Each era reached also downloads +208-236 kB of Ogg (+291 kB m4a on Safari), about 0.9 MB for all four. Renderer+GPU RSS at the end is +35 to +62 MB in the quiet pairs, which includes the bake growth in the next finding.

**Fix.** Let go of the old era's sheet as soon as its bed has faded out: drop it from the idle-release keep set right away instead of waiting the 60 s SFX_SHEET_IDLE_MS. Trim the era sheets to the loop window plus the three one-shots, or encode the low-passed beds at 22.05 kHz, which halves the decoded size. Add decoded audio to the memory.spec budget so a gate sees it.

## D13 (minor) src/visuals/backdrops/sky.ts: the new per-family cloud parts bd.cloud.tower.*, bank.* and lens.*, with CLOUD_SET and cloudPart, baked by the procedural backdrop.

**Status:** shipped in R5. An age family's clouds bake on a strip of their own that goes once no drifting cloud shows the family (`src/visuals/adapters/procedural/backdropView.ts`; tests `src/visuals/test/cloudStrips.test.ts` and `tests/e2e/cloudStrips.spec.ts`, POLISH-PERF D13).

**Problem.** Each age family now has its own cloud set. Each set is baked to textures the first time its age is drawn and is never released, so baked memory climbs as the battle moves through the ages.

**Evidence.** Dev hook kind 'bake' stays at 38 MB for the whole battle in all 6 base runs. In all 6 head runs it goes 38 -> 40 MB at the first Medieval half (tick about 3,850) -> 48 MB at Industrial (tick about 10,000). Image memory at the end of the battle is 368-369 MB vs 354-359 (+9 to +14). The run never reached the Future/Cosmic 'lens' set, so a Full War will add more.

**Fix.** Bake the cloud parts at the size they are drawn on screen (bank.c is about 260 lu wide), or release a family's set once neither half shows its ages.

## D14 (minor) Founder phase 2 code: src/meta/founder.ts, src/ui/components/avatar/founderArt.ts, src/ui/screens/founder/*.tsx, src/ui/screens/model/founder.ts, src/save/founder.ts, src/content/founder.ts, src/app/founder.ts. Drop 3 beats in src/render/showcase/signature.ts.

**Status:** shipped in R5. `src/app/lazyPacks.ts` loads the founder screens behind `content.founder.phase` and drop 3's beats (`src/render/showcase/signatureDrop3.ts`, split from `signature.ts`) with their drop (comments marked "R4 follow-up D14").

**Problem.** Code for two switched-off features ships in the eager boot bundle. Founder contact is off and drop 3 is off, yet their code is downloaded, parsed and compiled on every boot.

**Evidence.** Source-map attribution of the eager chunks: the 10 founder modules are all new and come to 16.4 kB minified (meta/founder 3.9, founderArt 2.7, FounderWall 2.0, FounderSkinPick 1.7, FounderWelcome 1.6, model/founder 1.3, FounderCard 1.3, save/founder 1.2, content/founder 0.5, app/founder 0.2). signature.ts grew +9.0 kB with the drop 3 beats (Fuse, Dive, Hardlight, Heal, Primed). Together that is about 25 kB of the +105.9 kB raw / +34.3 kB gzip eager JS growth. No founder or drop file is fetched in any run, and Home timing is unchanged (median 5.42 vs 5.44 s; renderer CPU to Home 1,370 vs 1,460 ms), so the cost is small.

**Fix.** Load the founder screens and model with a dynamic import behind the founder contact switch, and load the drop 3 beats with their drop, so the switches also keep these bytes out of the boot.

## A2 (minor) public/audio/sfx-rec/era_powder, era_machine and era_future (tools/audio/eleven/eras.json, master_eras.py)

**Status:** shipped in R5 (the code side). `tools/audio/eleven/remaster_eras.py` remastered the machine and Future sheets for phones ("A2 of the R4 review": phone tilt, mid-band layers, a bright zap). The owner's listen on a phone is still an open page in `docs/PROGRESS.md`.

**Problem.** Three beds and most low one-shots are mostly sub-250 Hz energy, so on a phone speaker they nearly vanish and sound alike. On the phone-speaker model the Medieval-to-Future beds play 6-8 LU quieter than the bed they replace. Their long-term spectra are almost identical to each other, and the low one-shots across eras are near duplicates. The future 'zap' reads as a low boom, not a zap. The owner has not heard the beds.

**Evidence.** /tmp/claude-0/s/448263306536/scratchpad/aud-r4rev/levels.json and phone.py output. Energy under 250 Hz: powder 82%, machine 85%, future 63% (centroids 209, 197 and 278 Hz). Phone gap -5.9, -8.9 and -8.0 LU against -1.0 for the old bed and -0.6 for ancient. Phone-weighted -46.5, -47.9 and -45.0 against -39.8 LUFS for the old bed. Bed likeness: powder/machine 0.98, machine/future 0.98, ancient against the rest 0.60-0.67. One-shots: ancient_drums/machine_shell 0.98, powder_cannon/future_zap 0.98, with phone gaps of 6-15 LU. future_zap: centroid 340-420 Hz, 0% of its energy above 4 kHz.

**Fix.** Have the owner listen on a phone before R5. Level the beds by phone-weighted loudness, or add a mid-band layer (the fife, crowd or engine detail) to each. Give amb_future_zap a bright take (drop the 6 kHz low-pass or pick a crackling take) so the Future's far events stop sounding like the powder cannon.

## A3 (minor) tools/audio/eleven/master_eras.py (clip = concatenate([x[-m:], x, x[:m]]): no cross-fade at the take's wrap, after a non-circular high-pass and compressor), which affects ambience_machine

**Status:** shipped in R5. `tools/audio/eleven/master_eras.py` (around line 65, "A3 of the R4 review") runs every step round the loop's wrap and cross-fades a wrap that still clicks over 40 ms equal-power (`fix_seam`, `seam_clicks`).

**Problem.** The machine bed (Industrial, Modern) clicks at its loop seam once every 30 s of uninterrupted play. The other three seams are clean.

**Evidence.** /tmp/claude-0/s/448263306536/scratchpad/aud-r4rev/seam2.py and seam3.py. At ambience_machine's seam the one-sample step is 0.029 (the 99.9th percentile of steps inside the loop is 0.0038). The 1 ms RMS above 3 kHz jumps to -45.8 dB at the wrap against a loop median of -84.8 and a 99.9th percentile of -64.6 dB. The ancient, powder and future steps are at most 0.002, at or under their own 99.9th percentiles.

**Fix.** Cross-fade the wrap equal-power over 30-50 ms (as master_music.py does for the menu), or high-pass and compress circularly. Then re-measure the seam and re-install era_machine.
