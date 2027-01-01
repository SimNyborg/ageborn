## PATHS-ART round 1 (4ba3b367): FIX

Reviewed `origin/paths-art` at 4ba3b367 (head 38a4fe67 adds only the READY line), diff against `origin/main-ipy06f` (merge-base fc4c6d98). Everything sits behind `LIVE_UPGRADE_PATHS` (off), and switching it off really does leave the live game unchanged except for 16 KB of code (finding 6). The gates, the draw calls and the stamp timing are good. Three things block: the troop pips do not read in a crowd, the wall courses cover every base's gate, and the turret bands look pasted on in most ages.

Captures: my own Playwright shots at 844x390 and 1280x720 from a dev server on the branch. I used the battle on `?dev=1&sig=1&paths=1` (Quick Battle, 28 troops, ranks granted through `__agebornDev.paths`) and the contact sheet `?dev=1#council/age=<age>`. For turret ranks in battle and base HP I added two local dev hooks, and I applied the one-line wall request from `docs/requests/paths-art-battleview.md`. All of that was local and is reverted; nothing of it is committed.

### Findings

**1. The troop pips do not read in a crowd (blocks).** With 28 troops on the lane, the pips are 3-4 px dots under the feet. They mix with the role rings, the support "+" badges and the hit splashes. A player cannot tell which line is ranked, or how far, without zooming in. They read only on a troop standing alone (contact sheet). With `?marks=1&mint=1` they compete for the same strip at the feet as the heal badges. On turrets the pips are fine: the plate is bigger and the turret stands still.

![28 troops, Stone, 1280x720 at DPR 2: the pips are the dot rows under the feet](paths-art/r1-crowd.webp)

*Fix:* the pips describe the class line, not the troop. Draw them once per line and side, on the foremost troop of that line only, at 1.5x scale on the dark pill (the tray's old pill, in the team colour darkened). Keep the plate 4 lu lower than the support badge so the two never overlap. A 20-troop push then shows 3-5 readable plates instead of 20 dot rows. Add a test that two troops of one line give one plate.

**2. The wall courses cover the gate on every base (blocks).** The run is fixed at "78 lu behind the gate to 20 past it". So on all eight bases the course sits across the doorway the troops come out of. The bronze and gunpowder doors, the medieval and industrial doors, the future gate and the cosmic ramp all disappear behind bricks, sandbags or plates. Healthy and damaged bases behave the same: in battle (Stone, with the request line applied) the courses stay whole while the base burns and vanish only on the collapse, which is right.

![All eight bases, no courses and Keep Walls: the course covers the gate](paths-art/r1-walls-over-gates.webp)

*Fix:* start the run at the gate's outer edge, not behind it. Use `gateLu + 6` to `gateLu + 40`, or two runs with a gap the width of the gate. Then check all eight bases on the contact sheet again. The per-base run from the base sheet meta (the report's open question) can come later.

**3. The turret bands look pasted on in most ages (blocks).** The bands are flat horizontal bars drawn across the turret's foot, straight over the baked art. They have no curve round the form, no cel shadow on the lower edge and no highlight from the light side. In gunpowder and modern they sit over the team cloth and the sandbag ring as dark and olive stripes. They read as a UI bar, not as part of the turret, and industrial is close behind. Stone (rope lashings that belong to a wooden frame) and cosmic (glowing rings that fit the plating) work. Future is acceptable. The Heavy Shot and Tar parts fit their ages and the scale is right; the tar pot and the stacked shot are the best parts of the package.

![First turret of each age at 0, I, II, III Heavy, III Tar, zoom 1.5](paths-art/r1-turrets-per-age.webp)

*Fix:* for each band, draw an ellipse segment that follows the foot's width (the measured width already exists). Shade the lower third one step darker and add a 1 px highlight on the top edge, from the same side as the sheets' key light. Use the A11 outline at the turret's outline width. In gunpowder, industrial and modern, move the band below the team cloth, or make it the cloth's own binding. Then judge all eight ages again at game scale (0.915).

**4. The tray pips overlap the faces at 667x375 with `?frame=2` (must fix before both go live, does not block this merge).** `origin/battle-frame` merges cleanly apart from `docs/decisions.md`. In that scratch merge at 667x375 the pip row sits left of the class icon, across the eyes of Bonker, Pebbler and Tuskback. At 844x340, 844x390 and 1280x720, with and without the frame, the column stays clear of the price, the icon and the face. Without the frame at 667x375 the row sits on the body, which is fine, but the dark empty sockets are hard to see there. `councilPips.spec` passes 14/14 without the frame. It injects the markup, so it cannot see this.

![667x375 with ?frame=2: the pip row across the faces](paths-art/r1-tray-frame2-667.webp)

*Fix:* with the frame on at the tightest size, put the row under the price pill instead of beside the icon. Add a `frame=2` case to `councilPips.spec` once battle-frame merges.

**5. The rank-up stamp is short and clean but weak at game scale (does not block).** Captured from a 25 fps video of the contact sheet: the pips pop at 0-80 ms, the dust at the foot fills 120-400 ms, and it is done by about 480 ms. That is short and satisfying for the pips. But the squash of the turret barely shows, the light ring is faint, and for about 250 ms the dust covers the new pips and band, the thing the player should see. Reduce motion gives a single fade of the new piece, which is right. Lite drops some dust, but the frame-to-frame change is about the same as normal.

![Rank-up stamp, 40 ms steps](paths-art/r1-stamp.webp)

*Fix:* put the dust behind the plate (zIndex below the pips and bands) and start it 60 ms later. Make the ring twice as bright. Let Lite drop all the dust, not most of it.

**6. Switch off: the look and the draw calls are unchanged, but the bundle grows (does not block).** A Quick Battle without paths on base and head production builds gave 11 draw calls a frame on both (median and p95) and the same frame time. The screenshots differ in 0.47 % of pixels (the clock and clouds), and the tray has no pips. But the live `provider` chunk grows by 14,869 bytes, `index` by 887 and the dev `page` chunk by 1,534. `councilLooks.ts` is bundled into the live battle, though nothing live calls it.

*Fix:* load `councilLooks` with a dynamic import when the content has turret paths (`hasUpgradePaths`), the way `pathsPreview` is loaded.

**7. Empty sockets on every rank-0 turret (does not block).** With the switch on, every turret carries a plate with three empty sockets even at rank 0. Four turrets per base add twelve dark rings to a lane that is already busy.

*Fix:* draw no plate at rank 0. The rank-up then adds the plate with the first pip.

### The other checks

- **Performance, every mark on** (844x390, dev build, software GL, 28 troops, 8 turrets at III, both wall courses): 44 draw calls median, 52 p95. Frame time 33.4 ms median, 50.1 ms p95. Unranked: 42 and 50, 33.3 and 50.0 ms. This matches the report's 42 draw calls; the marks cost 2 draw calls and no measurable time.
- **AI-tells pass** (`ai-tells.md` Part 8): findings 3 and 7 are the tells. The same flat band in eight palettes, and a plate drawn whether or not it says anything, would fit ten other games unchanged. The pips, the Heavy Shot and Tar parts and the Stone and cosmic looks have a reason that belongs to Ageborn. No new strings. The sound is still only a brief (`paths-sounds.md`), so the stamp is silent for now.
- **Gates:** `npm run typecheck` (both configs) exit 0. `npm run lint` exit 0. `vitest src/visuals src/render src/ui/hud tests/integrity`: 183 files, 5,884 passed, 1 skipped. `councilPips.spec` in Chromium: 14/14 (needs `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium` in this container). `npm run build`: exit 0.

### Verdict

FIX. Findings 1, 2 and 3 block. 4 must be fixed before paths and the battle frame both go live. 5, 6 and 7 are small and can land in the same round.
