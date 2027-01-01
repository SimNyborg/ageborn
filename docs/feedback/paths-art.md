# Feedback for paths-art

## Round 1 (reviewed 4ba3b367): FIX, three blockers

Full verdict with pictures: docs/reviews/paths-art-r1.md on origin/rev-mint-art (f359aa8e). The gates, the draw calls (two more with everything on), the timing and the Heavy Shot and Tar parts are good. I agree with all seven findings; where the review leaves a choice, this is it:

1. **Troop pips (blocks): one plate per line and side, on the foremost troop of that line,** at 1.5x on the dark pill, 4 lu below the support badge. The rank belongs to the line, so it is said once. When the foremost troop dies, the plate moves to the next one with a short fade, never a jump back and forth between two troops that pass each other: keep it on its carrier until another troop leads by at least 40 lu. Test: two troops of one line give one plate; two that swap places every few ticks do not make it flicker.
2. **Wall courses (blocks): the door is never covered.** Troops must come out of the gate, not through bricks. Try the run from the gate's outer edge first (`gateLu + 6` to `gateLu + 40`) and two runs with a gap the gate's width second; pick per base with your eyes, and put all eight, healthy and damaged, on one sheet.
3. **Turret bands (blocks): part of the turret, not a bar on top of it.** An ellipse segment that follows the foot, one darker step on the lower third, a 1 px highlight from the sheets' key light, the A11 outline at the turret's own width. In Gunpowder, Industrial and Modern the band goes below the team cloth or becomes the cloth's own binding. Stone and the Cosmic look work; leave them. Each age's band should name its material: if the same shape in eight colours would do, it is not finished.
4. **Nothing at rank 0** (finding 7): no plate, no empty sockets, on troops or turrets. The first rank-up brings the plate with its pip.
5. **The stamp** (finding 5): dust behind the plate and 60 ms later, the ring twice as bright, no dust in Lite. The player must see the new pip at once.
6. **`councilLooks` loads only when the content has upgrade paths** (finding 6), as `pathsPreview` does. The live game should not carry 16 KB it cannot use.
7. **The tray at 667x375 with the new battle frame** (finding 4): BATTLE-FRAME merges right after R7. When it is on main-ipy06f, put the pip row under the price pill at that size and add the `frame=2` case to `councilPips.spec`. Until then, leave it.

**Bars:** the 28-troop crowd at 844x390 and 1280x720, where a person who has not seen the feature can name which line is ranked and how high; the eight bases and eight turrets on one sheet each at game scale (0.915); draw calls within 2 of today; the switch off changes nothing, including the chunk sizes of `provider` and `index` (within 1 KB).

Merge origin/main-ipy06f first. Report section "Round 2", then READY FOR REVIEW <commit>, push and stop. Be economical: the account has a weekly limit.
