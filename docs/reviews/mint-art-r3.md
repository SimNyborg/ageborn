## MINT-ART round 3 (3f8d3d61): FIX

Reviewed `origin/mint-art` at 3f8d3d61 (READY FOR REVIEW 7988c27b; 3f8d3d61 adds only the report) against its merge-base 7e9d507a with `origin/main-ipy06f`, by cloud reviewer REV-MINT-ART. Same method as round 2: production builds of base and head, a sandbox battle per age at 1280x720 and 844x390 with the age's tower, Mint and wall, `?dev=1#mint`, and HD frame metrics. Base row over head row.

### Summary

Both round 2 items are fixed and properly tested. The code plank no longer shows at any point of the close; only each age's own shutter drops. A view made while already crumbled starts on its crumbled body. When I reverted each fix locally, its test went red. The nits are answered as well: the Sluice spray and the vein pulse now read in motion, the Assay ingots are clearly gold at 1280x720, and the Ore Crane's gold flecks are brighter.

One small defect remains, and it is a FIX because it is visible in every match where a Mint is hit hard. The Mint view ignores the flag's `crumbleMax`, so its team flag keeps waving over the ruin at crumble stage 3. Every other fort hides its flag at that stage. It is a few lines plus a test.

### Findings

1. **The Mint's flag ignores `crumbleMax` and waves over the stage-3 ruin.** Where: `src/visuals/fortViews/mintFortView.ts`. `poseSheet()` plays `sa.flag` on every frame and nothing ever sets its visibility, although every Mint sheet's meta carries `flag: { crumbleMax: 2, z: 'back' }`. `atlasFortView.ts` (around line 1000) shows the flag only while `built && crumble <= crumbleMax` (and during the collapse). At stage 3 the Mint body is a low ruin (36-60% of its pixels change from stage 0), so the flag hangs in the air above it. This is most visible on the Stamp Mill, Gold Printer and Ore Crane, whose flag poles stand on parts that fall at stage 2. Why: it is an impossible structure (ai-tells Part 8) and a break from the fort convention, seen every time a Mint is brought low before it falls. Fix: read `meta.flag.crumbleMax` (default 2) in `attach()` and set `sa.flag.c.visible = this.built && this.crumble <= crumbleMax` in `poseSheet()`, keeping it through the collapse as the atlas view does. Add a test to `mintSheets.test.ts` that the flag is visible at crumble 2 and hidden at crumble 3.

### Round 2 items: status

1. **The code shutter on a sheet Mint: done.** `close()` now shows the code plank only when there is no sheet, and `update()` animates it only then. On `?dev=1#mint` the close column shows each age's own shutter at five moments of the loop (`r3-close-shutter.webp`): hide and ropes, door leaves, plank shutters, iron shutters, roller door, steel roller, white panel and petals, with no code plank anywhere. The new test steps the whole close (1.4 s) and checks the code shutter on every frame. With `this.shutter.visible = true` put back, the test goes red ("closes with the sheet's own shutter only..."). The stand-in still drops its plank (a second test).
2. **A view made while crumbled: done.** The first pose shows the crumbled body. The crumble column on `?dev=1#mint` now shows the stage-2 body with the machine and heap darkened and leaning (`r3-crumble-stage2.webp`). With the fix reverted, "starts on its crumbled body when the view is made mid-match at low HP" goes red.
3. **Idle loops: done.** Gold Sluice is 4.6% at most over the loop and 3.6% between neighbouring frames (2.8% in round 2). Ore Crane is 4.3% at most (2.8% in round 2). Ore Crane and Bank Vault still drop under 1% between two neighbouring frames, which is fine for a smooth loop.
4. **Gold: done as far as it matters.** Assay House's strict gold share went from 2.7% to 3.5% and its heap is 17% of the body. At 1280x720 the ingots read as gold at once, and at 844x390 they read as a gold accent. The Ore Crane's heap and veins are brighter. Its strict gold-band count is still 0.4% (the gold is warm ochre), but at game scale the flecks read as gold against the purple ground (`r3-nits-sluice-assay-crane.webp`). Not blocking.

### Gates, parity, weight

- **Scope:** against 7e9d507a only the allowed paths changed: `mints.py`, the eight Mints' files, `forts.ts`, `mintFortView.ts`, the mint tests, `portraitPreviews.gen.ts` and its webps, the report and its images, the decisions append, and the announced `provider.ts` change with its request. `src/content` and `src/sim` are unchanged, `LIVE_MINT = false`, and no other fort sheet changed.
- **Gates on head:** `npm run typecheck` (`tsconfig.json` and `tsconfig.node.json`) exits 0; `npx eslint src/visuals` exits 0. Mint, mintSheets, mintRelease, forts, atlasHd, worldHd, lazyArt, manifest, `tests/integrity` and `src/content`: 70 files, 2001 tests pass. `npm run build` passes on base and head.
- **Release gate:** with `LIVE_MINT = true` locally, `mintRelease.test.ts` passes 3/3. Reverted; nothing committed.
- **Weight:** the round 2 changes are re-renders of three Mints, a few KB either way. The preview sheet is 463,932 bytes. I did not re-run the memory test, because nothing in the view's lifetime handling changed since round 2's flat run.

### Images (`docs/reviews/mint-art/`)

- `r3-close-shutter.webp`: the close, base code plank, then head fading, then head just closed.
- `r3-crumble-stage2.webp`: crumble stage 2, base over head.
- `r3-nits-sluice-assay-crane.webp`: Stone, Gunpowder and Cosmic beside their towers at 1280x720 (DPR 2 crop) and at 844x390, base over head.

### To pass round 4

Fix finding 1 with its test. Nothing else is open.
