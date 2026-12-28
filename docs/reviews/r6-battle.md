## R6 BATTLE (4acc4b59): SHIP

Reviewer: R6-BATTLE (battle look and motion). Base: R5, `origin/main` at 81a8eb12. Candidate: `main-ipy06f` at
4acc4b59 (the branch tip 2760c390 adds one feedback doc only). Date: 2026-12-28.

## Summary

Nothing in battle look and motion blocks R6. I played and stepped through deaths, hits and walks frame by frame in
production builds of both trees, for every unit whose sheet changed and for a set of unchanged Medieval and Gunpowder
units that the new death-fling code also touches. The new deaths read better than R5: bodies stay down in their
stagger, then fall, and the throw arc lands on the sheet's own contact. I saw no sliding, popping, flicker, early
vanish, hanging corpse, edge cut-off or scale drift. The battle HUD is pixel-for-pixel the same layout as R5 at
844x390, 667x375 and 1280x720. All 272 Album portraits render, none blank, wrong or stretched, and the Album does not
leak over two full passes. Frame time is unchanged.

One minor finding, which R5 already had: the Card Album forgets the player's place after a Card detail (finding 1).

## Checks I ran

Setup: `npm ci`, two worktrees (81a8eb12 and 4acc4b59), `vite build` of each (base `/ageborn/`), `vite preview` on two
ports, Playwright's preinstalled Chromium. Person-facing shots at device scale 2.

1. **Deaths, hits and walks at game scale, base vs head.** The production build's sandbox page
   (`?dev=1&stage=1&source=real&art=procedural#sandbox`, real sim, real atlas art, real battle view) in its
   frame-exact mode (`manual(true)`, `step(33)`), 844x390. For each case: lane cleared, the unit spawned for the
   player, ranged and cannon killers spawned for the foe (Rail Gunners and a Bronze Cannon, so both heavy-blow throws
   and normal crumples happen), the camera held on the unit, the killers' sprites hidden from the frame (render only)
   so the death is not covered, and a 220x145 crop taken every frame from the blow until the view is removed (about
   100 frames, 3.3 s), plus walk frames before contact. 26 cases per build:
   - every changed sheet: Cave Bear, Drum Shaman (melee and ranged kill), Elk Chieftain and Aurora Elk, Mammoth
     Matriarch and Frost Matriarch, Rockfall Shaman, Sabertooth and Fossil Sabertooth, Amazon Rider, Bronze Colossus
     and Obsidian Colossus, Cretan Archer, Hydra, Minotaur, Wooden Horse (the Legion sheet is a signature unit, off in
     R6, so the live content cannot spawn it);
   - unchanged sheets the death-fling code reaches: Footman, Longbowman, Destrier Knight, Fusilier, Grenadier,
     Cuirassier, Hoplite, Bonker, War Elephant.

   Result: no defect. The death lasts the same number of frames in both builds for every unit (87-115 frames), the body
   lies, sinks and fades on time (no early vanish, no corpse left behind), the largest frame-to-frame jump of the body
   is 12 px (Obsidian Colossus, identical in R5), and walks show the same gait with planted feet. Differences are the
   intended ones: the settle back in depth now waits for the fall (Cave Bear, Elk, Mammoth stay in place through
   their stagger instead of gliding back upright), the throw lifts less on a short arc, the Cretan Archer now falls
   forward and its dust and KO stars moved to the front with it (sheet meta `fx.offsetLu` -28.5 to +29), and the
   Wooden Horse tips over without R5's smoke cloud covering it.
   Sheets: [Stone](r6-battle/deaths-stone-base-vs-head.webp), [Bronze](r6-battle/deaths-bronze-base-vs-head.webp),
   [Medieval and Gunpowder](r6-battle/deaths-medieval-gunpowder-base-vs-head.webp) (every third frame, base row above
   head row).
2. **Sheet edges and scale.** For all 34 changed sheet JSONs (SD and HD, skins included): no frame's trimmed box
   touches its cell edge in either build (so nothing is cut off at a sheet edge), and `heightLu`, `widthLu`,
   `pxPerLu`, `feetPx` and `facing` are unchanged, so no unit changed size or foot point next to its neighbours.
3. **Real battles in many ages.** The live game route with the dev autopilot (`?dev=1&autopilot=1&quick=full`), fast
   forward in 600-tick steps with both bases kept full so the war ran on: Stone, Bronze, Medieval, Gunpowder,
   Industrial, Modern and Future, 844x390 at scale 2, base and head side by side at the same ticks. Also
   `quick=short` at 667x375 and 1280x720. No console errors, no failed requests in any run. Battle look matches R5
   apart from the deaths above ([844x390, Stone and Bronze](r6-battle/battle-844x390-base-left-head-right.webp)).
4. **HUD unchanged.** The bounding boxes of every `[data-testid^="hud"]` element (69 at 667x375) are identical
   between base and head at 844x390, 667x375 and 1280x720. Screenshots agree
   ([667x375](r6-battle/hud-667x375-base-left-head-right.webp)). The only HUD source change is a test hook
   (`data-tile=""` on tray cards in `src/ui/hud/Tray.tsx`), which no CSS or script reads.
5. **Card Album portraits.** A profile owning every unit and turret card; the Album at 844x390, scale 2, scrolled top
   to bottom in 250 px steps (34 screens), each visible tile checked in the page: 272 tiles, every one has its
   portrait image loaded, no portrait under 11% opaque pixels (the lowest are the missing powers' silhouettes, as
   designed), no two cards share an image, no image drawn at the wrong aspect. The portrait images match R5's for every card
   (same data length and same ending of the PNG data) ([head, Stone to Medieval](r6-battle/album-head-stone-to-medieval.webp)). Card detail opens
   with its portrait and stage for Cave Bear, Mammoth Matriarch, Wooden Horse, Cretan Archer, Bronze Colossus and Elk
   Chieftain ([base left, head right](r6-battle/card-detail-base-left-head-right.webp)).
6. **Album stall and leak.** Two full scroll passes with garbage collection forced before each reading
   (`--js-flags=--expose-gc`): used JS heap 114.2, 116.3, 116.4 MB on head (R5: 113.8, 116.6, 116.8); images 275 and
   DOM nodes 8,815 throughout. No growth on the second pass, so no leak. Long tasks: 3 over 200 ms on head, 1 on R5,
   all on the first opening and first pass (portraits drawn up front); a pass takes 17-24 s in both builds. No stall.
7. **Frame time.** Real Standard battle with the autopilot, 844x390 at scale 1, 180 s per run measured by
   `requestAnimationFrame`, two runs per build alternated (this container renders WebGL in software, so absolute
   numbers are far from a phone's; the comparison is what counts):

   | Run | Frames | Mean ms | Median ms | p95 ms | p99 ms | CPU ms per frame |
   |---|---|---|---|---|---|---|
   | R5 run 1 | 7,207 | 25.0 | 16.7 | 50.0 | 50.1 | 25.0 |
   | R5 run 2 | 7,049 | 25.6 | 16.7 | 50.0 | 50.1 | 25.5 |
   | R6 run 1 | 7,335 | 24.6 | 16.7 | 50.0 | 50.1 | 24.5 |
   | R6 run 2 | 7,179 | 25.1 | 16.7 | 50.0 | 50.1 | 25.1 |

   No difference. A first, unpaired pilot run of head gave a 33.2 ms median and 26.9 ms mean; the four paired runs
   above did not repeat it, so I read it as noise on this shared machine.

## Findings

1. **Minor (already in R5): the Card Album forgets the player's place after a Card detail.**
   - What: open a card from the Album, press Back. The Album comes back scrolled to the top (both builds). If the
     player reached the Album by Progress > Feats > Cards, Back also lands on the Feats tab, not Cards
     ([screenshot](r6-battle/album-back-from-detail-lands-on-feats.webp)).
   - Where: `src/ui/screens/collection/CollectionScreen.tsx` line 177 keeps the tab in local state
     (`useState(p.route.tab ?? 'cards')`), so a remount after Back starts from the route's tab; the Album's scroll
     position is not kept anywhere.
   - Why it matters: with 272 cards, a player browsing Bronze or Cosmic loses their place on every card they open.
     R6 removed Progress's Card Album row, so the Feats path is now one of two ways in (the other, Army > Album,
     keeps the Cards tab). Not a blocker: nothing is lost and the way back works.
   - How I saw it: Playwright, 6 cards opened from scroll positions 110-1,708 px; after Back the scroll was 0 every
     time, in R5 and R6; on the Feats path the tab was Feats every time, in both.
   - Fix: on a tab change, `router.replace({ ...p.route, tab })` instead of only `setTab`, so Back restores the tab;
     keep the Album's `scrollTop` per tab with the route (or in a small module-level map keyed by tab and filters) and
     restore it after the Album's first measuring pass on mount.

No major findings. No AI-tells problems in my dimension: the changed deaths are specific to each body (the archer's
forward fall, the horse's tip onto its wheels, the beasts' kneel then fall), and nothing new is placeholder art.

## Not covered

- Real phone GPUs: frame time was measured with software WebGL; it shows no regression, not phone-level numbers.
- Sound: no audio output here. The death cues were not part of this change.
- WebKit: all checks ran in Chromium only.
