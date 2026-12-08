# Track WORLD-A report: Stone and Bronze world, part 2 (the redo)

## Job 2 state (keep current: restarts are frequent; read this first)

Brief `docs/art-round/world-a2.md` (the review's S1 on the decorations, and nits 1-5). Started 2026-12-08 12:51 UTC.
Look-dev tools in `S/world-a/tools/`: `decobattle.py` (props composed as a phone battle draws them, on a real Stone
base frame, blue and orange, x1 and x3; `solo_board` for close-ups), `wexp.py` (renders props under opt-in variants,
no install, and prints their look_world numbers), `wbatch.py` (render, check; `--no-install`), `j2install.py`
(installs sheets and rebuilds the atlas from the installed state's HD sheets, `S/world-a/atlas_src`), `atlas_exp.py`
(the atlas at several WebP settings), `uibirds.mjs` and `flocks_app.mjs` (nits 3-4 in the app), `j2evidence.sh` (the
reviewer's `d_*` and `deco_*` scenarios, before and after). Blender runs go from a snapshot of `art/blender`
(`S/world-a/snap<N>`, `AGEBORN_LOOK_REF=S/world-a/before`, the 9183c2c export), so edits go on while a run waits for a
lock. Boards: `S/world-a/j2/`. Servers: 8167 this worktree, 8168 the 9183c2c export (`S/world-a/before`, the probe
page copied in, uncommitted), 8169 the control tree for frame time (`S/world-a/ctl2`); PIDs in
`S/world-a/logs/serve-*.log`; stop them by PID.

| Step | State | Commit |
|---|---|---|
| Batch A: the hide banner and the three team banners (S1-a, S1-b) | installed with the atlas | 8438741 |
| Batch B: the star walker, the tusks, the knight helm, the shield rack (S1-a) | installed | 47cc38e |
| Batch C: the gas lamp, the star trophy, the potted cactus, the fern (S1-b) | installed | 0b7829a |
| Batch D: the lion, the owl, the cup, the plasma brazier, the crystal flower (ask 3) | installed | 52641bf |
| Batch E: the knight statue, the topiary, the olive tree, the bonsai | installed; all 24 pass look_world; tests 60 files 3925 passed; typecheck, lint | 99d5775 |
| Nits 3 and 4: the code flocks 100 lu lower; Home's and the War Path's birds | committed; checked in the app (below): the desktop half of nit 3 holds, the phone half cannot in 60-100 lu | 563ca84 |
| Nit 1, the Stone base's chipped strata lips | committed | 5193a5d |
| Nit 2, Glacier Valley's crevasses | committed; frame time measured: 90.4 → 91.7 ms, within the run-to-run spread (below) | 5193a5d, this commit |
| Nit 5, the two big skin sheets | measured: no gain without loss (below); left as they are | - |
| Evidence on the reviewer's scenarios, scores | done: the decorations 3.27 → 3.40 by my count (each at least 3.33; the mean 3.5 not met), below | 9886164 |
| Lever 2 (the orchestrator's experiment: v4's line, a darker line) | done in scratch, nothing installed: v4 fails sheet pixels on six props; the darker line passes everything, about +0.02-0.03 | - |
| The full test run on the merged tree (main-ipy06f 2060993 + 9886164) | tests/integrity + src/visuals/test 60 files, 3927 passed, 1 skipped; typecheck and lint clean | - |

## Job 2: the decoration pass (S1) and the part 2 nits

**How the team trade was paid.** A first experiment (`wexp.py`, the eight kept-look props, each shipped, lifted,
lifted without a team kind, and lifted with the shipped team material) showed the lifts themselves cost the small-zone
props almost nothing once their new shape carried team, and that the banners' loss had one cause: outline v4 fades
only the sprite's outermost 0.287 px under the line where the shipped prop line faded 0.9 px, so the thin gold and mint
trims on the cloth's edges stayed base over the team cloth (1.9-3.1 points per loop frame, in every variant; a weaker
top rim did nothing). The three banners keep the 0.9 px cover (`decorations.BANNERS`); everything else is the
standard. Every prop's new shape is a value step against what stands behind it in battle (the base's mid-dark rock,
the gate's glow), judged on a real phone frame (`decobattle.py`), not on a flat background.

| Prop | New shape (job 2) | Visible team (live) | Sheet (of live) |
|---|---|---|---|
| Hide Banner | a pale limestone cairn, four flat stones with dark gaps (9 x 10 lu); a strip dyed the side's colour bound round the pole, its end over the cairn; the lifts | 7.62% (4.25) | 0.77 |
| Royal Standard | a pale dressed-stone pedestal (step, block, cornice; 8.6 x 10 lu) under a dark iron collar, the side's arms on its face; the lifts | 48.43% (47.82) | 0.85 |
| Regiment Colours | the regiment's drum at the pole's foot (9 x 7.4 lu), its shell in the side's colour, pale hoops, cords and head, two sticks; the lifts | 56.79% (51.89) | 0.80 |
| Neon Banner | a taller hexagonal pedestal (13 x 7.4 lu), a display in the side's colour (5.3 x 4.6 lu) in a mint bezel with a pale chevron, its top face team-dark; the lifts | 69.74% (67.26) | 0.82 |
| Star Walker | the planet 7 lu, a warm pale with a darker band and a gold ring, on the dark plinth; team bands on the upper arms, team-dark knee rings; the lifts | 14.55% (12.72) | 1.00 |
| Mammoth Tusks | the knot binding the tips (8 x 5.6 lu) and the root lashings in team-dark leather, thong ends with bone beads; the lifts | 20.35% (10.75) | 0.94 |
| Knight Helm | the lifts (its team shield was the part 2 shape) | 29.42% (19.96) | 1.00 |
| Shield Rack | a barbute (7 x 8.4 lu, its T-slot dark) with a plume in the side's colour, in place of the kettle hat; the lifts | 21.07% (12.42) | 1.00 |
| Gas Lamp | a street-name plate on the post (9.4 x 5.8 lu of cream enamel in a dark rim, two lines of lettering) | - | 1.00 |
| Star Trophy | the moon as a medallion on the ring: a night-violet disc (9 lu), a gold rim, a warm pale crescent (7.4 lu) | - | 1.00 |
| Potted Cactus | the pup at the pot's front right, over the pale rim and out against the ground, with a pale pink bloom; a pale glazed saucer (20 lu) | - | 1.00 |
| Fern | three toadstools (caps 8.4, 6, 4.6 lu) in front of the dark fronds, pale caps over dark gills | - | 1.00 |
| Lion Statue | the ball under the paw in dark granite (6.8 lu, dark on the pale stone) | - | 1.00 |
| Wise Owl | the gilt plate a size up (10.8 x 4.6 lu) | - | 1.00 |
| Golden Cup | the bowl's mouth in shadow (a dark ellipse inside the lip) | - | 1.00 |
| Plasma Brazier | a chrome ring capping the foot (13 lu) | - | 0.71 |
| Crystal Flower | the rim's shards warm amber (6-10 lu), apart from the bloom's lilac, mint and pink | - | 1.00 |
| Knight Statue | the plinth a darker slate under the pale statue | 18.44% (10.42) | 1.00 |
| Topiary | the dove a size up (7.8 lu) | - | 1.00 |
| Olive Tree, Bonsai | (their part 2 shapes) | - | 1.00 |

All lifted props but the pilot's two and the iron brazier take a stronger top light and core shadow (top 0.36, core
0.5, shadow 0.78; an A/B on ten props, `S/world-a/j2/r1/shade_ab_*.png`: the forms model more clearly at 50 px). The
fire bowl, the stone idol and the iron brazier are unchanged byte for byte. Every sheet is 2.2-6.6 KB.

**Checks.** `look_world.py` on the 24 installed props and the Stone base against 9183c2c: no failure (contract,
pixels 0.71-1.00 of live, colour, team per frame and visible; `S/world-a/j2/look_world_all.json`). Customize atlas
90,244 B of 92,160 with all 24: its alpha is encoded at 80 instead of 90 (`base_thumbs.build_decorations`), which saves
7.6 KB on the same props for 0.27 levels of mean alpha error and at most 2 levels on any pixel (`atlas_exp.py`; at 2x
on light and dark backgrounds the two encodings look the same, `S/world-a/j2/atlas_aq_x2.png`); at alpha 90 the new
props would need 98.5 KB. Tests after batch E: tests/integrity + src/visuals/test 60 files, 3925 passed, 1 skipped;
typecheck and lint clean.

**Nit 1 (the Stone base).** `kit_wa.strata` takes an opt-in `lips` spec: chips that bite V notches into a band's lit
top edge (the top drops, the band thins, its foot stays) and a crest that moves along the profile, so the lit lip grows
and thins along the band; bands without a spec are built as before (the Frost Cave is unchanged). Four of the base's
twelve bands take two or three chips each (`base_stone.py`). At game scale the lowest lips break into segments at the
chips and read as chipped ledges rather than lines of one weight (`S/world-a/j2/r2/base_lips_x2.png`). look_world:
pixels 1.00, visible team 6.60% (6.55), orange 0.8 / 6.83% (0.8 / 6.77), anchors exact.

**Nit 2 (Glacier Valley).** Six long single crevasses with a gentle S, staggered on either side of the medial moraine
(uneven lengths, 1.0-1.7 lu wide), each with a lit lip along its near edge (snow white), the dark gap and the blue far
wall, in place of twenty-four dashes in rows; the main random stream is untouched (the cracks draw from their own),
so nothing else in the strip moves (back, mid and props byte for byte). `S/world-a/j2/r2/gv_far_x3.png`. Far strip
34,018 -> 33,268 B, scene 102,249 B of 110 KB; `sizes.py --write`: OK. Frame time (`S/world-a/ft/gv/run.sh` under
quiet, with no Blender, capture or e2e run on the machine: one server, only the scene's files swapped, A-B-A-B, two
15 s samples a call, the sandbox's real-sim battle on a phone at DPR 2 and CPU 4x): part 2's crevasses 90.4 ms mean
(83.6-93.3), the new ones 91.7 ms (88.3-97.8); medians 83-100 ms and p95 100-117 ms in both. No difference beyond the
run-to-run spread, as expected: the strip's size and layout are unchanged, only its pixels changed.

**Nit 5 (the Bone Lodge's 85 KiB and the Acropolis's 77 KiB sheets).** The sheets are Pillow FASTOCTREE PNG8 (256
colours, no dither, `optimize=True`). Re-encoding the installed sheets from their own colours (a Python check, no
Blender): 256 colours 86.0 / 78.4 KB; 192 colours 86.4 / 78.0 KB (mean error 0.1 levels); 128 colours 84.1 / 75.6 KB
(p99 error 12-14 levels: visible banding on the bone and the marble); 96 colours 81.5 / 73.0 KB (p99 18-20 levels).
Dithering only adds bytes. A lossless palette reorder (by frequency, pixels checked equal) saves 0.6-1.2 KB (1-1.4%),
not worth new files, and no lossless PNG optimizer is installed (none may be). The bytes are in the texture, not in
the palette, so no palette or dither setting brings either sheet near 65 KiB without a visible loss; both stay as they
are (within the 100 KB budget), and their thumbnails are untouched (WORLD-B's this round).

**Nit 3 (the code flocks), 563ca84.** The band flies 100 lu lower (`extraAmbient` in `lighting.ts`: 312-418 lu up,
was 412-518); the drift tests are green. In a Quick Battle in the real app (`flocks_app.mjs`, the six ages with birds,
eight shots 1.5 s apart, `S/world-a/ev/flocks/`): on a desktop both flocks of every age now fly in the open sky under
the HUD's top panels (screen rows 69-173 of 720, where the old band sat at -22 to 82, under the bar;
`S/world-a/j2/nit3_desktop_top.jpg`). The phone half of the nit cannot hold within 60-100 lu: a phone's camera shows
the world up to about 317 lu above the ground line (the line at row 284 of 390, 0.896 px/lu), so the band (rows -94 to
8) stays just above the screen, as the old one did (rows -184 to -82). An A/B on the same seed, the old band served from
a control tree, gives the same phone frames but for flap phases (`S/world-a/j2/nit3_phone_proof.jpg`,
`nit3_phone_top.jpg`). A phone's sky has the scenes' own birds (the Stone classic pair, the crows over the Medieval
castle). Bringing the code flocks onto a phone needs either a band about 120 lu lower again (about 200-300 lu up, in
front of the far ridges on a desktop) or a band that follows the view's top (`backdropView.ts`, not my file): the
orchestrator's call. The code comment says so now.

**Nit 4 (Home's and the War Path's birds), 563ca84.** `skyArt.tsx`'s `Bird` draws the crows, gulls and pigeons with
the code flocks' gull wing seen head-on (five flap poses and the glide, arms in the wing colour, pointed hands a step
darker, a lit leading edge, the body and beak); the drones and mantas keep their shapes, and the motion (the strip, its
steps and timing) is unchanged. In the app at 844 x 390 and 1280 x 720, Home and the War Path, in motion and under
Reduce motion (`uibirds.mjs`, `S/world-a/ev/uibirds/`, crops x4 in `S/world-a/j2/uibirds_x4.png`): every pose reads
as a bird, and Reduce motion holds the glide.

**A correction.** Batch E's commit message (99d5775) says six props are unchanged byte for byte; three are (the fire
bowl, the stone idol and the iron brazier). The olive tree and the bonsai changed in batch E (the stronger shade).

### Job 2's evidence and my scores

The reviewer's scenarios on the same seeds, live (9183c2c, served on 8168) and job 2 (8167): the decorations in
battle (`scen-j2.json` `d_1`-`d_4`, phone and desktop) in `S/world-a/ev/frames/`, and Customize (`screens-j2.json`
`deco_1`-`deco_8`) in `S/world-a/ev/screens/`. Boards in `S/world-a/ev/boards/`:
- `d<k>_<vp>_3rows.png`: live, part 2 (cut from the reviewer's boards, the same crops) and job 2, x2;
- `deco_stage_phone_*.png`: Customize's stage (it draws the battle sheets), live | job 2;
- `deco_cards_desktop.png`: the tiles, cut from the atlas, at 2x CSS. The fire bowl's and the stone idol's tiles
  (props that did not change) look the same from the alpha-80 atlas as from the alpha-90 one, and no tile shows a
  fringe, so the atlas plan holds the orchestrator's condition.

Mine, part 2 (the reviewer's scores) → job 2, SS MAT SHD OUT READ MOT and the mean, calibrated on the reviewer's part
2 table and judged on the three-row boards at game scale, the phone first (`S/world-a/j2/scores/scores.py`):

| Decoration | Part 2 (the reviewer) | Job 2 (mine) | What moved, what holds it |
|---|---|---|---|
| Hide Banner | 3.1 3.0 3.0 3.0 3.0 3.2 (3.05) | 3.5 3.4 3.4 3.2 3.5 3.2 (3.37) | the pale cairn and the team strip read at the pole's foot; the lifts; the cloth as shipped |
| Royal Standard | 3.1 3.0 3.0 3.1 3.1 3.2 (3.08) | 3.5 3.3 3.4 3.2 3.5 3.2 (3.35) | a pale pedestal with the side's arms under a dark collar; the cloth as shipped |
| Regiment Colours | 3.2 3.0 3.0 3.1 3.1 3.2 (3.10) | 3.6 3.4 3.4 3.2 3.5 3.2 (3.38) | the team drum with pale hoops is a new shape that reads in front of the gate's glow |
| Neon Banner | 3.2 3.1 3.1 3.2 3.2 3.3 (3.18) | 3.5 3.4 3.4 3.2 3.5 3.3 (3.38) | the pedestal's team display in its mint bezel reads as a box, not a line |
| Star Walker | 3.4 3.0 3.0 3.1 3.3 3.1 (3.15) | 3.6 3.4 3.5 3.2 3.5 3.1 (3.38) | the warm planet with its ring, the team arm bands; the lifts |
| Mammoth Tusks | 3.2 3.0 3.0 3.0 3.1 3.0 (3.05) | 3.5 3.4 3.4 3.2 3.5 3.0 (3.33) | the team-dark knot caps the arch and the lashings mark its feet; no idle |
| Knight Helm | 3.6 3.1 3.0 3.1 3.5 3.2 (3.25) | 3.6 3.4 3.5 3.2 3.6 3.2 (3.42) | the lifts on the helm and post |
| Shield Rack | 3.2 3.0 3.0 3.0 3.0 3.0 (3.03) | 3.5 3.4 3.4 3.2 3.5 3.0 (3.33) | the team plume over a barbute; the rack is still busy at 50 px; no idle |
| Gas Lamp | 3.2 3.4 3.5 3.2 3.2 3.1 (3.27) | 3.4 3.4 3.6 3.2 3.5 3.1 (3.37) | the cream plate reads on the dark post; its lettering only on the stage |
| Star Trophy | 3.3 3.4 3.5 3.2 3.3 3.2 (3.32) | 3.5 3.4 3.6 3.2 3.5 3.2 (3.40) | the night-violet medallion is a dark step off the pale ring |
| Potted Cactus | 3.2 3.4 3.4 3.2 3.2 3.0 (3.23) | 3.5 3.4 3.5 3.2 3.5 3.0 (3.35) | the pale saucer reads; the pup's bloom is a small pink dot |
| Fern | 3.4 3.4 3.5 3.2 3.4 3.1 (3.33) | 3.5 3.4 3.6 3.2 3.5 3.1 (3.38) | the toadstools read as pale caps in front of the fronds |
| Lion Statue | 3.5 3.4 3.6 3.2 3.5 2.9 (3.35) | 3.6 3.5 3.7 3.2 3.6 2.9 (3.42) | the granite ball is dark on the pale stone; no idle |
| Wise Owl | 3.4 3.5 3.6 3.2 3.4 3.1 (3.37) | 3.5 3.5 3.7 3.2 3.5 3.1 (3.42) | the bigger gilt plate |
| Golden Cup | 3.4 3.5 3.5 3.2 3.4 3.0 (3.33) | 3.5 3.5 3.6 3.2 3.5 3.0 (3.38) | the shadowed mouth is small at 50 px; no idle |
| Plasma Brazier | 3.4 3.5 3.5 3.2 3.4 3.3 (3.38) | 3.5 3.5 3.6 3.2 3.5 3.3 (3.43) | the chrome ring caps the foot |
| Crystal Flower | 3.4 3.5 3.5 3.2 3.4 3.2 (3.37) | 3.5 3.5 3.6 3.2 3.5 3.2 (3.42) | the amber shards stand apart from the bloom |
| Knight Statue | 3.6 3.5 3.6 3.3 3.7 3.1 (3.47) | 3.6 3.5 3.7 3.3 3.8 3.1 (3.50) | the darker plinth |
| Topiary | 3.5 3.5 3.6 3.2 3.5 3.0 (3.38) | 3.6 3.5 3.7 3.2 3.6 3.0 (3.43) | the bigger dove; the stronger shade |
| Olive Tree | 3.5 3.5 3.5 3.2 3.5 3.0 (3.37) | 3.5 3.5 3.6 3.2 3.5 3.0 (3.38) | the stronger shade only |
| Bonsai | 3.5 3.5 3.5 3.2 3.5 3.0 (3.37) | 3.5 3.5 3.6 3.2 3.5 3.0 (3.38) | the stronger shade only |
| Iron Brazier | 3.6 3.5 3.6 3.3 3.7 3.3 (3.50) | (unchanged) (3.50) | |

- **The 22 decorations: 3.27 → 3.40** (the eight kept-look props 3.11 → 3.37). Each at least 3.3: **met** (the
  lowest are the Tusks and the Shield Rack at 3.33). The mean 3.5: **not met** by my count.
- The nits: the Stone base 3.73 → 3.75 (the chipped lips read as ledges at desktop scale), Glacier Valley 3.43 → 3.50
  (cracks in the ice, not dashes), the code flocks 3.48 → 3.50 (a desktop shows whole flocks). Part 2 over its 35
  items: 3.36 → 3.44 by my count; the gate needs the decorations at about 3.49.
- **What holds the decorations under 3.5.** Job 2's column means are SS 3.53, MAT 3.44, SHD 3.55, OUT 3.21, READ 3.54
  and MOT 3.11: the four columns the art controls are at 3.52. OUT is the props' line (`PROP_OUTLINE`: 2.1 px at 1x,
  fill x0.46, value <= 0.42, v4's inner cover), drawn soft because a phone battle scales the 1x sheet about 1.5x up;
  MOT is the shipped motion (a static prop has one frame; new frames would break the sheet-pixel contract).
- **What would close it** (outside this brief's contracts and my files; the orchestrator's call):
  1. *HD sheets in battle on 2x screens.* A phone battle draws the 1x sheet (1.23 px/lu) about 1.5x up; the HD sheet
     every render already makes for the atlas (2.46 px/lu), drawn at 0.74x, is visibly crisper in the line, the small
     shapes and the lettering (`S/world-a/j2/hd_vs_1x.png`). Cost: 160 KB for all 24 (6.7 KB a prop; a battle shows at
     most six) and a runtime choice by device px per lu. About +0.05 on the mean (SS, OUT and READ). Not now: it
     touches the world HD question that is open with the owner.
  2. *A darker line* (lever 2, tested below): about +0.02-0.03.
  3. *An idle on the static props* (a glint, a sway): MOT +0.2 on about ten props, but it needs frames, so the
     sheet-pixel contract would have to allow them.

**Lever 2, the orchestrator's experiment (scratch only, nothing installed).** A correction first: the props' line
already has v4's value (`PROP_OUTLINE` 2.1 px, fill x0.46, value <= 0.42; v4 is 2.30, 0.46, 0.42), so "v4's darker
line" in my first list was wrong: v4 is only 0.2 px wider. Two variants on all 24 props (`wexp.py` variants `v4` and
`dark`, `S/world-a/tools/j2_lever2.sh`, `S/world-a/renders/l2/`), look_world against 9183c2c and each variant's atlas
built into scratch at quality 90 / alpha 80:
- *v4 as is (2.30 px):* sheet pixels 1.022-1.059x on six props (the lion, the olive tree and the cactus 1.059, the
  helm 1.050, the gas lamp 1.048, the Royal Standard 1.022 with a 1.2-point team drop on a loop frame), and no change
  that shows at game scale. Atlas 88.3 KB. Not viable.
- *dark (2.1 px, fill x0.34, value <= 0.30):* every check passes on all 24, the team share and the sheet pixels as
  now; the atlas keeps its layout at 88.0 KB (2.2 KB under the installed 90.2 KB). At game scale each prop's rim
  darkens, so the silhouettes stand off the mid-dark rock a little more, the pale props most (the lion, the knight
  statue, the star walker, the cup, the stone idol); the soft fringe of the upscaled sheet stays. About OUT +0.1 and
  READ +0.05 on most props, +0.02-0.03 on the decorations' mean: safe, but small, and it would make the props' line
  darker than the units' and the bases' (value cap 0.42). Boards: `S/world-a/renders/l2/l2_battle_x2_a.png`,
  `l2_battle_x2_b.png` (as a phone battle draws them, now | v4 | dark, x2) and `l2_solo8_x3.png` (eight props alone in
  front of the gate, x3); numbers in `l2_numbers.txt` and `atlas.json`.

Brief: `docs/art-round/world-a.md`; shared rules: `docs/art-round/COMMON.md`. Worktree `S/wt-world-a` (branch
`world-a`), scratch `S/world-a/`, lock tag `WORLD-A`, ports 8167-8169, `AGEBORN_LOOK_REF=9183c2c`.
S = `/tmp/claude-0/s/448263306536/scratchpad`.

## State (keep current: restarts are frequent)

| Milestone | State | Commit |
|---|---|---|
| 1. Stone base S2 | done, installed | 29fafd4 |
| 2. The 22 decorations | done, installed, atlas rebuilt | ef86ffe |
| 3. The Stone base skins | done, installed with kits and thumbnails | ee1cf34 |
| 4. The Bronze base skins | done, installed with kits and thumbnails | 7602333 |
| 5. The scene birds and Glacier Valley | done, installed (five scenes), checks.json green, frame time measured, captured | 4577f27 |
| 6. The code flocks (`silhouettes.ts`) | done: paths in, tests pass, six ages captured before and after | 91fdfd6 |
| 7. The wave's evidence (`tools/art/scenarios/wa-world-2.json`, scores) | done: 84 capture runs before/after (20 scenarios, 22 screens), pair boards, full scores table | 78d718b |

All seven milestones are committed (the wave is done; asks from the review come next). My capture servers (ports
8167-8169) are stopped; to restart them: `node tools/art/serveTree.mjs --port 8167 --cache S/world-a/vite-8167` in the
worktree, and the before tree (`S/world-a/before`, a `git archive` of origin/main) on 8168 with `--root`.

Long jobs and where they log: `S/world-a/logs/` (one log per render). Look-dev tools (not committed):
`S/world-a/tools/wprev.py` (renders a subset of one world item's clips, no install, no checks),
`gview.py` and `scene.py` (game-scale views: the composed item at 1.83 device px per lu, bilinear as the game draws
it, a base with turrets on its mounts, x3 crops), `vis_map.py` (which boulder of the Stone base is front-most where,
with the turret boxes), `overlay.py`.

## 1. The Stone base, S2 of the part 1 review

The ask: the base's ledges carry dash-like marks that read as stitching or dashes at game scale; calm them into S1's
broad strata language (uneven strata 4-12 lu, no fine breakup, a clear lit top and a dark underside), held to 3.8 in
spirit; mounts, flags, lights, horn and the collapse kit exactly as they are.

What read as dashes (`S/world-a/ld/base0_now_x3.png`, `base0_scene.png`): the rows of small ledge stones 4-12 lu long
(`_ledges`, world wave A), the shipped flat dark stones on the foot, the small light chips and the moss tufts.

The change: those four go; in their place twelve long strata bands (`_strata`) laid along the boulders' faces (the foot
4, the lobe 2, the body left of mount 1 2, the summit's lower left 2, the gate stack 2), 6-12 lu thick and uneven
(thickness varies along each band by 16% and between bands; gaps of 8-27 lu), standing 1.7-2.5 lu proud along the view
ray, so the silhouette cannot change. Each band's cross-section rises steeply to its crest (the planes that face up
take the top light: a lit top) and falls back to the rock over its lower 55% (past the terminator into the core
shadow: a dark underside). Bands pinch out at their ends, where the boulder turns away from the view and at the
turret boxes (nothing on the rock there), and each is cast on its own boulder, so a boulder in front hides it. The big
cracks and the stones in the grass stay. (Two bugs on the way: the rock's bmesh normals are zero until computed and
wound inward until `Geo.mesh()`, so the first two look-dev renders had no bands at all.)

Checks against 9183c2c (look_world, all pass): sheet pixels 1.0; contract and the mounts' anchors exact; visible
team 6.60% (6.55); no frame lost team; orange 0.8% / 6.83% (0.8 / 6.77, +0.06); footprint identical to the shipped
base (x0 -178.54, x1 28.29, top 301.46, the columns at +20 and +44 lu), so the skins' footprint test is untouched.
Metrics at rest: flat 0.388 -> 0.356, micro 2.65 -> 2.83, edge 0.326 -> 0.346, highlight 0.013 -> 0.013 (still
under the base floors, which reward fine texture: COMMON lesson 6). Collapse kit, flags, lights, smoke and horn
unchanged (not re-rendered / contract-equal). Tests: tests/integrity + src/visuals 59 files, 3912 passed; typecheck
and lint clean.

My scores (shipped part 1 -> S2): SS 3.6 -> 3.8, MAT 3.2 -> 3.6, SHD 3.7 -> 3.9, OUT 3.8 -> 3.8, READ 3.7 -> 4.0,
MOT 3.5 -> 3.5 (mean 3.58 -> 3.77). What holds it back: the strata stop at the turret boxes by design, so the
right half reads plainer than the left.

Evidence (game scale, 1.83 device px per lu, with Stone turrets on the mounts): `S/world-a/ld/s2d_scene.png`
(shipped beside S2), `s2d_crumble.png` (crumble 1-3), `s2c_x3.png` (x3), `base0_now_x3.png` (the dashes before).

## 2. The 22 decorations

The pilot review's S2 for every prop: a new shape of 4 lu or more with a clear value step at about 50 px. Rendered
with `S/world-a/tools/wbatch.py` (all 24 in one Blender run, 21 s), installed, and checked with
`look_world.py <all 24 sheets> --ref 9183c2c`: all 24 pass (contract with the glow, glint and shadow points, pixels
0.71-1.0 of the shipped sheets, colour, team per frame and visible). Customize atlas (`thumbs.webp`) 89,620 B of
92,160 at quality 90. Measured in `S/world-a/meas/deco2_lookworld.json`.

| Prop | New shape | Lifts | Visible team (shipped) | My mean, before -> after |
|---|---|---|---|---|
| Fern | two pale toadstools on the mound's front (caps 7 and 5 lu) | yes | - | 2.9 -> 3.6 |
| Lion Statue | the mane 18 levels darker; a carved ball (6 lu) under the near paw | yes | - | 2.8 -> 3.6 |
| Knight Statue | a team-dark tabard over the torso | yes | 18.5% (10.4) | 3.0 -> 3.7 |
| Wise Owl | a gilt nameplate (9 x 3.4 lu) on the dark plinth | yes | - | 3.1 -> 3.6 |
| Star Walker | a pale lilac ringed planet (5.6 lu) on the plinth's corner | no (small team zone) | 12.57% (12.72) | 3.2 -> 3.4 |
| Hide Banner | a cairn of pale flat stones at the pole's foot | no (team banner) | 4.17% (4.25) | 3.0 -> 3.2 |
| Royal Standard | the foot in two steps, light on dark (in the shipped outline) | no (team banner) | 47.74% (47.82) | 3.1 -> 3.2 |
| Regiment Colours | a pale stone step and an iron collar on the foot (no wider) | no (team banner) | 51.64% (51.89) | 3.1 -> 3.2 |
| Neon Banner | a mint display across the foot's front face (inside its outline) | no (team banner) | 67.26% (67.26) | 3.2 -> 3.3 |
| Iron Brazier | a pale hearth stone (26 lu) under the feet | yes | - | 3.0 -> 3.7 |
| Gas Lamp | a cream enamel street sign (5.4 x 3.8 lu) hung from the ladder bar | yes | - | 3.0 -> 3.5 |
| Plasma Brazier | a chrome collar (8.6 x 3.6 lu) with a mint slot on the pedestal | yes | - | 3.1 -> 3.5 |
| Mammoth Tusks | the crossed tips bound in a dark leather knot (6 x 4 lu) | no (small team zone) | 10.62% (10.75) | 3.0 -> 3.3 |
| Knight Helm | a heater shield on the stand's post, its face in the side's colour | no (small team zone) | 30.56% (19.96) | 3.1 -> 3.5 |
| Golden Cup | a green laurel wreath round the bowl's foot | yes | - | 3.0 -> 3.5 |
| Star Trophy | a cream crescent moon (6.6 lu) riding the orbit ring | yes | - | 3.1 -> 3.6 |
| Shield Rack | a steel kettle helmet (6.6 lu) on the right post | no (small team zone) | 12.18% (12.42) | 3.1 -> 3.3 |
| Olive Tree | a pale clay amphora (5 x 9 lu) at the trunk's foot | yes | - | 2.9 -> 3.6 |
| Topiary | a white dove (6.5 lu) on the lower ball's shoulder | yes | - | 2.8 -> 3.5 |
| Potted Cactus | a pup cactus (5 lu) beside the column | yes | - | 3.0 -> 3.5 |
| Bonsai | a pale scholar's stone (4.6 x 8 lu) with a dark hole, in the tray | yes | - | 3.0 -> 3.6 |
| Crystal Flower | three crystal shards (5-8 lu) from the pot's rim | yes | - | 3.0 -> 3.5 |

Lessons (also in the world README): on a prop whose team zone is small or a banner, every lu of new non-team
silhouette lowers the visible team share (the Royal Standard allows about 5 lu2 inside the 0.3-point tolerance), so
the new shape goes inside the existing outline (a foot in two steps, a display on the foot's face), or carries team
itself (the Knight Helm's shield face). A team part on a prop whose body frame had none adds a body team frame and grew
the Royal Standard's sheet by 11%. A new palette colour can push an existing dark part's PNG8 entries over the colour
rule's 40% saturation (the Royal Standard's pole, +6.5 points with a grey plinth).

Evidence: `S/world-a/ld/deco1_grid_a.png`, `deco1_grid_b.png` (all 22, shipped beside after, game scale x2),
`deco2_grid.png` (the second pass), `S/world-a/renders/deco1/deco-thumbs-preview.png` (the atlas).

## 3. The Stone base skins (Mossy Den, Frost Cave, Mammoth Bone Lodge)

Each opted into the standard (`look_world.opt_in` at the end of `base_skins_stone.py`) with the Cave Hold's light
structure (a lit top, a dark core shadow) and the finish highlight at 1.6 (team-safe, COMMON lesson 1). The large
surfaces take no material kind: a first render gave the stump's bark wood grain and the lodge's hide dome blotches, and
at 1.025 px/lu drawn 1.79x both turned to grain that washed out the bark ridges (`S/world-a/ld/sk_mossy_x3.png`,
`sk_bone_x3.png`); the second render keeps kinds on the small parts only (moss and fern clumps, bone pores, wood on
poles and racks, ice and crystals as glass). The Frost Cave gets the Cave Hold's strata (now `kit_wa.strata`, shared;
the base re-renders identically, raw frames compared) in place of its rows of dark flat stones. The skins' own collapse
kits take the standard too (`base_collapse.WA_KIT_KINDS`, with the kits' own lighter line), and the Mossy Den kit's moss
is a few degrees greener (lifted, its tones drifted into the colour rule's yellow band on the glowing-mushroom piece).

| Skin | Sheet | Visible team (shipped) | Orange c0 / c3 (shipped) | flat / micro / edge / highlight (shipped) | My mean |
|---|---|---|---|---|---|
| Frost Cave | 48.0 KB (55.9), pixels 0.84 | 7.84% (7.74) | 0.6 / 1.98 (0.83 / 2.18) | 0.353 / 2.59 / 0.410 / 0.022 (0.443 / 2.37 / 0.331 / 0.007) | 3.2 -> 3.6 |
| Mossy Den | 61.6 KB (50.6), pixels 0.91 | 10.20% (10.24) | 0.07 / 1.57 (0.42 / 2.01) | 0.270 / 3.60 / 0.303 / 0.011 (0.407 / 2.95 / 0.236 / 0.004) | 3.3 -> 3.6 |
| Mammoth Bone Lodge | 87.4 KB (49.4), pixels 0.90 | 14.55% (14.57) | 0.54 / 1.06 (0.63 / 1.15) | 0.200 / 3.66 / 0.556 / 0.031 (0.268 / 3.53 / 0.485 / 0.010) | 3.4 -> 3.7 |

Kits: pixels 0.91-0.92, 9.3-11.0 KB (15 KB budget), colour and team pass. Footprints identical to the shipped skins
(the skins' test: width 0.019 / 0.024 / 0.047 of the standard base, the gate edge, the +20 and +44 columns, team at
crumble 0 and 3). Thumbnail atlas 63.9 KB of 70 (quality 80). `cosmetics.bases.test.ts`: the skin sheet budget 70 ->
100 KB (the orchestrator's approval of 2026-11-17; the Bone Lodge is 87.4 KB). tests/integrity + src/visuals: 3912
passed; typecheck and lint clean.

Evidence: `S/world-a/ld/sk_frost_ba.png`, `sk_mossy_ba.png`, `sk_bone_ba.png` (shipped beside after at game scale,
with Stone turrets), `sk2_x3.png` (x3 after the second render), `S/world-a/renders/thumbs1/thumbs-2x.png`.

## 4. The Bronze base skins (Gilded Ziggurat, Acropolis Temple, Colossus Lighthouse)

Opted in like the Stone skins, with the Ziggurat's gentle top light on light stone (top 0.14, core 0.40, shadow 0.76)
and the finish highlight 1.6; large surfaces (sandstone, marble, limestone, sea stone, terracotta, cloth, team cloth)
take no kind, small parts take theirs (gold and bronze accents, verdigris, wood, pots, leaves). The standard's
saturation clamp (non-accent colours in the team bands at most 0.38) dulls the Ziggurat's terracotta runner and
inlays a little, and the orange check falls from 13.47% to 4.89% at crumble 0.

| Skin | Sheet | Visible team (shipped) | Orange c0 / c3 (shipped) | flat / micro / edge / highlight (shipped) | My mean |
|---|---|---|---|---|---|
| Gilded Ziggurat | 78.3 KB, pixels 0.87 | 8.12% (8.14) | 4.89 / 5.75 (13.47 / 13.39) | 0.172 / 4.05 / 0.539 / 0.031 (0.248 / 3.82 / 0.450 / 0.011) | 3.4 -> 3.7 |
| Acropolis Temple | 79.1 KB, pixels 0.85 | 6.20% (6.21) | 0.45 / 0.96 (0.48 / 1.20) | 0.316 / 2.88 / 0.429 / 0.020 (0.376 / 2.94 / 0.350 / 0.005) | 3.4 -> 3.6 |
| Colossus Lighthouse | 45.7 KB, pixels 0.93 | 7.38% (7.40) | 0.76 / 1.47 (0.88 / 1.52) | 0.199 / 3.93 / 0.516 / 0.018 (0.251 / 3.89 / 0.414 / 0.005) | 3.5 -> 3.7 |

Kits: the Ziggurat's (no core shadow on its gold bits: darkened in linear light, the gold's sRGB saturation rose past
the colour rule's 40% on the small gold piece) and the Acropolis's take the standard (pixels 0.89 and 0.94, 9.9 and
9.6 KB). The Colossus Lighthouse's kit keeps its shipped look: lifted, its bronze helm, shield and lantern pieces rose
2-3 points over the colour rule's share on every try, and the kit shows only while the base falls. Footprints identical
to the shipped skins. Thumbnail atlas 64.4 KB of 70. tests/integrity + src/visuals: 3912 passed; typecheck and lint
clean.

Evidence: `S/world-a/ld/bk_zig_ba.png`, `bk_acro_colo_ba.png` (shipped beside after at game scale, with Bronze
turrets), `S/world-a/renders/thumbs2/thumbs-2x.png`.

## 5. The scene birds and Glacier Valley

**Birds.** `fauna.bird_v` (`scenes/fauna.py`) is the gull-wing "M" seen head-on: an oval body with a round head, each
wing an arm and a pointed hand on their own joints, the hands a step darker (the tips). Its five flap frames keep the
scenes' frame order (wings up in a V, mid stroke, down, mid stroke, the flat glide), so the sprites' frame lists and
paths are unchanged. It replaces the side view (`fauna.bird`, which read as a fish: a fan tail and a fin-like wing)
in the five scenes: Stone's classic crows (span 26 lu, size 0.85), Glacier Valley's eagle (34, 1.3), Sabre Savanna's
vultures (34, 1.1), Aegean Harbour's gulls (white, grey wings, dark tips; 27, 1.0) and City Siege's crows (26, 0.9).
The other ages' scenes keep `fauna.bird` and were not re-rendered; for the later waves, ten scenes still fly the side
view: Medieval's classic, Misty Moor and Harbour Town, Gunpowder's classic and Treasure Cove (the parrot), Industrial's
Viaduct Gorge and Zeppelin Docks, Modern's classic, Desert Airbase and Monsoon River.

**Glacier Valley.** The audit's note (round 3 nit 5, "Glacier Valley's regular crevasses"; the brief: the bands read as
stripes). The eight crevasse rows on the ice (three on the tongue, five in the icefall) were evenly spaced, equally
bowed and equally wide; now spacing, bow, width and count change by 20-35% from row to row (the tongue's rows 1.42 and
0.88 apart where they were 1.15; the icefall's 0.36-0.60 where they were 0.45; bows 0.85-2.1, widths 0.85-1.45, 2-5
dashes a row). They draw from their own random stream, and the strip's stream skips the draws the even rows took, so
nothing else in the strip moves. The fourteen snow gullies on the valley walls, evenly 1.15 apart, now step 0.8-1.5
apart and vary 0.76-1.3 in width.

**Checks.** `scenes/checks.json` rewritten (`sizes.py --write`: OK). Totals of 110 KB: classic 92.2 -> 91.9 KB, Glacier
Valley 100.9 -> 100.8, Sabre Savanna 91.5 -> 91.4, Aegean Harbour 72.8 -> 72.4, City Siege 85.7 -> 85.7; props atlases
within 14 KB; colour rule at most 1.07% on a strip (Sabre Savanna's mid, unchanged) of 2%. The scene, backdrop and
cosmetics tests pass. The base skin thumbnails were rebuilt (`base_thumbs.py`): the Stone tiles stand on the classic
scene's thumbnail, whose crow changed (14 px a tile); 64.5 KB of 70.

**Frame time** (`S/world-a/ft/ft_m5.json`, `ft_m5_ab.json`, `aba/`; `S/world-a/ft/ft.mjs`: the sandbox's real-sim battle, bot
against bot, phone 844 x 390 at DPR 2, CPU 4x, 15 s windows after a warm-up, the two trees alternating). Means in ms
(median, p95):

| Scene | before: origin/main 9183c2c | after | A/B: HEAD export (all but this milestone) | after |
|---|---|---|---|---|
| Stone classic | 56.1 (50, 92) | 60.7 (67, 100) | 59.4 (50-67, 92), 4 runs | 63.2 (50-67, 108) |
| Glacier Valley | 79.5 (83, 108) | 84.4 (83, 117) | 92.8 (83, 138), 4 runs | 90.6 (83-100, 129) |
| Sabre Savanna | 84.8 (83, 117) | 84.2 (83, 117) | - | - |
| Aegean Harbour | 91.7 (83, 133) | 90.7 (83, 125) | - | - |
| City Siege | 97.2 (83-100, 133) | 91.9 (83-100, 117) | - | - |

The change is pixels only: the same sprites and frames, the same draw calls, the props atlases no larger (the
classic's 192 x 300 -> 192 x 296). The runs swing by up to 30% within one tree (the classic's HEAD runs 54-71 ms; the
first page a browser process loads runs slow), and the medians sit on the same 16.7 ms steps. To settle the classic's
+4 ms, an A-B-A-B run on one server swapped only the classic's props files (`S/world-a/ft/aba/`): old crows 59.1 ms
(53.8-68.8, four samples), new crows 59.3 ms (50.2-69.2). Frame time holds in all five scenes.

**Seen at game scale** (`tools/art/scenarios/wa-world-2.json`, the `wa2_scene_*` scenarios: both halves in the
scene, a camera of the battle's width over the birds' loop, phone and desktop, 7 frames 0.5 s apart; boards
`S/world-a/ld/birds/wa2_scene_*.png`, before above after with x2 crops; `gv_eagle_phone.png`): the crows, vultures,
eagle and gulls read as birds in every flap frame, where the side views read as fish or blobs; the eagle soars broad
and flat over the ice, the gulls keep their dark wing tips on the pale sky, the City Siege crows read dark on the walls.
The glacier's crevasse rows no longer read as stripes; they still read as crevasses.

My scores (before -> after; the birds and the glacier, SS MAT SHD OUT READ MOT): Stone classic's crows 2.5 2.8 2.8 3.0
2.2 3.0 -> 3.6 3.3 3.3 3.5 3.9 3.6; Glacier Valley 3.0 3.0 3.3 3.3 2.8 3.0 -> 3.6 3.4 3.4 3.5 3.8 3.6 (the eagle and
the ice); Sabre Savanna's vultures 2.5 2.8 2.8 3.0 2.2 3.0 -> 3.5 3.3 3.3 3.5 3.8 3.5; Aegean Harbour's gulls 2.4 2.8
2.8 2.8 2.0 3.0 -> 3.5 3.4 3.3 3.4 3.7 3.6; City Siege's crows 2.5 2.8 2.8 3.0 2.2 3.0 -> 3.5 3.3 3.3 3.5 3.8 3.6.

## 6. The code flocks

`bd.bird` and its flap frames `bd.bird.f0`-`f5` in `src/visuals/backdrops/silhouettes.ts` (the orchestrator's approved
`src` change), path data only. Each frame is the head-on gull wing: an oval body (3 x 3.8 lu) with a round head (2 lu),
each wing an arm and a pointed hand, 20.8-22.6 lu tip to tip; f0 wings up in a V, f1 mid stroke (an M), f2 down, f3 mid
stroke, f4 rising, f5 the flat glide (the frame order the drift logic plays: f0-f4 flapping, f5 gliding). Part ids,
the white zone, the alphas (a translucent trailing edge at 0.55 on the raised frames, the body at 1, the wings at 0.9)
and the layers per frame are unchanged, so `lighting.ts`, the tints and the drift do not change. The single drifting
bird some grounds add (`bd.bird`) takes the glide. Generated by `S/world-a/flocks/gen.py`.

Where they show: the flocks fly 420-520 lu up. A phone's battle view shows about 275 lu of sky, so never them; a
desktop's shows about 500, its top 95 under the HUD's top bar, so they cross the top edge. The capture director's
default framing (900 lu wide) shows no sky either, so my first flock captures had no flocks in them; the evidence uses
a base framing 1,400 lu wide (no HUD, the ground at 78%: about 610 lu of sky).

Checks: the backdrop, scene and silhouette tests pass (tests/integrity + src/visuals/test 3912 passed, 1 skipped);
typecheck and lint clean. Captures: `wa2_flock_<age>_desktop` for the six ages with birds (Future flies drones and
Cosmic star-mantas, untouched), before and after, five frames 2 s apart; boards `S/world-a/ld/birds/wa2_flock_*.png`
and `S/world-a/ld/flocks/flock_crops_all.png` (x2 crops of every age, before above after). Before: white or dark fish
with fan tails and fins in every age. After: birds in a loose V, each in its own phase of the flap (V, M, down, glide),
light on Bronze's and Gunpowder's skies, dark on the others; the drift and the tints are unchanged. My scores (the
flocks, all six ages alike): 2.2 2.5 2.5 3.0 2.0 3.0 -> 3.6 3.2 3.2 3.5 3.9 3.6.

## 7. The wave's evidence and my scores

**Before** = origin/main 9183c2c (the live game: part 1), served from a `git archive` export (`S/world-a/before`, port
8168); **after** = this branch's tree (port 8167). The same seeds and framings on both, at DPR 2:

- `tools/art/scenarios/wa-world-2.json` (`battleCapture.mjs`, 20 scenarios): the Stone base (`wa2_st_base_*`,
  `wa2_st_crumble_desktop_stills`: part 1's seeds 71-73, turrets and forts), the five scenes' birds
  (`wa2_scene_<age>_<scene>_<vp>`, seeds 81-85, a camera of the battle's width over the birds' loop) and the code
  flocks (`wa2_flock_<age>_desktop`, seeds 91-96, a base framing 1,400 lu wide).
- `tools/art/scenarios/wa-world-2-screens.json` (`screenCapture.mjs`, 22 screens): Home, the 24 decorations three at a
  time on Customize's live stage (`wa2_deco_1`-`8`), the Stone and Bronze bases and the six skins on the Bases page
  (`wa2_bases_*`, `wa2_skin_*`), phone and desktop, Reduce motion on so before and after hold the same frame.

Captures: `S/world-a/cap2/` and `S/world-a/scr2/` (`<name>_<tag>/`; 84 runs, no failures). Pair boards (before |
after), all in `S/world-a/ld/`:
- `evidence/wa2_*.png`: every scenario and screen at half size; `evidence/crop_desktop/*_crop.png`: Customize's stage at
  full size; `evidence/wa2_st_base_phone_stills_crop.png`: the Stone base at full size (the
  dashes before, the strata after); `evidence/skins_stage_all.png`: the six skins on the Bases page.
- `birds/wa2_scene_*.png` and `birds/wa2_flock_*.png` (with x2 crops round the birds), `birds/gv_eagle_phone.png`,
  `flocks/flock_crops_all.png` (the six ages' flocks, before above after).

What they show: the decorations' new shapes hold at the stage's scale (the lion's ball, the knight's tabard, the owl's
plate, the hearth stone, the sign, the wreath, the amphora, the dove, the shards), and the Stone base's strata read on
Customize's stage and in battle (Home's island draws its own small base pictures, unchanged by this wave); the skins
change in light and finish rather than shape, so at the Bases page's scale the step is small (the Ziggurat's
terracotta a little duller); every bird is a bird.

**My scores** (before -> after; SS MAT SHD OUT READ MOT and the mean; `S/world-a/scores/scores.py`). MOT is unchanged
where the item's motion did not change.

| Group | Item | Before: SS MAT SHD OUT READ MOT (mean) | After (mean) | Note |
|---|---|---|---|---|
| Base | Stone base (S2) | 3.6 3.2 3.7 3.8 3.7 3.5 (3.58) | 3.8 3.6 3.9 3.8 4.0 3.5 (3.77) | held to 3.8 in spirit |
| Decoration | Fern | 2.6 2.9 2.9 3.0 2.9 3.1 (2.90) | 3.7 3.7 3.7 3.8 3.7 3.1 (3.62) |  |
| Decoration | Lion Statue | 2.6 2.7 2.8 3.0 2.8 2.9 (2.80) | 3.7 3.6 3.7 3.7 3.7 2.9 (3.55) |  |
| Decoration | Knight Statue | 2.8 3.0 3.0 3.1 3.0 3.1 (3.00) | 3.8 3.8 3.7 3.8 3.9 3.1 (3.68) |  |
| Decoration | Wise Owl | 2.9 3.1 3.1 3.2 3.2 3.1 (3.10) | 3.7 3.7 3.7 3.7 3.8 3.1 (3.62) |  |
| Decoration | Star Walker | 3.0 3.2 3.2 3.3 3.3 3.2 (3.20) | 3.6 3.3 3.3 3.4 3.5 3.2 (3.38) | small team zone: shipped look |
| Decoration | Hide Banner | 2.8 3.0 3.0 3.1 3.0 3.1 (3.00) | 3.4 3.1 3.0 3.2 3.2 3.1 (3.17) | small team zone: shipped look |
| Decoration | Royal Standard | 2.9 3.1 3.1 3.2 3.1 3.2 (3.10) | 3.3 3.2 3.1 3.2 3.2 3.2 (3.20) | team banner: shipped look |
| Decoration | Regiment Colours | 2.9 3.1 3.1 3.2 3.1 3.2 (3.10) | 3.3 3.2 3.1 3.2 3.2 3.2 (3.20) | team banner: shipped look |
| Decoration | Neon Banner | 3.0 3.2 3.2 3.3 3.2 3.3 (3.20) | 3.4 3.3 3.2 3.3 3.3 3.3 (3.30) | team banner: shipped look |
| Decoration | Iron Brazier | 2.8 3.0 3.0 3.0 3.0 3.2 (3.00) | 3.8 3.8 3.7 3.8 3.9 3.2 (3.70) |  |
| Decoration | Gas Lamp | 2.8 3.0 3.0 3.1 3.0 3.1 (3.00) | 3.6 3.5 3.6 3.6 3.6 3.1 (3.50) |  |
| Decoration | Plasma Brazier | 2.9 3.1 3.1 3.2 3.1 3.2 (3.10) | 3.6 3.6 3.6 3.6 3.6 3.2 (3.53) |  |
| Decoration | Mammoth Tusks | 2.8 3.0 3.0 3.1 3.0 3.1 (3.00) | 3.5 3.2 3.2 3.3 3.3 3.1 (3.27) | small team zone: shipped look |
| Decoration | Knight Helm | 2.9 3.1 3.1 3.2 3.1 3.2 (3.10) | 3.8 3.4 3.4 3.5 3.7 3.2 (3.50) | small team zone: shipped look |
| Decoration | Golden Cup | 2.8 3.0 3.0 3.1 3.0 3.1 (3.00) | 3.6 3.6 3.6 3.6 3.6 3.1 (3.52) |  |
| Decoration | Star Trophy | 2.9 3.1 3.1 3.2 3.1 3.2 (3.10) | 3.7 3.7 3.7 3.7 3.7 3.2 (3.62) |  |
| Decoration | Shield Rack | 2.9 3.1 3.1 3.2 3.1 3.2 (3.10) | 3.5 3.2 3.2 3.3 3.3 3.2 (3.28) | small team zone: shipped look |
| Decoration | Olive Tree | 2.7 2.9 2.9 3.0 2.9 3.0 (2.90) | 3.7 3.7 3.6 3.7 3.7 3.0 (3.57) |  |
| Decoration | Topiary | 2.6 2.8 2.8 3.0 2.8 2.8 (2.80) | 3.6 3.6 3.6 3.6 3.6 2.8 (3.47) |  |
| Decoration | Potted Cactus | 2.8 3.0 3.0 3.1 3.0 3.1 (3.00) | 3.5 3.6 3.6 3.6 3.6 3.1 (3.50) |  |
| Decoration | Bonsai | 2.8 3.0 3.0 3.1 3.0 3.1 (3.00) | 3.7 3.7 3.7 3.7 3.7 3.1 (3.60) |  |
| Decoration | Crystal Flower | 2.8 3.0 3.0 3.1 3.0 3.1 (3.00) | 3.6 3.6 3.6 3.6 3.6 3.1 (3.52) |  |
| Base skin | Frost Cave | 3.1 3.0 3.1 3.4 3.3 3.3 (3.20) | 3.6 3.5 3.7 3.6 3.7 3.3 (3.57) |  |
| Base skin | Mossy Den | 3.3 3.1 3.2 3.4 3.4 3.4 (3.30) | 3.6 3.5 3.7 3.6 3.7 3.4 (3.58) |  |
| Base skin | Mammoth Bone Lodge | 3.5 3.2 3.3 3.5 3.4 3.5 (3.40) | 3.8 3.6 3.8 3.7 3.8 3.5 (3.70) |  |
| Base skin | Gilded Ziggurat | 3.5 3.3 3.2 3.5 3.4 3.5 (3.40) | 3.8 3.7 3.7 3.7 3.8 3.5 (3.70) |  |
| Base skin | Acropolis Temple | 3.5 3.3 3.2 3.5 3.4 3.5 (3.40) | 3.7 3.6 3.6 3.6 3.7 3.5 (3.62) |  |
| Base skin | Colossus Lighthouse | 3.6 3.4 3.3 3.6 3.5 3.6 (3.50) | 3.8 3.7 3.7 3.7 3.8 3.6 (3.72) | kit keeps its shipped look |
| Scene | Stone classic: crows | 2.5 2.8 2.8 3.0 2.2 3.0 (2.72) | 3.6 3.3 3.3 3.5 3.9 3.6 (3.53) |  |
| Scene | Glacier Valley: eagle, crevasses | 3.0 3.0 3.3 3.3 2.8 3.0 (3.07) | 3.6 3.4 3.4 3.5 3.8 3.6 (3.55) |  |
| Scene | Sabre Savanna: vultures | 2.5 2.8 2.8 3.0 2.2 3.0 (2.72) | 3.5 3.3 3.3 3.5 3.8 3.5 (3.48) |  |
| Scene | Aegean Harbour: gulls | 2.4 2.8 2.8 2.8 2.0 3.0 (2.63) | 3.5 3.4 3.3 3.4 3.7 3.6 (3.48) |  |
| Scene | City Siege: crows | 2.5 2.8 2.8 3.0 2.2 3.0 (2.72) | 3.5 3.3 3.3 3.5 3.8 3.6 (3.50) |  |
| Flocks | Code flocks (six ages) | 2.2 2.5 2.5 3.0 2.0 3.0 (2.53) | 3.6 3.2 3.2 3.5 3.9 3.6 (3.50) |  |

Wave mean over 35 items: 3.05 -> 3.51. Base 3.58 -> 3.77; Decoration 3.02 -> 3.47; Base skin 3.37 -> 3.65; Scene 2.77 -> 3.51; Flocks 2.53 -> 3.50. After, nothing below 3.0 in SS, MAT, SHD, OUT or READ: yes.

The decorations' mean sits under 3.5 because the three team banners (Royal Standard, Regiment Colours, Neon Banner)
and the five props whose team colour is a small zone (Hide Banner, Star Walker, Mammoth Tusks, Knight Helm, Shield
Rack) keep their shipped look plus the new shape (the brief: the lifts cost them 1.6-2.5 points of visible team), so
they gain only in SS and a little in READ.
