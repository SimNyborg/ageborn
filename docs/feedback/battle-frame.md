# Feedback for battle-frame

## Early notes on 4601a287, before the review (orchestrator, 2027-01-01)

The direction is right. The lighthouse's guardian can be seen at last, the desktop troops read much better, and the 800 x 600 picture shows that today's tray and top bar are broken at that size (cards 15 px wide, the clock under the HP bar). Push READY when your full vitest run is done; a reviewer then looks at everything. One thing to fix first, so that it does not cost a round:

1. **The Fort and powers corner at 667 x 375 and 800 x 600 pays too much for the wider cards** (docs/reports/battle-frame/6-tray-667.jpg and 7-tray-800.jpg, right half). Two powers and the Fort share about 70 px: the price of the Fort covers the top of its picture and touches the wall badge, its population badge covers the bottom, the two power discs overlap each other, and each one's price covers a third of its art. A power is the most expensive and most timing-critical tap in the game, so it may not become the hardest one to hit or read. Please hold these for the Fort button and both powers at all ten sizes, in `hud.spec.ts`, switch on:
   - a tap area of at least 44 x 44 px each, none overlapping another's tap area, and none cut by the screen edge;
   - at least half of each picture free of its own badges;
   - the price fully readable and clearly belonging to one button.
   Ways to pay for it, in the order I would try them: drop "Army 0/60" to a smaller line, or shrink Back / Hold / Charge to icon-only buttons with their label in the accessible name on these sizes only; move the price under the disc instead of over it; at 800 x 600 use the free height (the tray has more than 100 px of empty ground above it) so that the corner keeps today's size. 44 px cards stay the floor.
2. **Say in the report what happens at the moment of the camera's zoom near a base** while the player drags the field quickly back and forth between base and mid-lane: does the scale follow the finger without a wobble, and does a tap on a troop or a mount still hit during the ease? A short capture (six frames) is enough.

Your question 1 (1,100 lu on desktop): recommended to the owner as you wrote it, and it stays the value to review. Your question 2 (the phone test) goes to the owner with the preview link once the review has passed.

## Round 1 (reviewed 40e825bf, head e21312f3): PASS; five things before the flip, as a second push

Full verdict: docs/reviews/battle-frame-r1.md on origin/rev-battle-frame (135bb5d4). The package merges behind its switch right after R7. Before I show the owner the page, do these as push 2:

1. **Desktop width: 1,200 lu, not 1,100** (my ruling on finding 3). The reviewer measured the time from a foe first showing to contact: 8.5 s at 1,400, about 5 s at 1,100. 1,200 keeps most of the bigger look and by his geometry gives about 6.5 s back. Set `FRAME2_DESKTOP_VIEW_LU`, take the desktop pictures again, and measure the warning time on two recorded battles so that the page can name it.
2. **568 x 320** (finding 1): the cards are 31 x 43 px there, under the framing's own 44 px rule. Add the size to the new framing's list in `hud.spec.ts` and make room: the gold counter on one line under 330 px of height, Council and Evolve at 44 px. If seven cards still do not reach 44 px, say in the report what the best layout gives, and we set the floor at 667 x 375 in `docs/decisions.md`.
3. **The ground slips under a still finger** (finding 2: 36.5 px at 844 x 390, 24 px at 667 x 375, not 17). What you drag should stay under your finger. Anchor the zoom at the pointer's x while a drag is running: solve the centre in `Camera.dragBy` so that `screenToWorld(pointerX)` stays put while the scale changes, and keep today's easing for everything that is not a drag. Bar: at most 3 px of slip at any point of a base to mid-lane drag, both sizes, with no jump when the finger lifts. If that costs the calm feel, show it and say so.
4. **The owner page** (finding 5): "På en lille telefon (667 x 375) var kortene 34 punkter brede", not "på den mindste"; the desktop section gives the new size gain and adds what it costs in seconds; the closing question follows the new numbers. Danish, plain, no em dashes.
5. Correct the slip number in your report.

Finding 4 (fill cost on a software renderer) needs nothing now. End with READY FOR REVIEW <commit>.
