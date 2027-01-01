## MINT-ART round 4 (c4e65dcd): PASS

Reviewed `origin/mint-art` at c4e65dcd (head 94974f7f adds only the report and decisions), merge-base with `main-ipy06f` d3123d0c. Round 3's one finding is fixed; nothing new found. LIVE_MINT stays false.

### The flag (round 3 finding): fixed

`poseSheet()` in `mintFortView.ts` now sets `sa.flag.c.visible = (this.built && this.crumble <= sa.flagCrumbleMax) || this.collapseT >= 0`, where `flagCrumbleMax` comes from the sheet meta's `flag.crumbleMax` (default 2). That is the same rule as `atlasFortView.ts` (`const on = this.built && this.crumble <= fc; visible = on || collapseT >= 0`): up through stage 2, down at stage 3, kept through the fall.

Two new tests in `mintSheets.test.ts` cover it: the flag is up at stages 0 and 2, down for ten frames at stage 3, back for the collapse; and a view made at stage 3 starts with the flag down. Replacing the new visibility line locally turned both red (2 failed, 15 passed); restored afterwards.

### At game scale

Sandbox battle, every age, player side: the age's tower at 8% HP (stage 3), a Mint at 8% (stage 3) and a Mint at 25% (stage 2), paused after the sheets loaded. HP was set through a local, uncommitted `hpBp` option on `devPlaceFort` (reverted). Fort crumble stages use `fortCrumble()` (stage 3 at 12% or less).

![Stage-3 tower, stage-3 Mint, stage-2 Mint in every age; top row 1280x720, bottom row 844x390](mint-art/r4-stage3-flag.webp)

In all eight ages at both sizes the stage-3 Mint has lost its flag exactly as the stage-3 tower beside it has, and the stage-2 Mint still flies one. The stage-3 Mint reads as a broken, darkened machine next to the ruined tower.

### Gates (c4e65dcd tree at 94974f7f)

- Scope: changes since the merge-base stay inside the package's paths plus the already announced `src/visuals/provider.ts` request.
- `src/content/raw/mint/index.ts`: `LIVE_MINT = false`.
- `npm run typecheck` (both tsconfig.json and tsconfig.node.json): exit 0.
- `npm run lint`: exit 0.
- Tests: mint, mintSheets, forts, `tests/integrity`, `src/content`: 65 files, 1302 passed, 1 skipped. `mintRelease` with LIVE_MINT flipped locally: 3/3 (reverted).
- `npm run build`: exit 0.

### Verdict

PASS. The Mint art is ready to merge behind the flag; turning LIVE_MINT on is a separate owner decision.
