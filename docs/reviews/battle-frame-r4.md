PASS (3cbb04d0; head f3c2fda6 adds only the READY line)

# BATTLE-FRAME review, round 4

Production builds of `3cbb04d0` and of its parent on `main-ipy06f` (`d6415a34`, with push 3 and the round 3 `soft` fix),
Chromium, no framing flag (the phone part is live).

Push 4 does what round 3 asked. One thing needs care at the merge, not in the code: the branch was cut before R8's
last HUD commits, so `hud.css` and `hud.spec.ts` conflict with `545b4ed7` (finding 1).

On the R8 verdict: `docs/reviews/r8-flows.md` (SHIP, `7f458d2e`) is pushed on this branch. None of my checks touched the
four places `545b4ed7` changed (the match story's guard, the card still, the army counter and arrow at small sizes, two
tests), so the verdict carries over to `545b4ed7`.

## Checks run

| Check | Result |
|---|---|
| **Starter tray at 568 x 320** (4 cards, one power, no Fort), a normal Quick Battle | cards **36 → 46 px** (49 px tall). One power sits over Back / Hold / Charge, and Army 0/60 stays clear. Nothing overlaps, no price is cut. Shot `battle-frame-r1/r4-starter-568.webp` |
| **Match 1 at 568 x 320**, fresh profile, no dev flag | cards 44 x 59 px in both builds (the tutorial tray's three cards already fitted) |
| **`data-corner` against the old `:has()` rules**: every box in the tray (about 90 elements) at the eleven sizes, full tray and starter tray, animations paused | **identical** at every size and in both trays, except: the 568 x 320 starter tray (the intended fix), and the 568 x 320 full tray's army counter, 4 px higher (54 → 58 px, push 4's own value; see finding 1). The Fort button differs by 1 px at 736, 667 and 568, and by 4 px at 1024 x 600, a size where `data-corner` does not apply. Those are its idle bob caught at another phase, not the rules |
| **Reduce motion**, jump home → mid-lane stepped at 60 fps | the zoom is a cut: the scale is at its target on the first frame, with **0 frames of zoom** at 844 x 390, 667 x 375 and 568 x 320 (round 3: 2 frames of 13-18 %). The follow camera's steps are **0.3-0.5 % per frame** |
| **The calmer follow camera**, normal motion, 25 s of a live battle | at most 1.75 % (844), 1.63 % (667) and 1.21 % (568) per frame, against 1.97 %, 2.69 % and 2.33 % on the parent. The jump is unchanged from the merged `soft` fix: 4.2-4.5 % over 10-11 frames, 3.3 % at 568 |
| **R8's numbers for the arrow and the army counter after a merge** (trial merge of `3cbb04d0` into `545b4ed7` in a scratch tree, not pushed) | the arrow's keyframes merge cleanly (straight up, R8's). **`hud.css` and `hud.spec.ts` conflict** (finding 1) |

## Findings

1. **At the merge (blocks a careless merge, not the branch): keep R8's army counter and arrow test.**
   - In `hud.css` both sides changed the same rule. R8 (`545b4ed7`) has the army counter at
     `bottom: calc(100% + 59px)` under the old `:has()` selector, "with room for Safari's own rounding". Push 4 has
     `58px` under `.hud-tray[data-corner] .hud-army-count`, plus its own `hud-power-nudge-up` keyframes.
     Resolve with push 4's selector and R8's value:
     `.hud[data-frame='2'] .hud-tray[data-corner] .hud-army-count { bottom: calc(100% + 59px); }`.
     Keep R8's `hud-power-nudge` keyframes (straight up). Push 4's `hud-power-nudge-up` can stay if it is the same
     motion, but one nudge is enough.
   - In `hud.spec.ts`, keep R8's test, which measures the corner at **every step** of the nudge. Push 4's pins only
     the top of the nudge.
   - Then run `hud.spec` at 568 x 320 in Chromium and in WebKit (Safari's rounding was the reason for 59).

2. **nit: the parent build's camera did not take Reduce motion in my runs** (`reduceMotion` read false after the
   setting was saved), while push 4's did. It may be my harness on that build, since round 3's build took it. But if
   the `soft` merge changed how the setting reaches the camera, push 4 fixes it. No action, unless the e2e
   reduce-motion camera test fails on `main-ipy06f`.

## Not checked

WebKit and a real phone. I did not rerun the e2e specs: the builder reports them green, and my checks were the three asks.
