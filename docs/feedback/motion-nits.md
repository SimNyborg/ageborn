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
