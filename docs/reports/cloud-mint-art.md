# MINT-ART report: the eight Mints in Blender

Branch `mint-art`. Brief `docs/briefs/mint-art.md` (main-ipy06f).

## What was done

All eight Mints now have Blender sheets and card stills in the fort toon look. The code stand-ins are retired
(`MINT_VISUALS`: every Mint is `placeholder: false, sheet: true`), and `mintRelease.test.ts` passes with `LIVE_MINT`
flipped locally (not committed).

| Mint | Age | Building | Strikes on a payout | Idle loop | Heap |
|---|---|---|---|---|---|
| gold_sluice | Stone | split-log flume on trestles off a mossy spring rock, hide awning | the rocker cradle rocks | water and riffles down the flume, the pour and splash | nuggets in a bark tray |
| coin_press | Bronze | whitewashed mud-brick workshop, cedar roof, linen awning | the screw press platen drops on the blank | the bronze brazier burns | struck coins in a painted krater |
| penny_forge | Medieval | timber-framed forge hall on a stone floor, gable to the lane, stone chimney | the trip hammer falls on the anvil | the water wheel turns | pennies in an iron-bound strongbox |
| assay_house | Gunpowder | brick assay office, slate hip roof, dormer, cupel furnace | the great balance tips (pans hang level) | the furnace fire in its arch | ingots stacked crosswise on a counting table |
| stamp_mill | Industrial | corrugated shed under a timber headframe, brick smokestack | the three stamps drop on the mortar box | the steam engine's flywheel turns | ore in a mine tub on a stub of rail |
| bank_vault | Modern | concrete bank, round columns, pediment, round vault door | the vault wheel spins | a security camera pans (plus the roof flag) | bullion on a steel vault trolley |
| gold_printer | Future | white printer pod with a team band, a print bay | the nozzle crosses the bed, the tray shoots out with a gold chip | a scan ring rides the pod | printed hex chips in a dispenser rack |
| ore_crane | Cosmic | a comet chunk in star-white clamps on a void dais, under a gantry | the drill plunges and spins | the gold veins pulse | ore floating in a gravity cradle |

Files:

- `art/blender/world/mints.py` (new): one builder for all eight, `--only`, `--install`, card stills.
- `public/art/forts/<age>/<id>.{png,json,hd.png,hd.json,portrait.png,portrait_team.png}` for the eight.
- `src/visuals/forts.ts`: `MINT_VISUALS.sheet`, `mintSheetOf`, sheet Mints get the fort atlas def.
- `src/visuals/fortViews/mintFortView.ts`: plays the sheet layers (flag, back idle/work, body, front work/idle, heap,
  shutter, flash, scaffold; rubble behind), with the same states as before: scaffold reveal, wind-up and strike from
  `nextPayoutInMs`, heap stages from the purse, crumble frames from HP, hit flash and decay tint, shutter on close,
  rubble on collapse, idle stopped under reduce motion. The code drawing stays as the fallback while a sheet loads.
- `src/visuals/test/mint.test.ts` (updated) and `mintSheets.test.ts` (new, 8 tests): installed sheets and stills,
  clips and meta, manifest routing, the view on a registered sheet, and the provider passing the sheet.
- `src/visuals/portraitPreviews.gen.ts` and the preview webps, regenerated.
- **Outside my paths:** `src/visuals/provider.ts` (about ten lines, its own commit `df4aac85`), see
  `docs/requests/mint-art-provider.md`. Without it the view cannot reach the fort atlas. Accept it or drop it and apply
  your own version.

## Decisions

In `docs/decisions.md` ("MINT-ART: the eight Mints in Blender"). In short: one sheet contract for all eight, the sim
keeps all timing, sheet Mints use atlas defs, gold stays a yellow accent in an age-specific container, team zones face
the camera, and the Ore Crane draws its comet in the idle layer so the outline runs round the rock.

## Measurements

- Render: 25-45 s per Mint (`bpy` 5.0.1, CPU). Sheet sizes: HD 56-84 KB, 1x 16-27 KB per Mint (all eight: 581 KB HD,
  182 KB 1x, plus stills). Width 82-94 lu (the widthLu in the meta), drawn height up to about 75 lu with the outline,
  under the 88 lu def height.
- Portrait preview sheet: 355 cells, 462 KB base webp.
- `mintRelease.test.ts` with `LIVE_MINT = true` (local, reverted): 3/3 pass.
- Tests: mint, mintSheets, mintRelease, forts, manifest, atlasHd, worldHd, lazyArt, portraitPreviews (both): pass.
- Full vitest suite: 621 files passed, 1 skipped; 11961 tests passed. The only red was
  `tests/integrity/portraitPreviews.test.ts`, because I re-packed the previews while the suite was running; alone
  afterwards it passes (and again after merging main-ipy06f). `npm run build`: passes.
- typecheck clean; eslint clean on `src/visuals`.

## Screenshots

`docs/reports/cloud-mint-art/`:

- `dev-mint-1280.jpg`: `?dev=1#mint`, all eight through scaffold, full, paying, half, last, hit, crumble, collapse and
  close, with the card stills (the close column is caught in its fade).
- `battle-844x390-modern.jpg`: `?dev=1&game=1&mint=1`, the Bank Vault between the pillbox and the sandbag bunker.
- `battle-zoom-medieval.jpg`: the Penny Forge at game scale between the longbow tower and the shield barricade.

Every Mint was checked in a real battle (`?dev=1&game=1&mint=1`, the age's tower, Mint and wall placed with
`devPlaceFort`) at 1280x720 and 844x390, and on a lane board with its wall and tower and the mirrored orange Mint.

## AI-tells pass (ai-tells.md Part 8)

1. Specific, not average: each Mint is a money-making machine of its own age (sluice, screw press, trip hammer, assay
   balance, stamp battery, vault door, printer, comet drill). None is a gold-coin icon, and each heap sits in a
   different container.
2. Seen in its set: every Mint was checked beside its age's wall and tower in a battle and on the dev sheet.
3. No residue: all eight `placeholder` flags are false only because a sheet replaced the stand-in, and the release test
   passes with the switch on.
4. One measured look: the fort toon pipeline, outline v4, the world shade, the age palettes from `forts_<age>.py`.
5. Detail with a purpose: the detail sits on the moving machine and the heap; walls stay quiet.
6. Things work: the frames are joined, the balance pans hang level, the hammer and stamps strike their anvils. No
   baked text or invented glyphs; the signs carry an ingot or nugget device. Glow only marks fire, furnaces, lamps,
   the scan ring and the ore.

## Not done and risks

- (Round 0) The Mint's hit flash used the body texture only. Fixed in round 1: every layer flashes.
- The dev battle places three forts on adjacent pads, which is tighter than real play. Real spacing was not checked
  in a played match with `LIVE_MINT` on.
- `teamCoverage` in the pipeline report flags every frame; that unit metric does not apply to forts.
- No Samurai Mint, as the brief says.

## Questions

1. Is the provider change (`docs/requests/mint-art-provider.md`) acceptable as is?

## Summary

The eight Mints are Blender buildings of their own ages, each with a machine that strikes on a payout, a small idle loop
the sim does not time, an age-specific gold heap, crumble stages, scaffold, shutter and rubble, and card stills. The
view plays the sheets with the same states as before, and nothing in the sim, content or saves changed. One small
change outside my paths (the provider) is waiting for its owner's decision.

## Round 1 (answer to the FIX on 4ae58952)

All of findings 1-8 and both minor items 9a and 9b are done. Every Mint was rebuilt in `mints.py`, re-rendered,
installed with new card stills, and the portrait preview sheets were regenerated.

### What changed, by finding

1. **Readability.** Each Mint is now one tall mass with one roof line, plus its machine, and the small props are gone.
   - Coin Press: a cedar gable roof over a lime pediment with a gold boss.
   - Penny Forge: chimney-led, with the water wheel raised on a race above the plate.
   - Assay House: a clear slate hip roof and a large frontal balance hung over the door.
   - Stamp Mill: a tall headframe, with the flywheel raised on an engine bed.
   - Each heap is gold-filled and sits on the lane-facing front edge, in the 46-52° gold band.
2. **Size.** The building (`widthLu`) is 64-74 lu, against 82-94 lu before. The drawn height, flag included, is 77-86 lu.
   In the battle each Mint now stands clear of its tower and wall.
3. **Scaffold.** The scaffold has its own container outside the reveal mask. A test checks that nothing above it is
   masked.
4. **Motion.** Strikes and idles are bigger (table below):
   - Penny Forge's helve winds up through 24-48° before it drops on the anvil.
   - The stamps lift 15-16 lu and drop.
   - The Bank Vault's wheel winds the bolts back, then the door swings open on its hinge with gold light behind it.
   - The Ore Crane's drill winds up, plunges and throws a crown of gold chips.
   - New idles: the sluice water and spray, a brazier that flares, smoke rolling off the assay flue, a camera that
     sweeps ±30° with a blinking tally light, and ore veins that pulse from dark ochre to glowing gold.
5. **Crumble.** From stage 2 the idle stops. The machine, the idle part and the heap darken (×0.86, or ×0.78 at stage
   3) and lean (0.045 rad, or 0.075 rad at stage 3). Tested.
6. **Shutters.** Each age closes with its own device:
   - Stone: a lashed hide with crossed ropes, stakes and a stone.
   - Bronze: two bronze-banded cedar door leaves.
   - Medieval: plank shutters with iron straps and a bar.
   - Gunpowder: barred iron shutters over the door, the window and the furnace arch.
   - Industrial: a corrugated roller door with its roll box and a chained bar.
   - Modern: the steel roller shutter, unchanged.
   - Future: the white blast panel, unchanged.
   - Cosmic: the star-white petals, unchanged.
7. **Card stills.** The still is now framed tightly on the silhouette (4% margin, centred). The Mints are taller than
   wide now, so the building fills the square's height and about 85-90% of its width. Checked at 92 px
   (`cloud-mint-art/r1-portraits-92.png`, base layer only, without the team tint).
8. **Flag and team colour.** All eight fly the fort flag clip. Team colour also sits on doors, curtains, bands, signs
   or banners, on two or more parts of each Mint. The Stone awning is smaller: Gold Sluice's team share fell from about
   16% to 4%.
9. **Minor items.**
   - (a) Each of body, work, idle and heap has its own add-blend flash sprite. Tested.
   - (b) A sheet that arrives after the stand-in has drawn fades in over 150 ms (`SWAP_MS`), and the stand-in fades
     out. Tested.

### Pixel-change table

This uses the reviewer's metric: the share of body pixels that change by more than 40/255 between two HD frames.

- Strike: work frame 0 against frame 4.
- Wind-up: frame 0 against frame 3.
- Idle: the largest change against idle frame 0 in the loop, with the change between neighbouring frames in brackets.
- Heap: heap 0 against heap 4.
- Gold: the gold-band pixels of the full building as a share of its pixels. This is a strict colour count, so shaded
  gold is not counted.

| Mint | widthLu before → now | Drawn w × h (lu) | Strike before → now | Wind-up | Idle before → now | Heap 0→4 | Gold | Team | Flag |
|---|---|---|---|---|---|---|---|---|---|
| gold_sluice | 84.6 → 64.2 | 69.5 × 84.1 | 6.5% → 7.1% | 6.9% | 1.8% → 3.2% (3.1%) | 8.9% | 4.6% | 4.2% | yes |
| coin_press | 85.0 → 72.4 | 77.6 × 78.0 | 6.4% → 5.4% | 9.0% | 1.6% → 2.9% (2.9%) | 8.1% | 4.1% | 4.8% | yes |
| penny_forge | 91.5 → 74.4 | 82.5 × 80.5 | 2.3% → 4.9% | 6.2% | 4.1% → 5.1% (3.3%) | 6.6% | 2.7% | 3.1% | yes |
| assay_house | 89.8 → 65.9 | 73.2 × 84.6 | 9.1% → 14.7% | 14.3% | 0.8% → 6.3% (6.0%) | 6.1% | 3.2% | 4.5% | yes |
| stamp_mill | 94.3 → 70.7 | 76.0 × 85.8 | 2.4% → 6.4% | 9.6% | 1.8% → 2.3% (2.3%) | 5.4% | 2.8% | 6.1% | yes |
| bank_vault | 88.2 → 72.0 | 77.2 × 78.9 | 1.6% → 10.9% | 0% → 3.2% | 0.7% → 3.5% (2.1%) | 6.9% | 3.0% | 5.9% | yes |
| gold_printer | 85.8 → 69.9 | 75.2 × 77.2 | 5.2% → 7.0% | 3.0% | 13.9% → 10.0% (13.8%) | 7.6% | 4.4% | 9.4% | yes |
| ore_crane | 82.1 → 69.9 | 78.0 × 83.7 | 2.1% → 9.3% | 6.9% | 0.9% → 3.1% (2.4%) | 4.4% | 2.0% | 4.5% | yes |

The drawn width includes the outline and the heap. Mint pads are 70 lu apart, and in the battle captures no Mint
touches its tower or wall.

### Captures (base row over head row)

Base is origin/main-ipy06f with the code stand-ins, and head is this branch. Each capture places the age's tower, Mint
and wall on both sides of a quick battle (`?dev=1&game=1&mint=1`, `devPlaceFort`).

- `cloud-mint-art/r1-zoom-stone-gunpowder.jpg` and `r1-zoom-industrial-cosmic.jpg`: 1280x720 at DPR 2, cropped to the
  player's tower, Mint and wall.
- `cloud-mint-art/r1-phone-stone-gunpowder.jpg` and `r1-phone-industrial-cosmic.jpg`: 844x390, the same crop.
- `cloud-mint-art/r1-portraits-92.png`: the eight card stills at 92 px.

### What I did not reach, and my own critique

- **Gold share.** The heap area (heap 0 → 4) is 4-9% of the building, and strict gold-band pixels are 2-5%. That is
  short of the 15-20% the review asked for. I made the heaps larger and warmer, and I moved them to the lane-front
  corner. I stopped there because a bigger heap began to hide the machine, which is the other half of finding 1, or to
  read as a separate prop. If the reviewer wants the full 15-20%, the next step is the heap scale alone. That is a
  number per Mint in `mints.py` and needs no rebuild of the rest.
- **Two idles under 3% between neighbouring frames.** Coin Press is at 2.9%, and Stamp Mill at 2.3%. Stamp Mill was
  not in finding 4's idle list, and its flywheel turns a full round per loop, which reads clearly in motion. Bank
  Vault, Ore Crane and Gold Sluice are above 3% over the loop but at 2.1-3.1% between neighbouring frames, because
  their loops are smooth.
- **The stand-ins still read faster at a glance in places.** The code stand-ins are flat, bright houses. The Blender
  Mints carry more detail and the age palettes, which are darker in Medieval to Industrial. They match the walls and
  towers beside them, but at phone size the Assay House and the Stamp Mill read a little busier than the stand-ins
  did.

### Gates (round 1)

- `npm run typecheck`: clean.
- `npx eslint src/visuals`: clean.
- mint, mintSheets, forts, atlasHd, worldHd, lazyArt and `tests/integrity/portraitPreviews`: 7 files, 99 tests pass.
- mintRelease with `LIVE_MINT = true` locally: 3/3 pass. The switch was reverted, and `src/content` is unchanged.
- No SIM_VERSION, golden, content hash or save change.
- Full `npx vitest run` after merging origin/main-ipy06f: 630 files pass and 1 is skipped (12,078 tests pass and 3
  are skipped).
- `npm run build`: passes.

READY FOR REVIEW 45b1f6bf

## Round 2 (answer to the FIX on fb714e0a)

### Finding 1: the code plank no longer drops over a sheet Mint

`close()` shows the code shutter only when the Mint has no sheet, and `update()` animates it only in that case. A sheet
Mint therefore closes with its own age shutter alone. The stand-in still drops its plank as before.

Two tests are new in `mintSheets.test.ts`:
- "closes with the sheet's own shutter only": the code shutter stays invisible at every 16 ms step through the drop
  and the fade (1.4 s), and the sheet's shutter shows.
- "still drops the code plank shutter on the stand-in".

The first test is red on the old code.

### Nit 2: a view made crumbled starts on its crumbled body

The first pose now shows the body frame for the pose's crumble stage. On the stand-in it draws the cracks. The test
"starts on its crumbled body when the view is made mid-match at low HP" is red on the old code.

### Nits 3 and 4 (taken)

- **Gold Sluice:** six spray droplets instead of four, larger and rising further, plus a splash crown that swells and
  sinks where the fall lands.
- **Ore Crane:** the veins pulse further, from thin dark ochre to thick glowing gold with brighter highlights. The
  gravity cradle's ore is matte gold now, so it no longer reads as ochre.
- **Assay House:** the ingots are about 20% larger in every direction.
- **Bank Vault:** its idle is unchanged. The camera sweep changes 3.5% over the loop.

| Mint | Strike | Idle before → now (neighbouring frames) | Heap 0→4 | Gold |
|---|---|---|---|---|
| gold_sluice | 6.5% | 3.2% → 4.8% (4.6%) | 8.9% | 4.6% |
| assay_house | 14.5% | 6.3% → 6.2% (6.0%) | 6.1% → 7.9% | 3.2% → 3.9% |
| ore_crane | 9.3% | 3.1% → 4.4% (3.1%) | 4.4% → 5.0% | 2.0% → 2.3% |

These use my count from round 1: changed pixels over the body's own pixels. The reviewer's area count is lower.

Only these three Mints were re-rendered and installed, and the portrait previews were regenerated.

### Captures (before over after)

Before is origin/mint-art at fb714e0a, and after is this branch. Each Mint pays its last coin in a quick battle and
closes (`close.js`: `mintLeft = 1`).

- `cloud-mint-art/r3-close-shutter-1280.webp`: 1280x720 at DPR 2, all eight ages, the frame where the shutter is
  down. Before, the brown plank lies across every Mint, including the steel vault, the white pod and the gantry. After,
  only the age's own shutter shows: the hide, the door leaves, the plank shutters, the iron shutters, the roller door,
  the steel roller, the blast panel and the petals.
- `cloud-mint-art/r3-close-shutter-844.webp`: 844x390, the same.

### Gates (round 2)

- `npm run typecheck`: clean.
- `npx eslint src/visuals`: clean.
- mint, mintSheets, forts, atlasHd, worldHd, lazyArt and `tests/integrity/portraitPreviews`: 7 files, 102 tests pass.
- mintRelease with `LIVE_MINT = true` locally: 3/3 pass. The switch was reverted.
- No SIM_VERSION, golden, content hash or save change. `src/content` is untouched.
- After merging origin/main-ipy06f again, typecheck, lint and the 7 Mint test files (102 tests) pass again.

READY FOR REVIEW 7988c27b

## Round 4 (answer to the FIX on 7988c27b)

origin/main-ipy06f (d3123d0c) was merged once, before the fix. It will not be merged again unless asked.

### The flag past crumbleMax

`attach()` reads `flag.crumbleMax` from the sheet meta (default 2). `poseSheet()` shows the flag only while the Mint is
built and its crumble stage is at or below that value, and keeps it through the collapse, as `atlasFortView.ts`
does.

One detail mattered: `showFrame()` sets the layer visible, so the visibility is set after the frame. The test fixture
now carries a six-frame flag clip and the meta flag, like the real sheets.

Two tests are new in `mintSheets.test.ts`:
- "lowers its flag past the sheet meta crumbleMax, as every fort does, and keeps it through the fall": the flag shows
  at stages 0 and 2, stays hidden at stage 3 over ten frames, and shows again on the collapse.
- "starts with its flag down when the view is made at crumble stage 3".

Both tests are red on the round 3 code.

### Captures (before over after)

Before is origin/mint-art at 3f8d3d61, and after is this branch. The scene is a stage-3 Mint next to a stage-3 tower
(both at 8% HP; fort stage 3 is HP at or below 12%), in stone, industrial, modern, future and cosmic.

- `cloud-mint-art/r4-flag-stage3-1280.webp`: 1280x720 at DPR 2.
- `cloud-mint-art/r4-flag-stage3-844.webp`: 844x390.

Before, the Mint's flag hangs over its ruin while the tower's flag is already down. After, both are down.

### Gates (round 4)

- `npm run typecheck` (tsconfig.json and tsconfig.node.json): clean.
- `npx eslint src/visuals`: clean.
- mint, mintSheets, forts, atlasHd, worldHd, lazyArt and `tests/integrity/portraitPreviews`: 104 tests pass.
- `npm run build`: OK.
- No art, content, SIM_VERSION, golden or save change.

READY FOR REVIEW c4e65dcd

