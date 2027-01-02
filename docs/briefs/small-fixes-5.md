# SMALL-FIXES-5: the rest of the sweep, and the backdrop's cut edge

**Session:** R6-LEFTOVERS (branch `r6-leftovers`, merge `origin/main-ipy06f` first). **Release:** R13. SMALL-FIXES-4 with item 7 passed into R12; thank you for the shared star, it replaced mine.

Your own list from the sweep, and what the R12 reviewers saw. Look at every picture before and after at 568x320, 667x375, 844x340, 844x390, 932x430 and 1280x720.

1. **The backdrop ends in a straight cut** (live since the rubber band came). At either end of the lane, pulling past the end shows hills, trees and hedges stopping in a vertical line 40 px in from the screen's edge with pale sky beside it: the Medieval tree is sliced, the Industrial hill ends in a wall, Modern shows two cuts. Draw the mid strips at least 60 lu past each world end, or hold them still while the band stretches (`Camera.rubber`, 40 px). Every age, both sides, High and Lite; watch the texture memory (`docs/decisions.md`, memory entries).
2. **The Skirmish picker at 568x320:** "Sgt. Boomsworth" is wider than its tile and runs into the next name. Two lines or a smaller tile label; the name itself stays.
3. **"VS A FRIEND"** is wider than its mode button at 568x320.
4. **The Warden's VS at 844x340 with a modifier line:** his portrait is 5 px off the top.
5. **The gallery page `army-shogun` does not load** ("Cannot read properties of undefined (reading 'units')"), also with `&shogun=1`.
6. **Profile's last match names at 568x320** end after 48 px: give the name the room (the date or the mode may go to a second line). Take the `ALLOW` entry out when it holds.
7. **A base's top stands 2 px under the corner panel on phones:** 4 to 6 px of air would look calmer (`baseScaleFor`, `CORNER_PHONE_PX`). Try 5 px, compare at 844x390 and 568x320, and keep it only if the base does not look smaller for it. The speed limit of the drag (`BASE_DRAG_MOST`, `framing.test.ts`) must still hold.

Economical: no whole suites, only what you touch. End with READY FOR REVIEW and the commit.
