# BATTLE-FRAME: battle framing on phones and desktop (item 38)

Branch `battle-frame`. The phone part is live since push 3, the desktop part since push 5; `?dev=1&frame=2` shows both
(also in the production build), `?dev=1&frame=1` neither. Sections before "Push 3" describe the state at their push.
Before/after page for the owner, in Danish: [`battle-frame/README.md`](battle-frame/README.md).

## What changed with the switch on

- **Phones: the bases' tops show.** The camera eases to a smaller scale over the last 300 lu before a base, so a 335 lu
  signature fits under the corner panels, and is at full size mid-lane. Seen in shots: the Colossus Lighthouse's guardian
  and torch, the Wyrm-Coil Keep's dragon head.
- **Desktop: 1,200 lu instead of 1,400**, troops 17% larger.
- **Tray: every card at least 44 px wide** with seven cards, both powers and the Fort button on show.
- **The Twins' portrait** shows the twin in charge and cross-fades at an evolve.
- **"Research complete" on phones** is a one-line chip at the top left, out of the lane (R7 screens review, finding 5).

Always on, in tests and tools only: `overlap.spec.ts` covers the battle HUD (R15), with the switch off and on, and
`tools/art/scene/real.mjs` uses the live HUD's numbers (`--frame 2` for the new framing).

## Measured

| Screen | Scale today | New, at a base | New, mid-lane | Card today | Card new |
|---|---|---|---|---|---|
| 844 x 390 | 0.896 | 0.716 | 0.896 | | |
| 844 x 340 | 0.688 | 0.567 | 0.688 | | |
| 667 x 375 | 0.833 | 0.672 | 0.833 | 34 px | 46 px |
| 720 x 600 | | 0.655 | 0.655 | | 46 px |
| 800 x 600 | 0.727 | 0.727 | 0.727 | 15-27 px | 51 px |
| 568 x 320 | | 0.507 | 0.604 | 15 px (reviewer) | 45 px |
| 1280 x 720 | 0.914 | 1.067 | 1.067 | | |
| 1920 x 1080 | 1.371 | 1.600 | 1.600 | | |

Blank: not measured separately. The hud tests require 44 px or more at all eleven sizes of the new framing.

- **The cards at 667 x 375 do reach 44 px.** Their names still do not show there, as today: the card is a pixel or
  two too narrow for the longest name.
- **Draw calls**, 80-unit stress scene with the procedural art, at both bases and mid-lane, 844 x 390 and 1280 x 720:
  High 39 at most (budget 80), Lite 38 (budget 40), the same with the switch off and on.
- **Frame time**: 1.5 to 2.1 ms CPU per step on Lite, no clear difference between the two. This is software WebGL in a
  cloud container, so it says nothing about the GPU on a real phone.

## Checks

- Chromium e2e, a production build: `hud.spec`, `overlap.spec` and `simple-hud.spec`, 117 of 117 passed (the foe's
  age-up banner included).
- `npm run typecheck` and `npm run lint` clean.
- The whole vitest suite: 632 files and 12,134 tests passed, 1 file and 3 tests skipped. `npm run build` is green.

## Decisions

In `docs/decisions.md` under BATTLE-FRAME: two scales on phones, the two copies of the switch, which groups give way in the
tray, the chip's place, and the one allowed overlap finding (Council beside the notch, which the live HUD has too).

## Not done, and what to look at

- Not tried on a real device, in WebKit or in Firefox.
- On desktop at 1,200 lu the tallest backdrop tops (the Bronze volcano's peak) reach behind the war bar. The Epic backdrop
  signatures hidden by the top band on phones (review 3b, NIT 4) are not changed either.
- Requests filed: `battle-frame-switch-ready.md` (the preview link) and `battle-frame-design.md` (DESIGN's table, at the flip).

## Questions

1. **The desktop value** is ruled: 1,200 lu, confirmed by the owner (push 5). It is one constant, `FRAME2_DESKTOP_VIEW_LU`.
2. **A phone test by the owner** before the flip: does the zoom near a base feel calm in the hand?

## Early notes of 2027-01-01, answered

**1. The Fort and powers corner.** You were right; it is rebuilt. Trays up to 785 px wide on phones, and windows under
900 px, now have two rows at the right: the Fort and the two powers above, Back / Hold / Charge (with their labels) below.

- Phones: each picture is 44 px with its price and its badge beside it, inside the same 74 x 44 px tap area.
- Windows: the three use the free height. At 800 x 600 the powers are 96 px, as today, and the Fort 92 px. At 720 x 600
  they are 81 and 77 px.
- At every size the "drag me" arrow moved to the upper right rim and the Fort's kind badge 6 px inward: both touched a
  price, as they still do in the live HUD.
- `hud.spec.ts` holds your three rules at all eleven sizes, while charging and fully charged: 44 x 44 px of tap area each
  (sampled with `elementFromPoint`), no shared or cut area, half of each picture free, and prices that touch nothing else.
  The cards stay at 44 px or more. Shots: `6-tray-667.jpg`, `7-tray-800.jpg`.

**2. The zoom under a drag.** Your question found a fault. The drag added up steps, each at the scale of that moment, so
the same finger travel ended up to 16 lu apart depending on how many events the browser sent. The centre now follows from
the finger's whole travel.

- No drift: in the browser, five fast swings of 485 px between base and mid-lane end on the same centre and scale to the
  last digit. The live framing's drag is unchanged, line for line.
- No wobble: the scale depends on the centre alone and only grows on the way out (unit test, steps under 0.012).
- Slip: this section first said 17 px. That was the end point of one drag, not the worst point; the reviewer measured up to
  36.5 px at 844 x 390 and 24 px at 667 x 375. Push 2 below removes it.
- Taps use the same transform as the picture. A real click on a mount opened its menu at the base and a quarter into the
  ease; further out the mount has left the screen. The unit test maps points back exactly along the whole lane. A tap on
  a troop (the Lead prototype) was not tried in the browser.
- Six frames of the drag: `battle-frame/10-drag.jpg`.

**Checks after the change:** typecheck and lint clean; `src/render` and `src/ui/hud`, 1,424 unit tests passed; Chromium e2e
(`hud`, `overlap`, `simple-hud`, `controls`) 122 of 123 passed. The one failure, `simple-hud` "an offline match 3 on" at
844 x 390 with the switch off, measured the emote wheel in the middle of its opening animation on a loaded machine (a
fixed 400 ms wait). It then passed 12 of 12 repeats, six at each of its two sizes, and this change does not touch the wheel.
The whole unit suite was not repeated; it was green on the commit before.

After merging R7's delta fix (the foe's banner on the minimap strip): `hud`, `overlap` and `simple-hud` 115 of 115 in
Chromium; `src/render`, `src/ui/hud` and `tests/integrity` 1,638 passed, 1 skipped; typecheck and lint clean. Commits
bd0ef67 and 29007e0 carried conflict marks in `docs/decisions.md` for a few minutes; 40e825b repaired them, and no code file was affected.

## Push 2: the five points of review round 1

1. **Desktop 1,200 lu.** Pictures 3 to 5 taken again. Warning time in two recorded battles, from a foe first showing to
   within 120 lu of one of yours (dev sandbox with the real sim, autoplayer against the AI, seeds 3 and 11, 320 s each,
   1280 x 720, follow camera, 50 ms steps, plain shapes for art):

   | Median, s (foes that walked in over the edge) | 1,400 | 1,200 | 1,100 |
   |---|---|---|---|
   | Seed 3 (13 foes) | 6.15 | 4.55 | 4.05 |
   | Seed 11 (14 to 16 foes) | 6.45 | 5.20 | 4.75 |

   1,200 costs 1.3 to 1.6 s here; the slowest tenth gets 2.9 and 3.75 s against 3.95 and 4.8. No foe made contact unseen.
   The times are lower than the reviewer's (8.5 and 5 s): other battles, and foes that spawned inside the view are left
   out, as no width changes their time. Here 1,200 wins back only about half a second over 1,100.
2. **568 x 320 reaches the rule**: cards 45 px, Council and Evolve 44, the gold on one line, and the two top-band overlaps
   are gone. The Fort and the powers have 44 px cells with the price on the lower rim. Given up there: "+6/s", the Fort's
   army size on its button (its tip still says it), and the last letters of a long foe name. `hud.spec.ts` holds it to
   every check of the other sizes, so the floor needs no exception. Shot: `11-tray-568.jpg`.
3. **The grabbed spot stays under the finger.** `Camera.dragBy` solves the centre from the pointer's place. Worst slip with
   a mouse in the browser, base to mid-lane, two start points each: 0.00 px at 844 x 390, 667 x 375 and 568 x 320, and no
   move on release. A swipe goes on at the speed the view had under the finger. The cost: the view moves up to 1.9 times
   as fast as a finger near the far edge, 1.05 times near the middle; it never moves backwards. Whether that feels calm is
   for the phone test. One line in `src/render/input.ts` (not on my list of files) passes the press's x; with the switch
   off the value is not used.
4. **The owner page** has the new numbers, the cost in seconds and the corrected sentence about the small phone.
5. **The slip number** above is corrected.

**Checks:** Chromium e2e `hud`, `overlap`, `simple-hud` and `controls` 122 of 122; the whole vitest suite 12,137 passed, 3 skipped;
typecheck, lint and `npm run build` clean. Not tried on a real phone, in WebKit or in Firefox.

## Push 3: the phone part goes live

1. **Two switches.** `FRAME_V2_LIVE` (true: phones, and windows under 1,280 px) and `FRAME_V2_DESKTOP_LIVE` (false), in both
   `frameSwitch.ts` files; `screenLayout` picks one by device class, so a phone never reads the desktop's and the other way
   round. Two small desktop CSS rules (the Fort badge, the "drag me" arrow) moved behind the desktop switch too.
2. **Desktops are unchanged.** Against a build of `main-ipy06f` (86d38206), same seeded battle, paused: 0 of 680 HUD boxes
   (place, size, font size, colour, opacity, visibility) and no camera value (scale, view, bounds, ground) differ at
   1280 x 720, 1440 x 900 and 1920 x 1080, apart from the minimap hammer's idle bob in some runs. `?frame=1` also matches
   the old build at the four phone sizes. The canvas pixels were not compared, only what places them. The Twins' portrait changes there, as asked.
3. **Tests that pinned the old tray**, each now pinning the new one:

   | Test | Change and reason |
   |---|---|
   | `framing.test.ts`, switch test | both switches, their copies and `frame=1`; new: desktops equal the old layout, smaller screens the new |
   | `framing.test.ts`, "off, the layout…" | turns the framing off itself, because off is no longer the default |
   | `overlap.spec.ts`, battle HUD | "live" expects `data-frame="2"`; `frame=2` runs at 1280 x 720 only, since on phones it is now the live run. The allowed finding for 29-35 px cards at 667 px is **gone**: nothing is allowed there any more |
   | `hud.spec.ts`, new framing | runs as players get it below 1,280 px, without the dev switch |
   | `hud.spec.ts`, names and icons at 667 x 375 | "no names at 667" became "all names or none, by the same 39 px rule": the starter tray's four cards now show theirs. 568 x 320 and 800 x 600 added |
   | `hud.spec.ts`, three keyboard hint tests | unchanged rules, with 568 x 320, 720 x 600 and 800 x 600 added |

   **The whole Chromium suite** (753 tests) found what my four specs had not: five failures in `hud.spec.ts`, all real and all
   in my tray, fixed in `hud.css`: the class gem reached 1 px over the next card at 667 x 375; a key cap was 1.9 px from a wait
   at 740 x 360 (the rule is 2); the Fort's key sat on its army size at 1024 x 600. The added sizes found one more: Council's
   key on the underdog's tag at 800 x 600. The sixth failure, `overlap.spec.ts` "card-mammoth_matriarch 844x390n" (the
   "Copies" label and the figure), is not mine: it fails 3 of 12 runs on the `main-ipy06f` build as well.
4. **The jump under 640 px wide** takes `350 * (1 + 2 * (scale ratio - 1))` ms. At exact 60 fps steps, the largest zoom per frame:
   568 x 320 6.6% before, 5.2% now (467 ms). Larger phones keep 350 ms. **But by this measure they are the faster ones**: 9% at
   667 x 375 and 8% at 844 x 390, where the review's frame samples gave 2.6 to 2.9%. I kept them as you asked; if a jump feels
   quick on the phone, raise `SLOW_JUMP_BELOW_PX` (640) and they stretch too.
5. **The owner page** has the two sentences and asks about desktops alone, with links to compare.
6. **Tutorial matches 1 and 2**, played by a script that taps where the hand points (touch, 667 x 375 and 844 x 390): both won
   at both sizes, no page errors, and every scripted prompt that came up was carried out. The point under the hand was the
   prompt's own control (card, Evolve, power, stance, minimap, Council; turret mounts are on the canvas), except card 2, which was
   still dealing in when its prompt first showed. The script also taps cards by itself, so it is a check, not a person. The
   "Evolve before they do." hint lies over cards 1 to 4 until it goes or is tapped; I did not compare that with the old tray. Starter cards are 50 px wide at 667 x 375 and show their names. `tutorial-hand.spec.ts` passes.

**Looked at again on the merged tree** at 568 x 320, 667 x 375, 844 x 340 and 844 x 390, seven cards, both powers and the Fort:
nothing overlaps. Seen on the way, in the live game too: the red "base under attack" button lies over the Pause panel's
title and Retreat at 568 x 320 (`Hud`'s, not my files).

**Checks:** the whole Chromium suite once: 746 passed, 6 failed (above), 1 skipped. After the fixes, on the final build, the specs
that touch the battle (`hud`, `simple-hud`, `overlap`, `controls`, `camera`, `short-phones`, `tutorial-hand`, `onboarding`,
`councilPips`, `power`, `live`): 184 of 184. The whole vitest suite: 12,291 passed, 3 skipped. Typecheck, lint and build clean.
Not tried on a real phone, in WebKit or in Firefox.

## Push 4: the five points of review round 3

1. **The starter tray at 568 x 320**: 45.7 px cards (36 before). One power is enough for the two-row corner under 640 px of
   width. The stance keeps its three 44 px buttons (the first try squeezed them to 22 px; the new test caught it), and the army
   counter sits beside the single power. `hud.spec.ts` holds the starter tray at 568 x 320, 667 x 375 and 844 x 390 to the
   44 px budget. Two powers without a Fort at 568 x 320 looked right in a shot; no test holds that one.
2. **Reduce motion**: a jump or a tap on Follow shows one scale change, on its first frame, and the centre moves in its 150 ms. The
   follow camera zooms at most 3.5% a frame in every mode. At 60 fps and 1x it never reached that (1.4% at 568 x 320); on
   50 ms frames it did, 4.8% at 667 x 375. A slow device now follows a little later instead.
3. **`SLOW_JUMP_BELOW_PX` is gone.** With your eased jump and plain 350 ms, the largest zoom per 60 fps frame is 3.7% at
   568 x 320, 4.5% at 667 x 375 and 4.2% at 844 x 390, so the smallest phone is already the calmest of the three.
4. `simple-hud`'s wheel test waits until no finite animation runs in the wheel; `overlap.spec.ts` says `frame=1` is only for comparing.
5. **`data-corner`** replaces all 33 uses of the long selector, set in `Tray.tsx` from the same conditions. Box comparison
   against the merged tree before this push (d6415a34), full tray, at 1280 x 720, 1440 x 900, 1920 x 1080, 568 x 320, 667 x 375,
   740 x 360, 844 x 340, 844 x 390, 720 x 600, 800 x 600 and 1024 x 600: no box, text size, colour or camera value differs,
   apart from the minimap hammer's idle bob in some runs.

My stricter check met the same two arrow faults that main has fixed meanwhile (the counter at 568 x 320, the nudge to the side). At the
merge I kept main's fixes and its test, and dropped mine.

**Checks**, on the tree merged with main-ipy06f: the battle's Chromium specs (the list in push 3) 201 of 201;
the whole vitest suite 12,396 passed, 3 skipped; typecheck, lint and build clean. `card-mammoth_matriarch 844x390n` failed once
before the merge and passed here. The whole Chromium suite was not run for this push. Not tried on a real phone, in WebKit
or in Firefox.

**After the READY line fdebe4a2** (the orchestrator's note on R8): R8's three numbers were already kept (the nudge straight up, the
counter at 59 px, the check at every step). What was missing is now in: the starter tray's test measures the arrow at every step
too, and runs at 568 x 320, 667 x 375, 740 x 360, 844 x 340, 844 x 390 and 800 x 600. It found one more fault, older than this push: at 667 x 375 a
single power's price reached 4 px under its arrow. Up to 785 px that price now drops its coin, as the cards do. Run again on this:
`hud`, `simple-hud`, `power`, `tutorial-hand` (68 of 68), `overlap`, `onboarding`, and the unit tests of `ui/hud`, `render` and `integrity`.

## Push 5: the desktop part is on (the owner's answer, 2027-01-02)

The owner answered yes: troops 17% larger on a computer, for a warning about 1½ to 2 s shorter. **Players on desktops see this with
the next release that takes this branch.** `FRAME_V2_DESKTOP_LIVE` is true in both `frameSwitch.ts` files; no rule or number moved.

- **What changes**, by the box comparison with main-ipy06f (29d254e7), full tray, paused: at 1280 x 720, 1440 x 900 and 1920 x 1080 the
  camera shows 1,200 lu instead of 1,400, and the Fort's kind badge moves 6 px in. At the eight phone and small window sizes: 0 boxes.
- **Tests.** `framing.test.ts` expects both switches on. `hud.spec`'s framing test and `overlap.spec`'s battle scan run at
  1280 x 720 as players get it, so the scan's second run with `frame=2` is gone.
- **Backdrops.** The far strip shrinks to stay under the war bar, as on phones: a default one by 3% at 1280 x 720, the tallest (Viaduct
  Gorge, 477 lu) to 64%. Looked at before and after: Viaduct Gorge at 1280 x 720, the Modern default at 1440 x 900. `backdropFit.test.ts` checked phones
  alone and now checks desktops too. One cover accepted by name: at the far right of the Modern default, the bridge's thin pylon
  passes behind the water tower (new at 1,200 lu). Moving the tower is backdrop art, another track's.
- **Two pinned tests moved with the view**, both at 1280 x 720. `geometry.test.ts` expects 1,200 lu. `signatures3.hash.test.ts` has new view
  digests in its three cases; its sim and effects digests are unchanged, and with the desktop switch off the old pins still pass.
- **Requests.** `battle-frame-switch-ready.md` is closed; `battle-frame-design.md` now says every row is live.
- **For the orchestrator:** PROGRESS.md still lists the desktop view as an open decision and as off.

**Checks:** the whole Chromium suite, 837 passed, 0 failed, 17 skipped. The whole vitest suite, 12,487 passed, 3 skipped, and one
failure, the desktop line in `backdropFit.test.ts`; fixed and run again with `src/visuals`, `src/render` and `src/ui/hud`. Typecheck, lint
and build clean. Not tried in WebKit, in Firefox or on a real computer's GPU; frame times were not measured again.

## Push 6: the base's top on a desktop

**The cause is another one than the review and the task name.** At rest every base already clears the panel (56 px) at all four sizes. The picture
shows the 1.3x push-in of an evolve (`frameMoment`, up to 3 s); with the old view the push hid the flag, with 1,200 lu the roof too.
Room at rest, as phones have, would not have changed that picture, so I did not add it, and the lane keeps the 17% everywhere.

- **The fix** (`camera.ts`): on a desktop the ground slides down during an evolve's push, into the free ground above the cards. The
  push is as close as before (1.3x) and hides no base top that the resting view shows. Feet stay 12 px above the tray.
- **Measured in the real art**, 8 default bases, 23 base skins and Crystal Spire, lu above the ground: the tallest without flags is 369 (Industrial,
  Clocktower Works), with its flag 394. Bronze is 316 (361), Medieval 343 (370). The view at rest shows 374 at 1280 x 720, 377 at
  1366 x 768, 392 at 1920 x 1080 and 427 at 1440 x 900, so only the tips of the tallest flags reach behind the panel at some sizes.
- **Test** (`framing.test.ts`): the four sizes, both sides, at rest and through a whole push at 60 fps: 369 lu stays clear, the ground moves
  under 1.2% of the height a frame, the scale under 2%, and both end where they began. Phones and `frame=1` keep their push.
- **Looked at** at 1280 x 720: real evolves into Bronze and Gunpowder, and Bronze, Medieval and Clocktower Works at the peak of the push. The left
  base only; the right one by the test alone.
- **Found on the way, not changed:** phones were fitted to 335 lu (push 3), taken from the Lighthouse's torch. By today's pixel
  measure ten bases are taller without their flags: Medieval 343, Industrial 369 and eight skins up to 369, so up to 34 lu (about 25 px at
  844 x 390) of roof or chimney stands behind the panel on a phone. Showing them costs up to 9% more zoom out at a base; your call.

**Checks:** `camera`, `controls`, `hud`, `simple-hud`, `live` and `homeLive` in Chromium, 73 of 73; the unit tests of `src/render`, `src/ui/hud`, `tests/integrity`
and the backdrop's fit, 1,785 passed, 1 skipped; typecheck, lint and build clean. Neither whole suite was run for this push, and nothing in
WebKit or Firefox. The real battles ran on a software renderer at a low frame rate, so how smooth the slide feels is shown by the test, not seen.

## Push 7: each base's own height on phones

**Apply `docs/requests/battle-frame-base-tops.patch` at the merge; without it nothing changes for players.** The camera must hear each base's height from
`battleView.ts`, which my brief forbids me. It is one call and a small helper (`battle-frame-base-tops.md`).

- **The height comes with the art:** `AtlasBaseView.topLu()` reads the trimmed top of the undamaged body in the base's own sheet, so a new skin
  brings its own. It is within 3 lu of push 6's pixels for every base but two, which carry a moving part: the Lighthouse (331, its torch and glow
  reach 350) and the windmill (293, its sails 317). `heightLu` was no use: it is one round number per age.
- **Who eases out more:** Medieval 341, Arctic Radar Station 339, Snowy Keep 346, Wyrm Coil Keep 349, Rose Keep 354, Rail Depot 357, Copper Foundry 364,
  Industrial 369, Clocktower Works 370: 1 to 9.3%. The Lighthouse and everything lower keep today's zoom exactly, as you asked.
- **Each side its own**, and the middle of the lane is unchanged. A very tall base eases over a longer way, so a drag still follows the finger, also zoomed
  out at 844 x 340. An evolve to a taller base moves the view over 0.7 s, under 0.6% a frame; Reduce motion cuts once.
- **Desktops** use the same rule, but at the four sizes of push 6 no base needs it.
- **Tests:** `framing.test.ts` (six phone sizes and 800 x 600, both sides, drag, change of height, old framing), `baseTops.test.ts` (every age and every released skin
  has a height, at most 371 lu; five checked against the measured pixels).
- **Looked at** in a battle with the patch in: Clocktower Works before and after, Industrial on the right, Medieval and the Lighthouse at 844 x 390, and
  Clocktower Works at 568 x 320.

**Checks**, with the patch in: `src/render`, `src/visuals` and `tests/integrity` 5,873 passed, 1 skipped; `camera`, `controls`, `live` and the framing tests of `hud` in
Chromium 31 of 31. Without it, as pushed: `src/render` and the new tests again, typecheck, lint and build. No whole suite, no WebKit or Firefox, no real phone.

READY FOR REVIEW c7c0fdf6
