# BATTLE-FRAME: battle framing on phones and desktop, behind a switch (item 38)

Branch `battle-frame`. Everything is off for players; `?dev=1&frame=2` turns it on (also in the production build).
Before/after page for the owner, in Danish: [`battle-frame/README.md`](battle-frame/README.md).

## What changed with the switch on

- **Phones: the bases' tops show.** The camera eases to a smaller scale over the last 300 lu before a base, so a 335 lu
  signature fits under the corner panels, and is at full size mid-lane. Seen in shots: the Colossus Lighthouse's guardian
  and torch, the Wyrm-Coil Keep's dragon head.
- **Desktop: 1,100 lu instead of 1,400**, troops 27% larger.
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
| 1280 x 720 | 0.914 | 1.164 | 1.164 | | |
| 1920 x 1080 | 1.371 | 1.745 | 1.745 | | |

Blank: not measured separately. The hud tests require 44 px or more at all ten sizes of the new framing.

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
- On desktop at 1,100 lu the tallest backdrop tops (the Bronze volcano's peak) reach behind the war bar. The Epic backdrop
  signatures hidden by the top band on phones (review 3b, NIT 4) are not changed either.
- Requests filed: `battle-frame-switch-ready.md` (the preview link) and `battle-frame-design.md` (DESIGN's table, at the flip).

## Questions

1. **The desktop value.** 1,100 lu is my recommendation: characters read better, and the minimap covers the rest of the
   lane. It is one constant, `FRAME2_DESKTOP_VIEW_LU`, so 1,200 or 1,400 can ship with everything else unchanged.
2. **A phone test by the owner** before the flip: does the zoom near a base feel calm in the hand?

## Early notes of 2027-01-01, answered

**1. The Fort and powers corner.** You were right; it is rebuilt. Trays up to 785 px wide on phones, and windows under
900 px, now have two rows at the right: the Fort and the two powers above, Back / Hold / Charge (with their labels) below.

- Phones: each picture is 44 px with its price and its badge beside it, inside the same 74 x 44 px tap area.
- Windows: the three use the free height. At 800 x 600 the powers are 96 px, as today, and the Fort 92 px. At 720 x 600
  they are 81 and 77 px.
- At every size the "drag me" arrow moved to the upper right rim and the Fort's kind badge 6 px inward: both touched a
  price, as they still do in the live HUD.
- `hud.spec.ts` holds your three rules at all ten sizes, while charging and fully charged: 44 x 44 px of tap area each
  (sampled with `elementFromPoint`), no shared or cut area, half of each picture free, and prices that touch nothing else.
  The cards stay at 44 px or more. Shots: `6-tray-667.jpg`, `7-tray-800.jpg`.

**2. The zoom under a drag.** Your question found a fault. The drag added up steps, each at the scale of that moment, so
the same finger travel ended up to 16 lu apart depending on how many events the browser sent. The centre now follows from
the finger's whole travel.

- No drift: in the browser, five fast swings of 485 px between base and mid-lane end on the same centre and scale to the
  last digit. The live framing's drag is unchanged, line for line.
- No wobble: the scale depends on the centre alone and only grows on the way out (unit test, steps under 0.012).
- It is not glued to the finger during the ease. The zoom is about the middle of the screen, so over that 485 px drag the
  spot under the finger slips 17 px. Mid-lane it is 1:1.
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

READY FOR REVIEW 40e825b
