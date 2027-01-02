PASS (a6b3ef40; head 3f1bea56 adds only the READY line)

# BATTLE-FRAME review, round 3: the phone part goes live

Production build of `3f1bea56` against a build of the `main-ipy06f` it merged (`83c0dd4e`), Chromium. The player runs use
**no dev flag at all**: a fresh profile from the first screen, tapped with real touch events. The instrumented runs add only
`?dev=1&game=1` (the dev hooks), which does not change the framing: only `frame=1` or `frame=2` do.

It can ship. On phones and small windows the framing is now what players get. The camera holds the ground under the
finger, taps and drops land where the finger is, the tutorial's pointers all sit on their controls, and desktops are
unchanged. Two things are worth fixing soon after, and neither blocks: a button jump from home zooms in 4-5 frames
(finding 1), and at 568 x 320 the starter tray's cards are 36 px, not 44 (finding 2).

## Checks run

| Check | Result |
|---|---|
| `npm run typecheck` (both configs), `npm run lint` | clean |
| `vitest run src/render src/ui/hud tests/integrity` | 1,659 passed, 1 skipped |
| e2e Chromium, the changed and battle specs: `hud`, `overlap`, `simple-hud`, `controls`, `camera`, `short-phones`, `tutorial-hand`, `onboarding` (3 workers) | 153 passed, 1 failed: `simple-hud` "an offline match 3 on … the wheel fits" at 844 x 390 measured the emote wheel mid-opening (41 px, 37 px…). It then passed 4 of 4 reruns. It is the flake push 1 reported (finding 3) |
| **Match 1 as a new player, no dev flag**, at 568 x 320, 844 x 340 and 800 x 600. **Matches 1 and 2** at 667 x 375 and 844 x 390. The script taps the ring's centre and records what lies under it | all won, no page error or console error. Every ring is on its own control: card 0, gold, card 1, the turret mount (ring on the mount on the canvas), card 3, Evolve, the power, the minimap strip, Evolve, the Council, the Granary pick, card 1. R7's findings are fixed on the way: the scroll line's hand no longer covers the text (shot `battle-frame-r1/r3-tutorial-m2-844.webp`), the Economy beat comes at 1:16, and the turret hint says "Try ranged troops" |
| **Live framing by touch** (no `frame` value) at 844 x 390 and 568 x 320 | drag from home to mid-lane: **0 px slip**, 0 lu drift, no jump on release. Mount tap opens the menu. An arrow dropped in the ease zone lands 0.1-0.2 px from the finger |
| **The zoom while the follow camera plays**, 45 s of a live battle per run, at 844 x 390, 667 x 375, 568 x 320, 844 x 340 and 800 x 600, each normal, with **Reduce motion** and in **Lite**. Scale change per frame, normalised to 60 fps, and how often the zoom changes direction | normal and Lite: at most 1.8-3.7 % per frame, smooth. The zoom changes direction 2-6 times in 45 s, each time because the front moved back and forth near a base: it follows the front, it does not wobble. 800 x 600 has no ease (its base already fits), so 0. Reduce motion: see finding 1 |
| **A button jump from home to mid-lane** (Follow, a minimap tap), the camera stepped at exact 60 fps | the whole zoom (+19-25 %) happens in the jump's first **4-5 frames at 844 x 390 and 667 x 375 (8.1 and 9.3 % per frame)**, 7 frames at 844 x 340 (4.7 %), 6 frames at 568 x 320 (4.7 %, the stretched jump). Reduce motion: 2 frames (13-18 % per frame). See finding 1 |
| **Tray as players get it**, full tray (7 cards, Fort, 2 powers) at 568 x 320, 667 x 375, 844 x 390 and 800 x 600 (from round 2, same CSS apart from push 3's key fixes, which `hud.spec` checks) and the **starter tray** (4 cards, 1 power, no Fort) at 568 x 320, 667 x 375 and 844 x 340 | full tray: every control is 44 px or more; each centre hits its own control; nothing overlaps; no price cut. Starter tray: 50 px at 667 x 375 and 56 px at 844 x 340, both with names. **At 568 x 320: 36 x 49 px** (finding 2; live today 20 x 27). Back / Hold / Charge are 44 px or more and labelled. Prices, class gems and "Beats Heavy" read clearly in the shots |
| World-anchored things during the ease: HP bars, gold floats, damage numbers, the tutorial ring and hand, the "Build a Rock Thrower" ring on the mount | stay on their units and mount at home (the small scale) and mid-lane (shots `battle-frame-r1/r3-844x390-home.webp`). The foe's age-up banner: `simple-hud`'s banner tests pass in a Quick and a Ranked battle. The boss intro, the Focus pip and emote bubbles I saw only in passing, with no fault, not measured |
| **Desktop 1280 x 720 and 1920 x 1080, no flag**, same seeded battle, paused | every `hud*` box, font size and opacity is identical, as are camera scale, view, bounds and ground line. Pixel diff of the paused frame: 1.7 % and 1.9 % changed, **all of it moving things** (troops, flags, fires, birds, minimap dots). The base, backdrop and HUD are identical. `data-frame="2"` is set there, but no desktop rule reads it (they hang on `data-frame-desktop`) |
| `?dev=1&frame=1` at 844 x 390, 667 x 375 and 568 x 320 | identical to `main-ipy06f` (boxes and camera). The only box difference is the minimap base marker's pulse |
| `?dev=1&frame=2` at 1280 x 720 | the 1,200 lu desktop (scale 1.067, bounds 420-1580) with `data-frame-desktop` |
| Changed e2e specs still test what they did | `overlap.spec`: the live run now expects `data-frame="2"`; `frame2` runs only on desktops; the 667 px allowance for squeezed cards is deleted, so the scan is stricter. `hud.spec`: the framing tests run without the flag below 1,280 px; 568 x 320, 720 x 600 and 800 x 600 added to the name, icon and key cap tests; the "no names at 667" rule became "all or none by the 39 px floor", which is the same rule applied to wider cards. Nothing is weakened |
| AI-tells pass (ai-tells.md Part 8) | no new player strings or art. The tray keeps the HUD's shapes and palette. Nothing found |

## Findings, most severe first

1. **minor, fix soon after (one line): a button jump from home snaps the zoom.** Jumps ease the centre with
   `easeOutCubic`, so most of the way, and with it the whole 300 lu ease zone, passes in the first frames. At 844 x 390
   and 667 x 375 the view zooms 20-25 % in 4-5 frames (about 80 ms) each time the player taps Follow or the minimap
   from home. The pan is fast then too, so it reads as a quick pull rather than a fault. It is the least calm moment of
   the framing, though, and the owner asked for calm. The 568 px stretch (push 3) halves it there. Under Reduce motion
   the zoom takes 2 frames (13-18 % each), and the follow camera's steps reach 9 % per frame at 568 x 320.
   Fix in `src/render/camera.ts` `update()`, line 723: ease the centre with `easeInOut` whenever the layout has an ease
   zone:
   `(e.kind === 'resume' || this.layout.baseScale < this.layout.scale) ? easeInOut(k) : easeOutCubic(k)`.
   At 844 x 390 that spreads the zoom over about 10 frames (about 2.5 % each). Then `SLOW_JUMP_BELOW_PX` can go.
   Under Reduce motion, make the scale change in one frame (the centre already jumps in 150 ms).

2. **minor, fix soon after: at 568 x 320 the starter tray's cards are 36 px wide.** With 4 cards, one power and no
   Fort, the two-row corner does not engage: its selector wants a Fort or two powers. So stance plus power take the width
   and the three empty slots keep theirs. The cards are 36 x 49 px. That is better than today's 20 x 27, but under the
   44 px rule, in the tray every new player on that phone sees first. Shot: `battle-frame-r1/r3-starter-568x320.webp`.
   Fix in `src/ui/hud/hud.css`: under `[data-frame='2']` at `max-width: 600px`, use the two-row corner with any power or
   Fort (drop the `:has(.hud-fort-slot, … ~ .hud-pw-slot…)` condition there), or narrow empty slots to 24 px. Add the
   starter tray at 568 x 320 to `hud.spec`'s framing test.

3. **nit: `simple-hud` "an offline match 3 on … the wheel fits" is flaky under load.** It reads the emote wheel's sizes
   400 ms after opening; with 3 workers the opening animation was still running (1 fail, then 4 of 4 passes). Fix: wait
   for `wheel.getAnimations()` to finish (or `animationend`) before measuring.

4. **nit: the old phone framing is no longer scanned by `overlap.spec`.** That is right, since no player gets it, but
   `?dev=1&frame=1` now exists only to compare. Say so in the spec's comment so nobody treats it as covered.

## Not checked

WebKit, Firefox and a real phone (the feel in the hand, above all finding 1). A whole Ranked battle without dev hooks (the
tutorial matches, Quick Battles and a Ranked start with hooks were played). The boss intro, the Focus pip and emote
bubbles were not measured during a scale change, only seen.
