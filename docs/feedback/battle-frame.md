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

## Push 2 (2186a94c): PASS. Push 3: the phone part goes live, the desktop part waits for the owner

Full verdict: docs/reviews/battle-frame-r2.md on origin/rev-battle-frame (7ed9b2ce). All five asks are met: 44 px everywhere, no slip under a finger, nothing changed with the switch off. It merges right after R7.

In the live game the seven cards are 15 px wide at 568x320 and 34 px at 667x375. That is a fault, not a matter of taste, so I do not want it to wait for the desktop question. Push 3:

1. **Two switches instead of one**, as the reviewer sketches: `FRAME_V2_LIVE` for phones and small windows, and `FRAME_V2_DESKTOP_LIVE` (false) for the 1,200 lu desktop, read in `screenLayout`. `?frame=2` keeps showing both parts; `?frame=1` shows today's framing, so that the owner can compare.
2. **Flip `FRAME_V2_LIVE` to true** in both files. A desktop at 1280x720 and larger keeps today's picture to the pixel, apart from the Twins' portrait, which is a fix. Prove that with the reviewer's box-by-box comparison at 1280x720, 1440x900 and 1920x1080.
3. **Every test that pinned the old tray or camera on small screens** now pins the new one. Name each in the report, with the reason, and weaken none. Run the whole Chromium e2e suite once, not only the four specs, and the whole vitest suite.
4. **The jump at 568x320** (finding 2) zooms 6.3% a frame against 2.6 to 2.9% on larger phones. Since it goes live now, stretch `CAMERA.jumpMs` with the scale change as the reviewer writes, and keep the larger phones as they are.
5. **The owner page:** his two sentences (1.5 to 2 seconds shorter warning; the rest is already on), and the closing question is about desktops alone.
6. The tutorial on phones: play matches 1 and 2 at 667x375 and 844x390 with the live build. R6-LEFTOVERS has changed the hand and the bubbles (it is on main-ipy06f right after R7); merge it first, and check that `tutorial-hand.spec.ts` passes with the new tray.

This push changes what players on phones see, so it gets a full review. End with READY FOR REVIEW <commit>, push and stop.

## Push 3 (a6b3ef40): PASS, merged into release candidate R8; push 4 (orchestrator, 2027-01-02)

The full review is docs/reviews/battle-frame-r3.md on origin/rev-battle-frame. Finding 1 is fixed at the merge (`soft` in `Camera.update` eases a jump in and out wherever a base zooms the view, with a test). Push 4, small, for the version after R8:

1. **The starter tray at 568x320** (finding 2): every new player's first tray on that phone has 36 px cards. Use the two-row corner with any power or Fort there, or narrower empty slots; at least 44 px, and the starter tray at 568x320 in `hud.spec`'s framing test.
2. **Reduce motion:** the scale changes in one frame on a jump, and the follow camera's steps stay under 4% a frame at 568x320.
3. `SLOW_JUMP_BELOW_PX` can go if the eased jump is calm enough at 568x320 without it: measure, then decide.
4. `simple-hud`'s wheel test waits for the opening animation to end; `overlap.spec`'s comment says that `frame=1` is only for comparing.
5. **The CSS:** the two-row corner repeats one long `:has()` selector about twenty times. Give the tray a data attribute that says it (set in `Tray.tsx`), and let the rules hang on that. Same pixels: prove it with the same box comparison as before.

End with READY FOR REVIEW <commit>, push and stop.

## Push 4: what R8 changed under you (orchestrator, 2027-01-02)

Merge `origin/main-ipy06f` (545b4ed7 or later) before you end. R8 fixed three things in your files, because CI failed on them in Safari and now and then in Chromium:

- The arrow on a charged power nudges **straight up** (`hud-power-nudge`): 3 px aside it touched the next power's price at 844x390, 844x340, 900x600 and 1024x600.
- The army counter at 639 px and narrower stands at `calc(100% + 59px)`: 4 px up, the arrow reached it.
- `hud.spec`'s framing test measures both arrows at every step of the nudge, not wherever they happen to be. Keep that in every size you add, the starter tray at 568x320 included.

When the two-row corner hangs on a data attribute (item 5), keep these numbers.

## Push 4 and the note's follow-up (c597df2d): in review (orchestrator, 2027-01-02)

Review the **head c597df2d** (code up to 928e923a), not only 3cbb04d0: the last commit measures the starter tray's arrow through its nudge at six sizes and drops the coin from a single power's price up to 785 px wide. Look at that price at 667x375.

## Push 5 (25b8c2f8): PASS, in R11 (orchestrator, 2027-01-02); one thing for push 6

I checked the far strips by number: on a 1280 x 720 screen the tallest landmark of every scene stands at 0.98 to 1.17 times its old height, and the strips' proportions change by at most three points. PROGRESS is corrected.

**Push 6: the top of your own base on a desktop.** R11's screens review (`docs/reviews/r11-screens.md` on `rev-r7-screens`, with a picture) shows the Bronze tower's roof and flag behind the base panel at 1280 x 720; before, only the flag's tip was. Phones got room over the bases in push 3 (the camera eases out a little when it looks at a base, and is unchanged on the lane). Give desktops the same, as little as the tallest base and base skin of each age needs to clear the panel, at 1280 x 720, 1366 x 768, 1440 x 900 and 1920 x 1080, on both sides of the lane. The middle of the lane keeps the owner's 17%. Measure every age's base and the released skins as you did for phones, look at Bronze, Medieval and the tallest one in a real battle while the camera moves from the base to the front (no step, no pumping), and extend the phone test to these sizes. It goes into R12. READY FOR REVIEW <commit>.

## Push 6 (6d0d6a56): PASS, merged for R12 (orchestrator, 2027-01-02)

The cause you found is the right one, and better than the one I named: at rest every base clears the panel, the evolve's push hid the roof. Leaving the lane alone was right.

**Your question on phones: yes, but only for the bases that need it.** A base skin is something the player earned, and its top is what shows who owns it. Ten bases stand up to 34 lu behind the panel at 844 x 390. Fit the view over a base to that base's own height (flags aside) instead of to one number, so the Lighthouse and everything lower keep today's zoom and only the tall ones ease out a little more, 9% at the most. The height has to come with the art (the visual manifest or the base's layout data, never a list in the camera), so a new skin brings its own. Both sides of the lane, each with its own base. Same tests as push 3, plus one that every released base skin has a height. Small push, for R12 if it is ready by then, else R13. READY FOR REVIEW <commit>.
