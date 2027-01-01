PASS (2186a94c; head 043413e3 adds only the READY line)

# BATTLE-FRAME review, round 2

Scope: what changed since `e21312f3`: push 2 (`66aa9c37`) and the merge of `main-ipy06f` (`2186a94c`). Production
builds of `043413e3` and of its merge base with `main-ipy06f` (`5470b553`), Chromium, the switch on with
`?dev=1&frame=2`. Touches are real CDP touch events.

All five asks of round 1 are met. 568 x 320 now reaches 44 px everywhere, the ground stays under a touching finger
(0 px at every size), desktop at 1,200 lu behaves, and the switch off is unchanged. Nothing blocks. The findings are
small and are for the flip.

## Checks run

| Check | Result |
|---|---|
| `npm run typecheck` (both configs), `npm run lint` | clean |
| `vitest run src/render src/ui/hud tests/integrity` | 1,639 passed, 1 skipped |
| e2e Chromium: `hud`, `overlap`, `simple-hud`, `controls` (568 x 320 is now in `hud.spec`'s framing list) | 122 of 122 passed in 3.9 min |
| **Tray by touch**, switch on, at 568 x 320, 667 x 375, 844 x 390 and 800 x 600: 7 cards, Council, Evolve, Fort, both powers, the three stance buttons, Pause and Speed. For each: size, what `elementFromPoint` finds at its centre, overlaps between any two, and prices or tags cut off | every control is 44 px or more. Cards are 45 / 46 / 50 / 51 px wide. Every centre hits its own control, no two overlap, and no price or tag is cut. Card names are hidden at 568 and 667 by design (`is-hidden`), as before. Shot `battle-frame-r1/r2-tray-568x320-on.webp` |
| **Drag by touch**, home to mid-lane and back (341-485 px, 30 moves each way), the grabbed spot checked at rest every third move | **0 px slip** at 568 x 320, 667 x 375 and 844 x 390 (round 1: 24-36.5 px). Drift 0 lu. **No jump on release** (0 px, held still 300 ms, then let go) |
| Fast flick from home (200 px in 50 ms) | the view glides on in the same direction and slows smoothly at every size. For example at 844 x 390 with the switch on it ends 306 lu past the release point, against 287 lu with it off. It never goes backwards. One of three runs at 667 x 375 stopped at once; it did not repeat in two reruns, the switch-off build does the same now and then, and the velocity estimate comes from the live input code |
| Pinch at home (two fingers, 120 → 280 px apart and back) | zooms in and returns to the starting scale exactly. The centre does not move. Same behaviour as with the switch off |
| Camera jump home → mid-lane | the scale changes at most 2.6 % per frame at 844 x 390 and 2.9 % at 667 x 375, but **6.3 % at 568 x 320** (finding 2) |
| Mount tap (real touch) and an arrow drop in the ease zone | the menu opens at all four sizes. The drop lands 0.1-0.2 px from the finger |
| **Desktop 1280 x 720 at 1,200 lu** | scale 1.067 (troops 17 % larger). A drag does not slip, the mount tap opens its menu, and the drop lands 0 px off. Warning time, same recorded battle as round 1 (37 foes, follow camera): median **6.25 s at 1,200 against 8.4 s at 1,400** (round 1: 4.9-5.7 s at 1,100). The slowest tenth gets 3.45 s against 4.25 s. No foe reached contact unseen |
| **Switch off against `5470b553`** at 568 x 320, 667 x 375, 844 x 390, 800 x 600 and 1280 x 720: every `hud*` box, camera scale, view width and bounds | identical. One 1 px difference on the minimap's hammer icon at 568 x 320 is its idle bob (round 1 saw the same on another marker). No `data-frame` attribute |
| `src/render/input.ts` (the one new line, `dragStart(d.x)`) | with the switch off `baseScale == scale`, so `dragBy` takes the old branch and the grab point is never read. The fling also takes the old formula (`-1 / scale`). Confirmed by the 0-drift, 0-slip switch-off drags above |
| Owner page | see finding 1 |

## Findings, most severe first

1. **minor: the owner page slightly understates the desktop cost and overstates how separable it is.**
   The page is plain, correct Danish with no dashes, and its pictures match what I see. Two sentences need changes:
   - "typisk cirka 5 sekunder … I dag er det godt 6 sekunder" and "cirka halvandet sekunds kortere varsel": the
     builder's battles give 1.3-1.6 s, mine give 2.15 s (6.25 against 8.4 s). Write "cirka 1½ til 2 sekunder kortere
     varsel".
   - "Resten kan tændes uden den del": true, but it takes a one-line code change, not a setting (see "The
     orchestrator's question"). Write "Resten kan tændes uden den del (det er én linje i koden)".
   A nice addition for the small phone: "På den mindste telefon forsvinder '+6/s' under guldet, og et langt
   modstandernavn forkortes."

2. **nit: at 568 x 320 the jump from home to mid-lane zooms twice as fast per frame as on larger phones** (6.3 % against
   2.6-2.9 %). The scale gains 19 % (0.507 → 0.604) in a jump that takes the same time, over fewer pixels. Nothing is
   wrong, and it looks smooth in the frames, but it is the one spot where "calm" is least certain. Fix: none needed
   before the owner's phone test. If it feels quick there, stretch `CAMERA.jumpMs` with the scale change (for example
   `jumpMs * (1 + 2 * (scale / baseScale − 1))`).

3. **nit: what a player at 568 x 320 gives up, and whether it is missed.**
   - "+6/s" next to the gold: the gold number itself still counts up, and the rate rarely decides a tap.
   - The Fort's troop count on its button: its tip still shows it.
   - A long foe name cut to "Captai…": the portrait and the VS screen before the battle name them. I would keep it.
   None of these was missed in play. Fix: none.

## The orchestrator's question: can the phone part go on alone?

**Yes, with one constant.** `frameV2Enabled()` is a single switch for everything. But the only desktop-specific part
is `FRAME2_DESKTOP_VIEW_LU` in `src/render/layout.ts`. Set it to `DESKTOP_VIEW_LU` (1,400), flip `FRAME_V2_LIVE` in
both `frameSwitch.ts` files, and a desktop at 1280 x 720 or larger keeps today's picture:
- its `baseScale` is `(groundY − 56) / 335` = 1.19 at 1280 x 720, above its scale of 0.914, so no ease happens;
- the tray's new rules only act on trays up to 785 px and windows under 900 px;
- what does change on desktop is the Twins' portrait showing the twin in charge, and that is a fix rather than taste.

Phones and small windows get all of their part: the room over the bases, 44 px cards, the two-row corner and the chip.
If the owner wants to choose the two later without a code change, the smallest seam is a second constant in
`src/render/frameSwitch.ts`, `FRAME_V2_DESKTOP_LIVE = false`, read in `screenLayout` as
`frame2 && desktopLive ? FRAME2_DESKTOP_VIEW_LU : DESKTOP_VIEW_LU`, plus a `?frame=2d` dev value for previewing it.
That is about 6 lines and one test in `framing.test.ts`.

## Not checked

WebKit, Firefox and a real phone (the feel of the 1.9x edge speed in a slow drag is measured as smooth and monotonic
here, but a hand decides). The Hold flag drag (my synthetic touches could not move it in either build, as in round 1).
