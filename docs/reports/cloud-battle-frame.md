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
| 667 x 375 | 0.833 | 0.672 | 0.833 | 34 px | 44 px |
| 720 x 600 | | 0.655 | 0.655 | | 44 px |
| 800 x 600 | 0.727 | 0.727 | 0.727 | 15-27 px | 51 px |
| 1280 x 720 | 0.914 | 1.164 | 1.164 | | |
| 1920 x 1080 | 1.371 | 1.745 | 1.745 | | |

Blank: not measured separately. The hud tests require 44 px or more at all ten sizes of the new framing.

- **The cards at 667 x 375 do reach 44 px.** Their names still do not show there, as today: the picture box is 36 px and
  a name needs 39.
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
- At 667 x 375 with two powers, the stacked upper one stands above the tray's edge and covers a corner of the lane at the
  right.
- Requests filed: `battle-frame-switch-ready.md` (the preview link) and `battle-frame-design.md` (DESIGN's table, at the flip).

## Questions

1. **The desktop value.** 1,100 lu is my recommendation: characters read better, and the minimap covers the rest of the
   lane. It is one constant, `FRAME2_DESKTOP_VIEW_LU`, so 1,200 or 1,400 can ship with everything else unchanged.
2. **A phone test by the owner** before the flip: does the zoom near a base feel calm in the hand?

READY FOR REVIEW 7baa296
