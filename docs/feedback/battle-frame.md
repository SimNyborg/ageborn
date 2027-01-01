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
