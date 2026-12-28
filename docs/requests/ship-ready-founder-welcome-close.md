# Request: the founder welcome's close button takes taps on short screens (SHIP-READY to the founder screens' owner)

**From:** SHIP-READY (`ship-ready`), found by the new founder e2e (`tests/e2e/founder.spec.ts`). **To:** the owner of
`src/ui/screens/founder/founder.css` (the founder screens, WP9), or the orchestrator. **Status:** proposed, with the
exact one-line fix below. Behind the founder switch, so no player sees it today; it must land before the switch-on.

## The problem

On short landscape screens (844x390 and 844x340, the two-column welcome) the Founders' Wall picture on the right lies
over the close button in the card's top-right corner, and it is painted above it: `document.elementFromPoint` at the
button's centre returns the wall's `<svg>`, so a tap on the X does nothing. At 1280x720 the button is on top and works.
Play still closes the welcome, so nobody is stuck, but an X that ignores taps breaks "immediate feedback on every tap".

Reproduce: `?dev=1&founder=1#screens/founder-welcome` at 844x390, tap the X.

## The fix

```diff
--- a/src/ui/screens/founder/founder.css
+++ b/src/ui/screens/founder/founder.css
@@ .fd-card__close {
   position: absolute;
   top: 6px;
   right: 6px;
+  z-index: 2;
 }
```

Checked by injecting the rule on the production build: the element at the button's centre is then the button's own
icon at 844x390, 844x340 and 1280x720. The X still sits on the corner of the wall picture on phones; if that reads
crowded, the wall could also take `margin-right: 40px` in the two-column layout, which is the screen owner's call.

## Test

`tests/e2e/founder.spec.ts`, "the welcome also closes with its close button", is marked `test.fail` on the phone size
with a pointer to this file. Once the fix lands Playwright reports it as "expected to fail but passed": remove the
`test.fail(...)` line then.
