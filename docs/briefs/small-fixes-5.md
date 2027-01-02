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

8. **The Result without a level badge at 568x320** (`result-win`): the portrait stands on the last letter of "VICTORY", and "Units trained" breaks over two lines under the MVP. With a badge the portrait is 56 px and the crest steps aside (`result.css`, 568 block); do the same here if it reads well, and add `result-win` at 568x320 to the CI pages if it is not among them.

9. **From the R12 screens review** (pictures named there are on the orchestrator's machine; the sizes are enough to see each): first add **640x360, 720x360 and 740x360** to the sweep's sizes, most of these sit between the sizes it scans.
   - *VS under 760 px wide (L1, came with item 2 of SMALL-FIXES-4):* the epithet's own line makes the AI's card 9 px taller, so at 640 to 740x360 the Warden's portrait stands 4 px off the top and his flag is cut 12 px; at 667x375 a flag 4.5 px. Use the tighter packing of the screens under 340 px for these widths, or hide the flag when the strip has a third line. This is item 4 above too.
   - *Card detail, 621 to 660 px wide (L2):* "Legendar"; with five-digit wallets also at 667. Drop the rarity's word by the age pill's limit, or only when the row does not fit.
   - *Army at 740 px wide (L3):* the locked Fort reads "War Path Bronze" with the 4 cut in half and "400" gone. The trophy and the number alone up to about 770 px.
   - *Army at 568 and 640 px with empty slots (L4):* "More" runs 5 px off the right edge beside Auto-fill (`army-warn`).
   - *Customize > General while trying on a locked item (L5), 568x320 and 844x340:* the card covers the lower half of the name. Hide the name there, or start the card at its top.
   - *Ranked search tip (L7), 568x320 and 740x330:* "Tip: evolve when your army holds the…" loses the word that is the advice. Two lines, or only tips that fit.
   - *VS at 932x430 (L8):* the wrapped epithet leans away from the level pill. Align it left; wrap only under about 900 px.
   - *The friend duel's mode button at 640 to 720 px (L6):* only the gallery opens it today; tie its limit to the room left in the column.

Economical: no whole suites, only what you touch. End with READY FOR REVIEW and the commit.
