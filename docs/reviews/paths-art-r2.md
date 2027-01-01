## PATHS-ART round 2 (6a9f4201): FIX

Reviewed `origin/paths-art` at 6a9f4201 (head fe30db14 adds the READY line) against round 1's seven findings and the rulings in `docs/feedback/paths-art.md`. Five of the seven are fixed: the doors, the bands, nothing at rank 0, the stamp and the lazy chunks. Finding 4 (the tray with the new frame) waits for battle-frame, as ruled. The one blocker left is the troop plate: it works on desktop but not on a phone, where the ground meets the tray.

Captures were my own, from a dev server on the branch: Quick Battle on `?dev=1&sig=1&paths=1` with 28 troops and three ranked lines a side (Infantry III, Ranged II, Heavy I), plus `?dev=1#council/sheet=bases&crumble` and `sheet=turrets`. For turret ranks in battle I added a local dev hook, and for the walls in battle the one line from `docs/requests/paths-art-battleview.md`. Both are reverted and nothing is committed.

### Findings, most severe first

**1. The plate under the leader's feet does not work on a phone (blocks).** At 1280x720 it works. Each ranked line shows one plate at the front, and the pip count (3, 2, 1) reads at a glance in both team colours. What a newcomer cannot tell is which line a plate belongs to, because the plate sits under one troop among many. At 844x390 the ground is 12 px above the tray, so the front-row plates land on the tray's top edge. Blue III sits half under the "Beats Heavy" tag, and the other plates are cut by the tray or hidden behind it. This is what you found in `p3r2-crowd-phone.jpg`. A smaller pill would not fix it, because the collision comes from where the plate is, not how big it is.

![844x390: the plates on the tray's edge, blue III under the Beats Heavy tag](paths-art/r2-crowd-844.webp)
![1280x720: one plate per ranked line, the counts read](paths-art/r2-crowd-1280.webp)

*Fix:* take your own side's plates off the lane. Your own ranks already stand on the tray's cards, one per line and with the line's face, which answers "which line" better than any plate on the field. Mark only the enemy's ranked lines: one plate above the enemy leader's head, at the left end of its HP bar row, 1.2x, same pill and same carrier rule (40 lu lead, 160 ms fade). The head zone never meets the tray on any layout. The enemy's ranks are the thing a player cannot see anywhere else on the battle screen, as far as I saw. At most five plates stay on the lane, all in one colour, so they do not compete with your own army's marks. Do not put them above your own troops' heads: that row already carries HP bars, burn and status icons and the Heavy flags, and it would be crowded at 28 troops. Test: side 0's ranked lines give no lane plate; side 1's give one each, and the plate's top is at least 8 px below the HUD's top bar at 844x390.

**2. Handing over: no flicker or hanging plate seen (passes, with a limit).** In a 16-second video of the clash at 1280x720 (5 fps strip) the plates stay under the front troops as they die and the lines grind. No plate was left where a line had been, and none jumped between two troops. The code keeps the plate until the carrier dies or another troop leads by 40 lu (`pickCarrier`) and drops a line when its last troop's view is destroyed. The three new tests cover one plate per line, a dying leader and two troops trading the lead. I could not force a single leader's death to a known frame from outside, so the handover fade itself I saw only at 5 fps.

**3. Doors on all eight bases: clear (passes).** The courses now start at the gate's outer edge. On the contact sheet, healthy and at crumble 2, no door, ramp or pad is covered in any age. The page clips Cosmic at the right edge, but its ramp side is clear. In battle (Stone, with the request line) troops leave by the glowing gate and the course stands at the lane-facing foot. The gunpowder revetment reads as stone, not as the green bank of round 1.

![The eight bases, healthy (top) and damaged, with Keep Walls](paths-art/r2-doors.webp)

*Nit:* on Stone the signature's flag pole stands inside the course. Move the course 6 lu lane-side on that base, or leave it, because in play it reads as the pole being planted in the wall.

**4. Bands: part of the turret now, nothing at rank 0 (passes).** The bands in gunpowder (hoop with brass studs), industrial (lapped plate with rivets) and modern (clamp ring with a bolt lug) are now the steps of a plinth under the foot, below the team cloth. They read as the turret's own base. Bronze and medieval follow the foot with a shaded lower third. At rank 0 there is no plate and no sockets on any of the eight turrets. The sheet is at 1 px/lu. Battle scale (0.915) looks the same on the Stone turrets on the base.

![Gunpowder, industrial and modern at 0, I, II, III Heavy, III Tar](paths-art/r2-bands.webp)

**5. Stamp (passes).** Normal: the pips pop at 0-80 ms, and a bright team-colour ring with a white core runs at 120-280 ms with the new pips visible inside it. The dust now stays behind the plate. Reduce motion: one small fade, no squash, ring or dust. Lite: the frame-to-frame change is the same as normal in the first 160 ms (pop and ring), then drops off sooner. That fits "no dust".

![Rank-up stamp, 40 ms steps](paths-art/r2-stamp.webp)

**6. Switch off: no change (passes).** Production builds without paths, base and head: 11 draw calls a frame on both and the same frame time. Chunk sizes against the old base: `provider` 675,923 B (−1,394), `index.js` 2,540,985 (−806), `index.css` +328 (`paths.css`). `page.js` (dev pages) is +2,879. The new lazy chunks are `councilMarksArt` at 21,924 B and `councilMarksSync` at 3,706 B. This matches the report.

With every mark on (dev, software GL, 844x390): 44-46 draw calls median, 52 p95, the same as unranked. Frame time was 50 ms median for both at the same point in the fight. An early reading that made the marks look 17 ms slower was the "Research complete" banner that the grants set off, not the marks.

**7. Gates (pass).** `npm run typecheck` (both configs) exit 0. `npm run lint` exit 0. `vitest src/visuals src/render src/ui/hud tests/integrity`: 183 files, 5,889 passed, 1 skipped. `councilPips.spec` in Chromium: 14/14. `npm run build`: exit 0.

### Still open from round 1

- Finding 4 (the tray pips over the faces at 667x375 with `?frame=2`): waits for battle-frame on main-ipy06f, as ruled.
- The wall courses show in battle only once the battleView line from `docs/requests/paths-art-battleview.md` lands.

### Verdict

FIX, for finding 1 only. Move your own plates off the lane and mark the enemy leader above its head. Everything else passes.
