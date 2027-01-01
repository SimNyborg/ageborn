PASS (e21312f3; code as at 40e825bf)

# BATTLE-FRAME review, round 1

Reviewer: cloud R7-FLOWS session. Branch `battle-frame` at `e21312f3` against its merge base with `main-ipy06f`
(`fc4c6d98`). Production builds of both (`npm run build`, `vite preview` under `/ageborn/`), Chromium, switch on
with `?dev=1&frame=2`.

Nothing blocks. With the switch off, the HUD and the camera are the same as on `main-ipy06f`. With it on, taps,
mounts and power drops land exactly where the finger is, the tutorial's rings all sit on their targets, and the gates
are green. The findings below are for the flip, not for the merge. The two that matter most are the desktop width
(finding 3, the owner's decision) and 568 x 320, where the cards are still under 44 px (finding 1).

## Checks run

| Check | Result |
|---|---|
| `npm run typecheck` (both configs), `npm run lint` | clean |
| `vitest run src/render src/ui/hud src/app tests/integrity` | 169 files, 2,143 tests passed, 2 skipped |
| e2e Chromium, `hud`, `overlap`, `simple-hud` and `controls` specs, `--workers=2` | 121 of 121 passed in 4.2 min |
| The new framing's `hud.spec` test at 568 x 320 and 932 x 430 (a scratch copy of the test with those two sizes; not committed) | 932 x 430 passes. **568 x 320 fails**: cards 31 x 43 px, plus two top-band overlaps (finding 1) |
| Played by scripted real touches (CDP touch events), Quick Battle at 844 x 390, 667 x 375 and 1280 x 720, switch on and off | see "Feel and aim" below. No console error or warning on any run (apart from the aborted art loads of the setup page's own navigation) |
| Ranked battle at 844 x 390 and 667 x 375, switch on | `data-frame="2"` on the HUD; the live menu opens with Retreat; no error. Shot `battle-frame-r1/ranked-667-on.webp` |
| Tutorial, switch on: match 1 at 844 x 390; match 1 and 2 at 667 x 375 (the two-row tray). The script taps the ring's centre and records what lies under it | every ring sits on its target: card 0, gold, card 1, the mount (ring on the mount's + on the canvas, shot `battle-frame-r1/tutorial-mount-667-on.webp`), card 3, Evolve, the power (the hand sweeps from it into the lane), the minimap strip, Evolve, card 1 and the Council. No error |
| Switch off against `main-ipy06f` at 844 x 390, 667 x 375, 800 x 600 and 1280 x 720: the bounding box of every `hud*` element, and the camera's scale, view width and bounds | identical. One box differed once at 667 x 375 (`hud-mm-base-me`, 30 against 35 px), then matched on a second run: it is the marker's pulse. No `data-frame` attribute. In the code the old drag line runs unchanged whenever `baseScale == scale`, which is always the case with the switch off |
| Performance, the same Quick Battle (same seed, autopilot, fast-forwarded to tick 2,400), camera at home and mid-lane, 240 frames each, 2 runs per setting, draw calls counted by wrapping WebGL's draw functions | draw calls are the same (median 11 per frame; max 15-17 at 844 x 390 and 43-45 at 1280 x 720, either way). Frame time, software WebGL: at 844 x 390 on and off are the same (about 27-35 ms median); at 1280 x 720 the switch on is 6-15 % slower at the median (54-56 against 58-65 ms; finding 4) |
| Desktop 1,100 against 1,400 lu (finding 3) | 4 recorded battles, 1280 x 720, follow camera, about 4.3 min of game each |

## Feel and aim (844 x 390 unless named)

| | Switch on | Switch off |
|---|---|---|
| Scale at home / mid-lane | 0.716 / 0.896 (667 x 375: 0.672 / 0.833) | 0.896 / 0.896 |
| Drag of 485 px from home toward mid-lane and back (30 touch moves each way) | ends exactly where it began (drift 0 lu) | the same |
| The spot under the finger, checked at rest at five points along the drag | **up to 36.5 px away from the finger** (667 x 375, 400 px drag: 24 px) | 0 px |
| Tap on mount 0 at home (real touch) | opens the turret menu (at all three sizes) | the same |
| Arrow power dropped near home (aim at x = 35 % of the width, in the ease) | lands 0.2 px from the finger (667 x 375: 0.1; 1280 x 720: 0) | 0-0.6 px (at the cast limit, see below) |
| Power held at the left screen edge from mid-lane (edge scroll during the aim) | scrolls home, easing the scale 0.83 → 0.72 over about 0.3 s, then holds still | scrolls home at a fixed scale |
| Camera jump from home to mid-lane | scale changes at most 3.4 % per frame (667 x 375: 2.9 %), smooth, no overshoot | no scale change |

Drops behind the nearest cast point land at the cast limit (150 lu) in both builds. That is a game rule, not the
framing. The zoom reads as calm: it only happens in the last 300 lu before a base, it follows the centre alone, and it
never goes back and forth under a steady drag. I could not drag the Hold flag's grip with synthetic touches in either
build, so that one item is not checked.

## Findings

1. **minor, does not block the merge; fix before the flip: 568 x 320 (iPhone SE first generation, 5/5s) still has cards
   under 44 px.** With the switch on the seven cards are 31 x 43 px. That is far better than 15 x 20 px with it off, but
   under the 44 px rule the framing sets itself. The two top-band overlaps found by the same test (your panel over the
   clock, the emote button under the foe's panel) are the same with the switch off, so they are not this branch's.
   Shots: `battle-frame-r1/568x320-on.webp`, `568x320-off.webp`. Fix: either add `[568, 320]` to the new framing's
   size list in `hud.spec.ts` and give that size the room: the gold counter on one line (drop "+6/s" under 330 px of
   height) and Council and Evolve at 44 px in `hud.css` under `[data-frame='2']`, until the cards reach 44. Or state
   in `docs/decisions.md` that 568 x 320 is below the floor and say so on the owner page (finding 5).

2. **minor, does not block: the spot under the finger slips about twice what the report says.** Measured at rest, not
   mid-motion, the slip is 36.5 px at 844 x 390 and 24 px at 667 x 375 at the worst point of a base-to-mid-lane drag.
   The report says 17 px. You can see it (the ground slides a little under a still finger as the view zooms), but aim
   does not suffer: power drops, mount taps and the ring taps all land exactly, because they use the picture's own
   transform at that moment. Fix: correct the number in `docs/reports/cloud-battle-frame.md`. If the owner's phone test
   finds it odd, anchor the zoom at the pointer's x during a drag instead of at the screen's middle (in
   `Camera.dragBy`, solve the centre so that `screenToWorld(pointerX)` stays put while the scale changes).

3. **decision for the owner, does not block: desktop 1,100 lu costs about 3 s of warning; I recommend 1,200.** In 4
   recorded battles (1280 x 720, follow camera, the same seed both ways, 37 foe troops each), I measured the time from
   a foe troop first showing on screen to when it came within 120 lu of one of yours. The median was **4.9 and 5.7 s
   at 1,100 against 8.6 and 8.3 s at 1,400**, and the slowest tenth got 3.05 s against 4.0-4.2 s. No foe troop
   reached contact unseen at either width, and none with under 2 s of warning. So 1,100 never hides a wave that
   matters while the camera follows, but it takes about a third of the time to react. 1,200 lu gives troops about 17 %
   more size, and by the same geometry about 6.5 s of warning (between the two measured widths): most of the look, at less cost. It is one constant
   (`FRAME2_DESKTOP_VIEW_LU`). Fix: set 1,200, or keep 1,100 if the owner prefers the bigger troops. Either way, the
   owner page should say what is lost in seconds (finding 5).

4. **nit: desktop frame time with the switch on is 6-15 % higher in software WebGL.** Draw calls are the same, so it
   is fill (bigger sprites), which a real GPU pays far less for. Fix: none now. Check it once on the owner's desktop
   before the flip.

5. **nit: the owner page (`docs/reports/battle-frame/README.md`) claims a little more than it shows.** The pictures are
   honest and match the report, and the Danish is plain and correct. Two sentences need changes:
   - "På den mindste telefon var kortene 34 punkter brede … Nu er de mindst 44" is not true on the smallest phone
     (568 x 320: 31). Write "På en lille telefon (667 x 375) …".
   - Section 2 should add the cost in time: "Til gengæld kommer fjendens tropper ind i billedet cirka 3 sekunder senere
     (5 i stedet for 8 sekunder før de når dine)".

6. **AI-tells pass (ai-tells.md Part 8): nothing found.** The branch adds no player-facing strings (the chip uses the
   existing "Research complete"). The new layouts follow the live HUD's shapes and palette, and the two-row corner at
   667 x 375 reads as part of the same HUD. Each change has a reason of its own (the tallest signatures, 44 px taps),
   so nothing here would fit ten other games unchanged.

## Not checked

The Hold flag drag (see above); WebKit and Firefox (not installed here); a real phone (the "calm zoom" verdict comes
from numbers and frames, not a hand); the Twins' portrait at an evolve (covered by the branch's unit test and shot
`8-twins.jpg`, not replayed by me).
