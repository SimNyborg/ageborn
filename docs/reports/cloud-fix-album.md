# Cloud builder FIX-ALBUM: report

## Round 1

READY FOR REVIEW: 57dd57fd0c58d73f84c76d46bf28bcc00e250c08 Card Album age-chip jump made engine-proof (albumJump), unit tests, engine-variant e2e spec, merged with origin/main-ipy06f

### The bug

`tests/e2e/album.spec.ts` failed on WebKit in CI run 51796024987 (job 160131272435): the first chip jump
(Industrial, 844x390) left the age 911 px below the sticky bar. On the retry the first four jumps landed and the
test then ran out of its 30 s budget, so the failure is timing-dependent. The trace artefacts could not be
fetched from this environment (the artefact host is blocked), so the cause below is reasoned from the code and
reproduced on Chromium by making it behave the way WebKit may.

### Cause (candidates, all covered)

The old `jump()` added `.is-measuring` (lays every lazy section out for real), called
`sec.scrollIntoView({ behavior: 'smooth' })` in the same tick, and removed `.is-measuring` two frames later
while the smooth scroll was still running. Ways WebKit can end that short:

1. **A layout change cuts the smooth scroll short.** Removing the pass (and lazy sections rendering in as they
   enter the viewport) changes layout mid-scroll. WebKit has no scroll anchoring (`overflow-anchor`) and can
   stop or keep a stale target. Most likely cause: it fits the timing-dependent failure and the size of the miss.
   *Fix:* the pass is held until the scroll has settled, so nothing moves under it; then one instant
   correction if the landing is off.
2. **The target is read before the measuring pass applies** (skip state updated at the next rendering update).
   *Fix:* after applying the pass the jump waits a frame before it reads the target; the final check reads it
   again after the pass has gone.
3. **The smooth scroll is handed to the wrong scroller, or never starts.** `scrollIntoView` walks every
   scrolling ancestor. *Fix:* the jump computes `scrollTop` itself (layout offsets up to `.ui-screen__body`
   plus `scroll-margin-top`, clamped) and calls `scrollTo` on that scroller only. A scroll that never moves is
   caught by the settle check and corrected.
4. **No `scrollend`** in older WebKit. *Fix:* settle = `scrollend` where present, else six still frames,
   with a 1.6 s timer cap.
5. **`contain-intrinsic-size: auto` not remembering sizes**, so sections above shrink back to 420 px when the
   pass goes. *Fix:* the final check runs a frame after the pass has gone and corrects once.

### What changed

- `src/ui/screens/collection/albumJump.ts` (new): `startJump` (wait for the measuring frame, scroll, settle,
  release, check, correct once; a wheel or touch cancels the correction), `sectionTop`, `clampTop`,
  `needsCorrection`. DOM-free apart from a small scroller interface, so it runs in unit tests.
- `src/ui/screens/collection/CardDex.tsx`: `jump()` uses it; the pass is released by the jump, not by a
  two-frame timer. A new jump or an unmount cancels the one in flight. The open-at-an-age jump (from Army) is one
  instant jump instead of four repeated ones. Reduce motion stays instant. No CSS or string changes.
- `src/ui/screens/collection/albumJump.test.ts` (new, 14 tests): landing with and without `scrollend`; a scroll
  900 px short is corrected exactly once with an instant scroll; a scroll that never starts; the target read
  after the measuring frame and again after the release; instant jumps; wheel/touch cancel; cancel is
  idempotent and leaves no listeners or timers; the timer cap.
- `tests/e2e/album-jump-engines.spec.ts` (new): five cases installed before the app loads at 844x390, three
  jumps each: smooth scroll cut short after 60 ms, smooth scroll that never moves, no smooth scrolling,
  measuring pass applied 50 ms late, no `scrollend`. It also runs in CI's WebKit project.

### Measured (Chromium, this environment)

- `album.spec.ts`: 2/2 pass (844x390, 1280x720), also after the merge.
- `album-jump-engines.spec.ts`: new code 5/5 pass. **Old code fails 3/5** (cut short: 4060 px off; never
  started: 4060 px off; late layout: 1189 px off). The `instant` and `no-scrollend` cases pass with both; they
  guard the new fallback paths.
- Scroll calls during the four album.spec jumps: only `smooth` calls on the scroller at both sizes, no correcting
  scroll, so nothing changes on screen on Chromium.
- Reduce motion: each jump lands at 0 px within 50 ms. Army → Industrial → album: 0 px at the first check (50 ms).
- Captures at 844x390 and 1280x720 (mid-scroll and settled) checked by eye: the tapped age sits right under the
  bar with its chip lit.
- `npm run typecheck`, `npm run lint` clean; `vitest src/ui` 1084 pass, `vitest tests` 158 pass.

Not tested here: real WebKit (none in this environment). CI's WebKit run on main-ipy06f after the merge is the
final check.
