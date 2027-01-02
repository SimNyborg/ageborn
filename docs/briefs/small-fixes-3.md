# SMALL-FIXES-3: eight small things from the reviews

For the R6-LEFTOVERS session, on its own branch `r6-leftovers`, started again from `origin/main-ipy06f`. Each is small. If one turns out not to be, say so and leave it.

**Live (R10 or R11):**
1. **Army at 568x320:** the band's slots are 30x40 px. Bring their touch area to 44 px without growing the picture (an invisible target, as `keywordChip.css` does).
2. **The stage chip at 568 px** shows a notch in its edge. Find why and fix it.
3. **Home's first-visit Amber bubble** touches the "Opponent" label at 568x320 (docs/reviews/r9-screens.md on `origin/rev-r7-screens`, finding 3). Anchor it clear of the panel at every size.
4. **`src/app/session.ts`, the tick listeners:** one listener that throws stops the others and the match. Guard each (log once, go on), as `GuardedStory` does. Test it.

**Behind switches or in tools:**

5. **The drop-3 Dive lines** (same review, finding 2): one sentence, no semicolon: "Shoot the plane down, or tap Back to pull out troops that are not fighting yet." Both places. If a voice line is recorded from either, render it again.
6. **The Stagger caption with drop 1 on** shows 7 s into match 2 before any fight (docs/requests/drop1-recheck-two-tutorial-lines.md, item 1). A caption carried over from match 1 waits for its family's event or the first clash. Test in `src/tutorial/test/sigCaptions.test.ts`. Item 2 of that request is done ("Try ranged troops.").
7. **`tools/exploits.ts`:** the cover ball's row label says "tier VII" when another tier is played. Print the tier played.
8. **Close the request file** once 6 is in (a line at its top, not a deletion).

Pictures before and after for 1-3 at 568x320, 667x375 and 844x390; look at them yourself. Typecheck (both configs), lint, the vitest files you touch and the e2e specs of the screens you touch.

Report: a section in your report ending with READY FOR REVIEW <commit>. Push and stop. Be economical: the weekly limit resets on 5 January 21:00 UTC.
