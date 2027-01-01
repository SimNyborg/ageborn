# Feedback for motion-nits

## Round 1 (reviewed 272a86fc): FIX, one blocker

Full verdict: docs/reviews/motion-nits-r1.md on origin/rev-motion-nits (7f0b955d), images beside it. The Herald, the scenarios, the musicians' `fallFromStep` and every gate pass; the non-die frames are pixel-identical. The Medic needs another round:

1. **The helmet goes back onto his head at die_05** (blocking). It leaves on die_01, flies on die_02 to die_04, and from die_05 it sits on the crown again in its worn pose, so the corpse lies with the helmet on. In battle it snaps back at frame 227, in both teams and both facings. Your `HAT_Y` and `HAT_RZ` return to 0 on the last keys, which is what puts it back; the report's "still lands on its rim behind his head" is not what the sheet shows.
   - Fix: one arc, one landing. Carry the arc on from die_04: the helmet lands beside the head on die_05 (a small bounce or roll is enough) and rests on the ground next to it, on its rim or upside down, on die_06 and die_07, with the bare head on the corpse. Check that the bare head has hair or a scalp worth showing for that long.
   - Render die_05 to die_07 again (1x and HD, both teams). Keep `impactAt` and the fall step, and check the marks: at level 7 and 10 the helmet's foliage must follow it to the ground. Then the restamp, `clippedFrames`, the cell edges and `check_timing.mjs` as before.
   - Look at every frame of the death at game scale, not every third: that is how this one got through.
2. **Herald, optional:** if you render die_05 again anyway, let a little of the bell show past her hip, so that the trumpet never vanishes for two frames. Do not render it only for this.
3. **One question to answer in the report, no build:** do other troops have the same fault, a hat, helmet or weapon that leaves the body in a death and is back in its worn place at the end? Search the unit files for detach keys that end at 0 after a non-zero key, look at the last three die frames of each hit, and list what you find. Fixes for those are a package of their own.

Merge origin/main-ipy06f only if it conflicts. End the report with READY FOR REVIEW <commit> and push.

## Round 2 (reviewed 2e11d7ea, head 183193b0): FIX, two blockers, both in die_05 to die_07

Full verdict: docs/reviews/motion-nits-r2.md on origin/rev-motion-nits (d8a2fcef), images beside it. The worn-helmet fault is gone: one landing, a bare head that reads, clean sheets, unchanged timing. Your answer on the other troops holds (four more clips checked, no fault). Two things are left:

1. **The helmet blinks out on die_05** (blocking). It is fully behind the body there, so in battle it is gone on frames 227 and 228 and comes back about a helmet's width away on frame 229. Keep part of it in view between its die_04 and die_06 places, for example the dome coming down over the top of the shoulder, or its die_05 key brought slightly toward the camera. die_06 and die_07 can stay as they are. Check the team fill on die_05 again.
2. **The level 7 crest is gone once the helmet lands** (blocking). It rides the helmet to die_04 and is not drawn on die_05 to die_07. Anchor the crest where the dome shows behind the torso on die_06 and die_07 (its top edge), and on die_05 let it follow the helmet's new place. If the mark system cannot draw over a part that lies behind the body, let the crest sit on the helmet's visible edge for those frames.

Before you push, look at every frame from 219 to 250 at game scale, at levels 1, 7 and 10, both teams: the helmet must be visible on each, and its place must move in one direction only. Those two rules would have caught both findings.

Then the restamp, `clippedFrames`, the cell edges and `check_timing.mjs` as before, and READY FOR REVIEW <commit>.

## Round 3 (reviewed 13b0380b): FIX, one blocker, the helmet's place on the last three cells

Full verdict: docs/reviews/motion-nits-r3.md on origin/rev-motion-nits (0d90c088), pictures beside it. It no longer blinks out, and the crest rides it to the ground; the sheets and the timing are clean.

**The helmet touches the head.** On die_05 it lies over the crown again, brim over the brow, for two frames. On die_06 and die_07 it stands upright against the head with the stripe toward the camera, so at game scale it reads as pushed back on his head, or as a second head.

- From die_04 on, there is always a visible gap between helmet and head. That one rule settles all three cells: measure it on the sheet (at least 3 px at 1x) in both facings.
- die_05: between its die_04 and die_06 places, above and behind his shoulder, never over the crown.
- die_06 and die_07: on the ground behind his back, about one head-width from the head, tipped onto its side so that the dome is seen from the side and the stripe does not face the camera.
- The crest follows; check the team fill again. It must stay visible on every cell, as now.

Judge it blind before you push: show yourself the last cell alone at game scale and ask whether it is a bare-headed man beside his helmet. If not, it is not finished. Then READY FOR REVIEW <commit>.
