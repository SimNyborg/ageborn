# Cloud builder FIX-ALBUM: report

DONE fix-album (2026-12-26): REV-ALBUM round 6 PASS on 1f25121d78bdfc7f36cf030859f7cb258e192c15, merged on main-ipy06f; orchestrator wrote DONE fix-album. Probe runs on the fix: 51984165976, 51986649954 and 51990106332 green; 51988221915 failed only tester.spec.ts:63 (portraits pass). Open nits (not blocking): re-measure or clear kept sizes when the measure key changes without a jump; add `locale` to the measure key when Danish lands.

## Round 6 (WebKit landing miss after a filter)

READY FOR REVIEW: 1f25121d78bdfc7f36cf030859f7cb258e192c15 round 6 (docs/feedback/fix-album.md "Round 6"): kept section sizes are plain px, so a section's remembered size from before a filter cannot move WebKit's landing; the filter test checks every lazy section's height; E2E probe green twice in a row: runs 51984165976 (0afbcf96) and 51986649954 (1f25121d)

### Root cause

Probe run 51980150670 failed the jump after Missing at 1280x720 by 217 px. The cause shows in Chromium too, where
scroll anchoring hides it:

- `keepSizes` gave each section `contain-intrinsic-size: auto <h>px`. With `auto`, a section the engine has drawn
  keeps its last remembered size, and that beats the px fallback. Stone and Bronze are drawn when the album opens
  (All), so after Missing they stayed at their All heights while lazy: 928 and 924 px instead of 708 and 706 at
  1280x720, one tile row (about 220 px) too tall each. The measuring pass read the right heights (708/706), but the
  sections used the stale remembered ones as soon as the pass let go.
- The jump read its target from that layout and landed on it. Jumping to Medieval, Bronze sits right above it and
  comes within the engine's drawing margin, draws in at its real height, and the content below moves up 218-220 px.
  Chromium's scroll anchoring keeps the view on Medieval. WebKit has no scroll anchoring, so Medieval ended about
  217 px off; when that happened after the follow-up check had ended, nothing corrected it. That matches the probe.
- Not the glide (it is cut by nothing here) and not a late layout after the filter: the heights were wrong, not late.

Chromium trace before the fix (my diagnostic spec, 1280x720, after Missing): the jump to Cosmic ends with section
heights `928,924,746,731,744,719,719,719`; the jump to Medieval then sees Bronze and Stone drop to 706 and 708 while it
runs and has to correct (`auto:1516`). After the fix: `708,706,746,731,744,719,719,719` from the start, and the
Medieval jump is `auto:2014 smooth:1516` with no correction.

### Fix

`keepSizes` (CardDex.tsx) now sets `contain-intrinsic-size: <h>px`, without `auto`. The pass's measure is the truth
for the shown cards and the width (both in the measure key), and a drawn section shows its real height regardless.
The stylesheet keeps `auto 420px` for the album before any jump. Trade-off: after a filter or resize without a jump,
lazy sections keep the last measured sizes until the next jump measures again; with `auto` they kept equally stale
remembered sizes, so nothing gets worse.

### Guard (tests as strict as before, one check added)

The filter test (`album.spec.ts`, both sizes) now also checks, after each post-filter jump, that every section's lazy
height equals its laid-out height (within 2 px). On the old code it fails in Chromium with `stone: 928/708` and
`bronze: 924/706`; it passes on the fix.

### The WebKit loop

| Probe run | Head | What | Result |
|---|---|---|---|
| 51983229283 | 3f0b1031 | merged main, no fix (baseline) | cancelled by the next push |
| 51984165976 | 0afbcf96 | fix + a temporary diagnostic spec (6 x the filtered jump at 1280x720, logging heights, scroll calls and `scrollend`) | 54/54 passed; diagnostics 36/36 jumps landed, every Medieval jump `auto` then `smooth` with no correction, heights `699,696,734,...` (WebKit's own) |
| 51986649954 | 1f25121d | fix, diagnostics removed, merged main | 36/36 passed (10.0 min) |
| 51988221915 | 26266216 | this report only | every album test passed; 1 failure: `tester.spec.ts:63` (troop portrait img 0 wide, line 90), the portrait issue the orchestrator gave to its separate portraits pass (round 5 note); not album code |

WebKit detail from the diagnostics: the pre-jump's own `scrollend` arrives mid-glide (for example `scrollend@1848` on
the way from 1995 to 1497), and round 4's rule (settle only at the target) ignores it as intended.

### Checks (merged tree 1f25121d)

| Check | Result |
|---|---|
| typecheck, lint | clean |
| vitest `src/ui` | 84 files, 1183 tests |
| album.spec + album-jump-engines.spec + tester.spec.ts:63, Chromium, `--repeat-each=5`, no retries | 60/60 |
| captures, Missing then Cosmic then Medieval, 844x390 and 1280x720 | Medieval Age right under the bar, its chip lit |

## Round 4 (review round 3 FIX)

READY FOR REVIEW: adb58766e053307b0eda6a161eef68e5023cf7e4 round 4 (docs/reviews/fix-album.md "round 3: FIX"): FIX 1, the glide is back (a `scrollend` counts only at the target), with a unit guard and an e2e guard; both nits; merged with origin/main-ipy06f

### FIX 1: every long jump teleported

Confirmed, and the reviewer's diagnosis holds: the instant pre-jump to the glide start fires its own `scrollend`
after `begin` has started listening, `onSettled` took it, and the check "corrected" the glide with an instant scroll.
My round 3 capture claim ("short and smooth") came from stills and was wrong.

- **Fix** (`albumJump.ts`): `scrollend` goes to `onScrollEnd`, which settles only when the scroller is at the target
  (within `LAND_TOLERANCE`). Every other stop, a cut-short glide or a stale target, is left to the quiet-frames watch,
  which already catches it and then corrects.
- **Unit guard** (`albumJump.test.ts`, 24 tests): the fake scroller now fires its own `scrollend` a frame after an
  instant scroll, as browsers do. A new test checks that the pre-jump's `scrollend` does not replace the glide (calls
  stay `auto` then `smooth`, no instant scroll after), that the glide passes at least three positions, and that
  listeners are gone at the end. A second new test checks that a `scrollend` away from the target (a cut-short glide)
  is caught by the quiet frames and corrected. On the round 3 code, the new test and the old glide test both fail.
- **e2e guard** (`album.spec.ts`, one new test at 844x390): logs the album scroller's `scrollTo` calls and its scroll
  positions for a long jump (Cosmic). It fails when any scroll call follows the `smooth` one, and it requires at least
  three positions from the glide start to the target. On the round 3 code it fails with
  `auto:7061 smooth:7321 auto:7322`, the reviewer's trace.
  The page only sees the scroll on the frames it draws, while the smooth scroll runs off the main thread. With the
  CPU 4x throttled, the album draws a frame every 200-430 ms right after a jump, and the 250 ms glide then showed only
  its two ends in 3 of 6 runs, with no wrong call. So the position check runs when the page drew at least four frames
  in the glide's first 300 ms (that puts at least two inside a 250 ms glide), and otherwise records an annotation; the
  call order, which is what the bug broke, is checked on every run.
- **scrollTop traces** (Chromium, unthrottled, the new code), as the reviewer asked instead of stills:
  - 844x390, Cosmic: `auto:7061 smooth:7321`, positions `7061 7165 7269 7284 7309 7314 7321`.
  - 1280x720, Cosmic: `auto:6282 smooth:6780`, positions `6282 6430 6630 6724 6756 6763 6778 6780`.

  No instant scroll follows the smooth one at either size.
- **Cost:** I did not repeat the reviewer's long-task probe; the reviewer measured this exact patch at 12.0-12.8 s of
  long tasks, longest 477-528 ms (round 3 without it: 12.6-13.5 s, 451-555 ms), so the glide costs nothing measurable.

### Nits

- `CHECK_CAP_MS`: the comment now says that where frames stop (a hidden tab), a jump that looks done keeps its wheel
  and touch listeners until the 4 s timer, and that this is harmless because they can only end the jump.
- Capture claims: this round's motion claims come from the scrollTop traces above, not stills.

### Checks (merged tree)

| Check | Result |
|---|---|
| typecheck, lint | clean |
| vitest `src/ui` | 81 files, 1151 tests pass (albumJump 24/24) |
| album.spec + album-jump-engines.spec + tester.spec.ts:63, Chromium, `--repeat-each=10`, no retries | 120/120 (6.5 min) |
| new glide test, unthrottled, `--repeat-each=10` | 10/10, position check ran in all 10 |
| new glide test on the round 3 code | 3/3 fail (as it should) |
| album.spec + album-jump-engines.spec, CPU 4x, 1 worker, `--repeat-each=3` | 33/33 (9.2 min; the glide test ran its call check every time, its position check was skipped as described) |
| after merging main-ipy06f again (112 files, incl. GeneralPanel, HomeScreen): typecheck, lint, vitest `src/ui` | clean; 83 files, 1171 tests |
| same merged tree: album.spec + engines + tester.spec.ts:63, `--repeat-each=3` | 36/36 |
| captures after a Cosmic jump, 844x390 and 1280x720 | Cosmic Age right under the bar, its chip lit, at both sizes |
| WebKit | not run: no WebKit in this session |

## Round 3, addendum

READY FOR REVIEW: b8e7306aeeb2815f3063b6e5b2c06ce8a3180b13 round 3 addendum (docs/feedback/fix-album.md "Round 3, addendum"): round 3 checked against CI run 51919095274, merged with origin/main-ipy06f bebb6b7e; no code change, findings on tester.spec.ts:63 below

### Round 3 against run 51919095274

That run is on 55d64516, which has none of round 3 (one-frame pass, glide, memoized sections, frame-capped check,
split album.spec). Its failures are the same kind round 3 answers: every album failure is the 30 s test budget
running out (the Chromium 1280x720 retry ran out inside the `sectionTops` poll; the WebKit `interrupted` case ran out
before the album even opened, at `expect(dex).toBeVisible()`, which is a slow runner, not a landing). No failure shows a
wrong landing. The other main-ipy06f runs since 2026-12-25 22:00 (51861690682, 51861738438, 51919142073, 51921711853,
51922199428, job logs read) fail the same way and only on old album code. No CI run has executed round 3 yet:
fix-album has no workflow runs, so the WebKit numbers for round 3 can only come from the orchestrator's CI.

### tester.spec.ts:63 (WebKit, portrait img 0 wide)

- **It is not one failure in a row.** Of the seven main-ipy06f e2e logs read, only 51919095274 (55d64516) fails it;
  bbf84c8f, run 30 s later on nearly the same tree, passes it, and so do the four runs after. It failed on both
  attempts of that one run, so a slow runner or a state that lasted the run, not code that is broken in WebKit.
- **e7ef80bb is not the portrait change.** It is the p7-audio merge (music.menu files and `eleven.gen.ts`). The rule
  that gives the troop portrait its box (`.gen-tile__art > .ui-art { width: 56px; height: 56px }`, general.css) came in
  732f944a on 2026-12-22 and is an ancestor of 55d64516, so the fix the test guards was present when it failed.
- **No link to the album's section heights.** The Customize grid has no `content-visibility`. In the album, measured
  with the pass on in Chromium, the eight section heights stayed exactly the same (986, 995, 1008, 1021, 1063, 1063,
  1049, 1036 px at 844x390) while the loaded portraits went from 0 to 272 (reads at 0, 0.3, 1, 3 and 6 s). Portraits
  are absolutely placed in `aspect-ratio: 1` boxes, so an image loading, sharpening or resizing cannot move a section.
- **What a 0 box can be.** `toBeVisible()` passed on line 88, and Playwright counts an element visible only with a
  non-empty box, so the img had a size and lost it before `boundingBox()` on line 89. In Chromium the troop tile reads
  56x56 art and a 52 px img at every 100 ms step for 1.2 s, so the box itself is right. A box that is there and then
  gone fits the img being swapped or removed between the two calls: `useSharpen` inserts an `under` img before the
  art img (`.first()` then names a different element) and removes it after the fade, and the lazy list
  (`LIST_PORTRAITS_LAZY`) drops a tile's portrait when it reads the tile as far from view, which on a slow frame is the
  same misread fling guard as in `docs/requests/fix-album-portrait-fling.md`. I could not confirm which one without
  WebKit, so I changed nothing in CardTile/portraitPx (not my WP) or in tester.spec.ts.
- **Suggestion for the owner of tester.spec.ts**, if it fails again: read the box in the same poll as the visibility
  (`expect.poll(() => img.boundingBox().then((b) => b?.width ?? 0)).toBeGreaterThan(20)`), which still fails on a real
  0 x 0 but not on a swap between two calls; and the trace of a failing run would show which img it was.

### Checks (merged tree, a1e11a50 plus this report)

| Check | Result |
|---|---|
| typecheck, lint | clean |
| vitest `src/ui/screens/collection` | 22/22 |
| album.spec + album-jump-engines.spec + tester.spec.ts:63, Chromium, `--repeat-each=10`, no retries | 110/110 (5.6 min) |
| same, WebKit | not run: no WebKit in this session (see round 3) |
| album code since the round 3 captures | unchanged (the merge only added the feedback file), so the round 3 captures at 844x390 and 1280x720 still apply |

## Round 3

READY FOR REVIEW: 94a46a193c7b6357893d1059f1a14192a33e4516 round 3 (docs/feedback/fix-album.md "Round 3"): the album jump made lighter on slow engines (one-frame measuring pass, short glide, memoized sections, frame-capped check), album.spec split, engine case no-measure, portrait request; merged with origin/main-ipy06f

### What failed

Runs 51861690682 and 51861738438 (job logs read; the `playwright-report` artifacts cannot be downloaded from this
session either, the artifact host is blocked, and no WebKit exists here). Every failure is a **30 s test timeout**,
not a wrong landing: `album.spec` (1280x720) ran out during a poll or a click after the Missing filter, and the
`interrupted` engine case ran out in its 1 s hold check. A `page.evaluate` or click "timing out" there is the test's
whole budget ending while the page was busy, not one call hanging for 30 s.

### Root cause (measured on Chromium with the CPU throttled 4-6x)

After every jump the page stays busy for seconds, and one test packed a boot, six jumps and a filter into one 30 s
budget. Where the work goes (CPU profile of one jump, 6x): about half native layout and paint, the rest mostly the
portraits sharpening (`watchPortraitBox` forcing layout through `clientWidth`, the composite's `toDataURL` and
`drawImage`) and the tiles re-rendering. Four parts of that came from my jump:

1. **The measuring pass was held for the whole smooth scroll** (since round 1). With all 272 tiles laid out, each
   layout a frame needed (the portraits read their boxes every frame) laid out the whole album. In WebKit, which paints
   in software in CI, it also meant painting the 208 Missing tiles with their CSS `filter` along the whole path, which
   matches where CI failed (the jump after Missing, at 1280x720). Fix: the pass lasts one frame. In the frame after it
   is applied, `measured` keeps every section's height (all read before any is written) and drops the class, and only
   then does the scroll start, over lazy sections whose sizes are already right.
2. **The smooth scroll crossed the whole album.** On a slow engine the portraits' fling guard (rest = 120 ms without a
   scroll event) reads every long frame as rest, so tiles the scroll only passes over start their full sizes, which
   makes the next frame longer still. Fix: a long jump goes instantly to within 0.75 screens of the target
   (`GLIDE_SCREENS`) and glides in from there. The guard itself is not my file: request filed
   (`docs/requests/fix-album-portrait-fling.md`).
3. **Every change of the lit chip re-made all 272 tiles** (at the tap and for every section a scroll passes). Fix: the
   sections are memoized on what they show.
4. **A real landing bug on slow frames:** the check after the scroll had a 500 ms cap, which on 250 ms frames ended it
   after two frames, before the sections near the landing drew in. The engine case `no-measure` caught it at 4x
   (+1189 px, still there 1 s later). Fix: capped at 40 frames, with a timer (4 s) only for a hidden tab where frames
   stop. A unit test on 250 ms frames fails with the old cap.

Not caused by the jump, and not fixed here: each landing still costs the portraits' sharpening (a few seconds at 6x),
which is why the request matters for slow devices.

### Tests

- `album.spec.ts` is split per size into "the first jump after the album opens lands" (four jumps) and "after a filter
  the next jump measures again and lands" (one jump to measure, the filter, two jumps). Every check is kept; nothing is
  skipped and no timeout is longer.
- `album-jump-engines.spec.ts`: `late-layout` (the class landing 50 ms late) no longer fits a one-frame pass. It becomes
  `no-measure` (the pass has no effect at all, and no scroll anchoring), which is stricter. Six cases, each with the
  1 s hold check.
- `albumJump.test.ts`: 22 tests (new: `measured` runs in the measuring frame before the target is read and before the
  scroll, a cancel before that frame runs nothing, the glide start, slow frames, the frame cap).

### Numbers (Chromium; no WebKit here)

| Run | Result |
|---|---|
| both specs, unthrottled, `--repeat-each=10` | 100/100 passed |
| both specs, CPU 4x, `--repeat-each=5`, 1 worker | 50/50 passed |
| both specs, CPU 6x, `--repeat-each=5`, 1 worker | 48/50 passed; 2 were 30 s budget timeouts (no-measure, filter test at 1280x720), no wrong landing |
| round-3 code before the split, CPU 6x, 2 workers, `--repeat-each=3` | 5 of 6 runs of the single album.spec timed out at 30 s (the symptom CI shows); after the split, same load: 3 of 12 album.spec runs timed out, all at 1280x720 |

Frames during the measured jumps, 6x (rAF over 2 s, two runs each, new vs round 2):
first jump 13-16 frames vs 8-10, longest 1000-1117 ms vs 1217-1333 ms; the jump after the filter 16-20 frames vs 11-14,
longest 450-633 ms vs 867-1000 ms.

Per-step wall time of the old single album.spec at 6x, 1 worker: 844x390 about 31 s vs 38 s (round 2); 1280x720 about
42 s for both. A whole run with real clicks: about 35 s vs 40-44 s of long tasks.

Checks: typecheck and lint clean; `vitest src/ui` 1149 pass (after the merge); both album specs 10/10 after the merge.
Captures at 844x390 and 1280x720 of a long jump (mid-glide and settled): the age lands under the bar with its chip lit,
and the glide is short and smooth.

What I cannot show here: WebKit itself. CI's WebKit run after the merge is the check. If it still runs out of time, the
portraits' request is the next lever, not the jump.

## Round 2

READY FOR REVIEW: 30a8f4cadd44c46ca539a1ac3f8ebd94b62fdff4 REV-ALBUM round 1 FIX 1 and nits: measured sizes kept as fallbacks, the check follows late redraws, width in the measuring key, `forget-sizes` engine case, merged with origin/main-ipy06f

### FIX 1 (sizes not remembered after the pass)

Reproduced: with the reviewer's `forget-sizes` mode as a new engine case, the round-1 code lands and then drifts to
1189 px off (the same number REV-ALBUM measured). Changes:

- `CardDex` `release`: when the pass ends, each section keeps its measured height (`offsetHeight`, unaffected by the
  screen's easing transform) as its inline `contain-intrinsic-size: auto <h>px`. An engine that remembers the size
  still uses the remembered one (`auto`); one that does not falls back to the real height, not 420 px.
- `albumJump`: after the release the jump reads the target every frame and corrects with an instant scroll whenever it
  is off by more than 4 px, until the target has stayed put for 3 frames (`CHECK_STABLE_FRAMES`), capped at 500 ms
  (`CHECK_CAP_MS`). A wheel or touch still cancels it.
- The measuring key includes the album's width, so a rotate or resize measures again instead of keeping stale fallbacks.
- `album-jump-engines.spec.ts`: new case `forget-sizes` (`overflow-anchor: none` everywhere, and
  `contain-intrinsic-size: 420px !important` while measuring), and every case now checks the landing still holds 1 s
  later.

### Nits

- House style: single quotes, long lines in the three new files.
- An instant jump with a measuring frame skips the second scroll when the target did not move.
- `ignoreHand`: a touch or wheel on `.dex-bar` (the chip strip's own drag) does not cancel the jump.

### Measured (Chromium, after the merge with main-ipy06f)

- `album.spec.ts` 2/2; `album-jump-engines.spec.ts` 6/6 (each landing holds 1 s later). Round-1 code fails
  `forget-sizes` at 1189 px.
- Scroll calls on the scroller during album.spec's four jumps at 844x390 and 1280x720: only the four `smooth` calls,
  no correcting scroll, so nothing changes on screen on Chromium. Captures of the settled jumps checked by eye.
- Unit tests 18/18 (new: late redraws are followed until stable, the check cap, the ignored strip touch, a single scroll
  for an unchanged instant target). `vitest src/ui` 1093 pass; typecheck and lint clean.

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
