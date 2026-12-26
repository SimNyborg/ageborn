# Review: fix-album (Card Album age-chip jump on WebKit)

Reviewer: REV-ALBUM (cloud). Sections are added newest last.

## fix-album round 1: FIX

Reviewed `57dd57fd0c58d73f84c76d46bf28bcc00e250c08` (b048fd1f plus a merge of main-ipy06f), trial-merged onto
origin/main-ipy06f `6e08463a`: clean merge.

### How I checked

- `npm run typecheck`, `npm run lint`: clean. `vitest src/ui`: 73 files, 1085 tests pass (albumJump.test.ts 14/14).
- Chromium (`/opt/pw-browsers/chromium`): `album.spec.ts` 2/2, `album-jump-engines.spec.ts` 5/5. Baseline before the
  merge: `album.spec.ts` 2/2 on old code as well.
- A scratch spec of my own (not committed) running album.spec's full sequence (industrial, future, bronze, gunpowder,
  Missing, cosmic, medieval) at 844x390 and 1280x720, checking the landing and that it still holds 1 s later, in
  WebKit-like modes the builder's variants do not cover:
  - `no-anchor`: `overflow-anchor: none` everywhere (WebKit has no scroll anchoring). New code: 14/14 jumps land and hold.
  - `anchor-interrupt`: no anchoring plus the smooth scroll cut short twice (60 ms and 200 ms). 14/14 land.
  - `reduce`: Reduce motion. 14/14 land, only `auto` scrolls on the scroller.
  - `forget`: no anchoring plus `contain-intrinsic-size: 420px` while `.is-measuring` is on, which drops the
    last remembered size, so after the pass the sections are 420 px placeholders again until drawn. **New code fails
    the first jump at both sizes** (see FIX 1).
- Screenshots of the Industrial jump mid-scroll and settled at both sizes, with and without Reduce motion: the age
  sits right under the bar with its chip lit; Chromium shows one smooth `scrollTo` and no correcting scroll, so its
  look is unchanged.

### What holds

- The scroll goes to `.ui-screen__body` only, with a target computed from layout offsets (no ancestor walk, no
  transform skew), clamped to the reachable range.
- The target is read after the measuring pass has applied (one frame), and again after it is released.
- Settling is `scrollend` or six still frames, with a 1.6 s cap, so a missing `scrollend` or a scroll that never
  starts cannot hang the jump; a new jump, a wheel, a touch or an unmount cancels cleanly (no stray listeners or
  timers; unit tested).
- Holding the pass until the scroll settles removes the old "layout changes under a smooth scroll" cause; the cut-short,
  never-started, late-layout and no-scrollend paths all land on Chromium, and the old code fails three of them.

### FIX

1. **The one-time correction runs before the lazy sections near the landing have redrawn, so if WebKit does not keep
   the sizes measured during the pass, the landing drifts after the correction and nothing corrects it again.**
   Evidence: in `forget` mode the first jump passes the poll for a moment and then sits at +1189 px (844x390) and
   +1577 px (1280x720), still there 1 s later. Section heights after the jump: `420,420,1008,1021,...`: the correction
   was computed with Medieval and Gunpowder as 420 px placeholders, then both drew in (+588 and +601 = 1189 px) and,
   with no scroll anchoring, pushed Industrial down. The old code in the same mode passes the first four jumps (it
   failed only at Cosmic), so in this mode the change makes the first jump worse. This mode is not far-fetched: WebKit's
   own notes on `contain-intrinsic-size` say `auto` only applies with `content-visibility: auto`
   ([WebKit wiki](https://trac.webkit.org/wiki/CSSContainIntrinsicSize?format=txt)), and the spec's handling of the
   remembered size while an element is `visible` changed several times (CSSWG #7807, #8407); whether WebKit records
   it during `.is-measuring` (`content-visibility: visible`) is exactly what we cannot test here. The report lists this
   as cause 5, but "check once a frame after the release" does not cover it, and no engine variant exercises it.
   **Fix (verified):** when the pass is released, write each section's measured height as its fallback size, so a
   forgotten remembered size falls back to the real one instead of 420 px. In CardDex `release`:
   ```ts
   release: () => {
     if (box.classList.contains('is-measuring')) {
       for (const s of Array.from(box.querySelectorAll<HTMLElement>('[data-dex-age]'))) {
         s.style.containIntrinsicSize = `auto ${Math.round(s.getBoundingClientRect().height)}px`;
       }
     }
     box.classList.remove('is-measuring');
   },
   ```
   With exactly this patch on the trial merge, `forget` lands and holds 7/7 jumps at both sizes, and `album.spec.ts`
   still passes 2/2 on Chromium (where the remembered size wins anyway, so nothing changes on screen). Also:
   - put the album's width in `shownKey` (or clear the inline sizes on resize), so a rotate re-measures instead of
     keeping stale fallbacks;
   - make the final check robust to late redraws: after the release, re-read the target each frame until it has been
     the same for three frames (cap about 500 ms, still cancelled by a hand) and correct whenever it is off, instead of
     exactly once; this also covers any other late layout change WebKit may make;
   - add a `forget-sizes` case to `album-jump-engines.spec.ts` (`.dex.is-measuring .dex-age { contain-intrinsic-size:
     420px !important }` plus `* { overflow-anchor: none !important }`) and keep the "holds 1 s later" check in it, so
     the case is guarded.

### Nits

- `albumJump.ts`, `albumJump.test.ts` and `album-jump-engines.spec.ts` use double quotes and narrow wrapping; the rest
  of `src/ui` uses single quotes and long lines. Match the house style.
- With `wait` and an instant jump (Reduce motion, first jump) the scroller gets the same `auto` scroll twice. Harmless;
  skip the second when the target has not changed.
- The chip strip sits inside the scroller, so a touch that drags the strip while a jump settles cancels its correction.
  Acceptable, but listening on `touchstart` outside `.dex-bar` only would keep the correction.

### Confidence that WebKit lands

As is: moderate. It covers an interrupted smooth scroll, a stale target, the wrong container and a missing
`scrollend`, which are the likely causes of the 911 px miss, and it holds with no scroll anchoring. It fails if WebKit
does not keep the remembered sizes from the measuring pass, and that cannot be ruled out from here. With FIX 1 the
landing no longer depends on that, and I would rate it high. CI's WebKit run stays the final check.

## fix-album round 2: PASS (merge-ready 30a8f4cadd44c46ca539a1ac3f8ebd94b62fdff4)

Reviewed `30a8f4ca` (9d0d85e6 plus a merge of main-ipy06f), trial-merged onto origin/main-ipy06f `b02b03f6`: clean.

### How I checked

- `npm run typecheck`, `npm run lint`: clean. `vitest src/ui`: 74 files, 1093 tests pass (albumJump 18/18).
- Chromium: `album.spec.ts` 2/2, `album-jump-engines.spec.ts` 6/6 (including the new `forget-sizes` case, each landing
  re-checked 1 s later).
- My scratch spec (album.spec's full sequence of six jumps plus the Missing filter, landing and holding 1 s later, at
  844x390 and 1280x720): `no-anchor`, `forget`, `anchor-interrupt` and `reduce` all pass at both sizes (round 1 failed
  `forget` at +1189 / +1577 px). One harder mode added this round, `no-measure` (`.is-measuring` has no effect at all,
  no scroll anchoring, so every lazy section near the landing redraws after the scroll): 14/14 jumps land and hold,
  so the follow-until-stable check alone can now chase late redraws.
- Code read: `keepSizes` writes `contain-intrinsic-size: auto <offsetHeight>px` only after a real measuring pass, so
  an engine that remembers sizes keeps using them (nothing changes on Chromium; album.spec still sees only the smooth
  scroll) and one that forgets falls back to the real height; the check after the release re-reads the target each
  frame, corrects whenever it is off by more than 4 px, and ends after 3 stable frames or 500 ms; the width is part of
  the measuring key; the double instant scroll is gone; house style now matches.

### What holds

Everything from round 1, plus FIX 1 in both layers (real fallback sizes, and a check that follows late redraws), now
guarded by an engine case.

### Nits (not blocking)

- `ignoreHand` also ignores a `wheel` over `.dex-bar`. The bar sits inside the scroller, so a mouse wheel over the bar
  during a jump scrolls the album without cancelling it, and the settle check then snaps back to the target (within
  the 500 ms window). Ignoring only `touchstart` on the bar (the strip's sideways drag) would avoid that.
- The inline fallback sizes stay from the last measuring pass until the next jump re-measures after a filter change.
  Only matters in an engine that forgets sizes, and the follow-up check covers it.

### Confidence that WebKit lands

High. The jump no longer depends on smooth scrolling finishing, on `scrollend`, on the timing of the measuring pass,
on scroll anchoring, or on WebKit keeping the remembered sizes. Every one of those was made to fail on Chromium and
the jump still landed and held. What I could not test is real WebKit itself. CI's WebKit run after the merge is the
final check.

## fix-album round 3: FIX

Reviewed `94a46a193c7b6357893d1059f1a14192a33e4516` (210d9e1e plus a merge of main-ipy06f), trial-merged onto
origin/main-ipy06f `d410a4a9`: clean. No WebKit here (and the CI artifacts are blocked for me too), so everything
below is Chromium, partly with the CPU throttled through CDP.

### How I checked

- `npm run typecheck`, `npm run lint`: clean for the builder's files. `vitest src/ui`: 81 files, 1149 tests pass
  (albumJump 22/22).
- `album.spec.ts` + `album-jump-engines.spec.ts`, unthrottled, 3 workers, `--repeat-each=5`: 50/50.
- The same two specs with the CPU throttled (a `beforeEach` sets `Emulation.setCPUThrottlingRate`, copies of the specs
  only): 4x, 1 worker, `--repeat-each=2`: 20/20. 6x, 2 workers on this 4-core box, `--repeat-each=2`, two runs: 15/20
  and 19/20; every failure is the 30 s test budget or a 5 s landing poll running out while the page is busy, none a
  wrong landing (6x with two workers on four cores is harsher than anything CI should see).
- My own WebKit-like modes over the old full sequence (six jumps and the filter, landing plus still landed 1 s later),
  both sizes: `no-measure`, `no-anchor`, `forget`, `anchor-interrupt`, `reduce`: 10/10.
- Main-thread cost, same probe on both versions (CPU 4x, 1280x720, the full sequence starting 1 s after the album
  opens, longtask observer, 3 runs each): round 2 (main-ipy06f) 17.6-19.9 s of long tasks, longest 851-867 ms, landings
  2.4-5.2 s after the tap; round 3 12.6-13.5 s, longest 451-555 ms, landings 1.6-4.2 s. So the jump really is about 30 %
  lighter, the longest task about 40 % shorter. Most of what is left is the portraits sharpening after each landing
  (`toDataURL`, `drawImage` and the tiles' box reads in a CPU profile), as the report says; I agree that lever belongs
  to the portraits' owner (`docs/requests/fix-album-portrait-fling.md`).
- Code read: the one-frame pass (`measured` reads every height before writing any, drops the class, then the target is
  read and the scroll starts over lazy sections at real sizes) is sound; the memoized sections list every input they
  use (`s`, `content`, `t`, `locale`, `f`, `kw`, `sound`, `router`; `source` and `dex` derive from those,
  `onGridKeyDown` is a module import); the frame-counted check cap fixes a real slow-frame bug; the split album.spec
  keeps every check, and `no-measure` is a stricter replacement for `late-layout`.

### FIX

1. **The glide never happens: every long jump is now an instant teleport, on Chromium too.** The instant pre-jump to
   `glideFrom(...)` fires its own `scrollend`, which arrives after `begin` has added the `scrollend` listener, so
   `onSettled` runs at once, the check finds the scroller far from the target and "corrects" it with an instant
   scroll, which cancels the smooth glide. Evidence (scroller calls and events logged, Cosmic chip, unthrottled):
   - 844x390: `auto:7061@156 smooth:7321@156 scrollend:7061@172 auto:7322@175 scrollend:7322@203`, so scrollTop goes
     0 → 7061 → 7322 in two frames, no motion at all.
   - 1280x720: `auto:6282@141 smooth:6780@141 scrollend:6282@166 auto:6780@170`, so again a jump.
   - Round 2 on the same probe glides over about 50 frames (1.3 s).

   So the report's "the glide is short and smooth" does not hold. A still capture cannot show this. It also breaks the
   round-1 brief ("Chromium's look unchanged") and the owner's motion rule. Part of the speed-up may come from this,
   so the fix has to be measured again.

   **Fix (verified):** accept `scrollend` as "settled" only when the scroller is at the target, and leave every other
   stop (a cut-short glide, a stale target) to the quiet-frames watch, which already catches it:
   ```ts
   function onScrollEnd(): void {
     if (!needsCorrection(s.scrollTop, clampTop(s, o.target()))) onSettled();
   }
   // add and remove `onScrollEnd` instead of `onSettled` for 'scrollend'
   ```
   With exactly this patch on the trial merge: the Cosmic jump glides 7061 → 7165 → 7249 → … → 7321 over about 250 ms
   at 844x390 (about 340 ms at 1280x720), with no correcting scroll. `album.spec` 4/4 and `album-jump-engines` 6/6 pass,
   `albumJump.test.ts` 22/22 still pass. The cost probe (4x, 1280x720, 2 runs) shows 12.0-12.8 s of long tasks, longest
   477-528 ms: the glide costs nothing measurable. Please also guard it:
   - a unit test where the pre-jump's `scrollend` arrives first and the smooth scroll must not be replaced by an
     instant one;
   - an e2e check that a long smooth jump passes at least three distinct `scrollTop` values between the glide start
     and the target, and that the scroller sees no `auto` scroll after the `smooth` one when nothing is off.

### Nits

- `CHECK_CAP_MS` is now 4 s. If frames stop (a hidden tab), a cancelled-looking jump keeps its listeners for 4 s.
  Harmless, but say so in the comment.
- The report's capture claim ("the glide is short and smooth") should come from a scrollTop trace, not stills.

### Confidence that CI's WebKit goes green

Moderate, and not because of the jump's landing logic, which holds in every mode I can build. Each test now has half
the work in its 30 s budget, and the jump is lighter. But each landing still costs seconds of portrait sharpening on a
slow software-painted engine, and that is outside this package. With FIX 1, nothing gets heavier (measured), and the
motion is back.

## fix-album round 4: FIX (b8e7306a, the round 3 addendum)

`b8e7306aeeb2815f3063b6e5b2c06ce8a3180b13` changes no code or tests (`git diff 94a46a19 b8e7306a -- src tests` is
empty): it adds the CI analysis and the tester.spec.ts:63 notes to the report and merges main-ipy06f. The addendum
answers the orchestrator's feedback, and it crossed with my round 3 verdict. So **round 3 FIX 1 still stands**: the
pre-jump's `scrollend` settles the jump at once and the "correction" replaces the glide with an instant scroll, so
every long jump is a teleport. Evidence, the verified 3-line fix and the guards to add are in the round 3 section above.

On the addendum itself: the reading of the CI logs fits what I measured (budget timeouts on a busy page, no wrong
landing, and round 3 not yet run in CI). The tester.spec.ts:63 analysis is sensible and rightly left to that test's
owner. I have not checked it further: it is outside this review.

## fix-album round 5: PASS (merge-ready adb58766e053307b0eda6a161eef68e5023cf7e4)

Reviewed `adb58766` (158ee2d2 plus merges of main-ipy06f), trial-merged onto origin/main-ipy06f `1c4c40ef`: clean.

### How I checked

- `npm run typecheck`, eslint on `src` and the two album specs: clean. `vitest src/ui`: 83 files, 1171 tests pass
  (albumJump 24/24, including the new guard where the pre-jump's `scrollend` arrives first).
- Chromium, unthrottled, 3 workers: `album.spec.ts` + `album-jump-engines.spec.ts` `--repeat-each=4`: 44/44.
- CPU 4x (CDP throttling in copies of both specs), 1 worker, `--repeat-each=2`: 22/22.
- My WebKit-like modes over the full sequence (landing plus still landed 1 s later), both sizes: `no-measure`,
  `no-anchor`, `forget`, `anchor-interrupt`, `reduce`: 10/10.
- The motion, from scrollTop traces (every frame) and the scroller's calls, unthrottled, at both sizes and in both
  directions. Each long jump is one `auto` pre-jump and then one `smooth` glide, with no correcting scroll:
  - 844x390, Cosmic: 7061 → 7074 → 7103 → 7165 → … → 7321 over about 245 ms.
  - 844x390, Future to Stone (upwards): 326 → 313 → 284 → … → 66 over about 260 ms.
  - 1280x720, Cosmic: 6282 → 6353 → 6521 → … → 6780 over about 380 ms.
  - 1280x720, Gunpowder: 2434 → 2505 → 2582 → … → 2932 over about 330 ms.

  Short, eased and visible, so round 3 FIX 1 is fixed.
- Cost, same long-task probe as round 3 (CPU 4x, 1280x720, full sequence, 3 runs): 13.7-15.5 s of long tasks, longest
  434-502 ms. Round 2 measured 17.6-19.9 s and 851-867 ms on the older main, so it is still clearly lighter. Some of the
  difference from my round 3 numbers is the newer main and run-to-run noise.
- Code read: `onScrollEnd` settles only at the target, and every other stop falls to the quiet-frames watch, which then
  corrects (unit tested both ways). The `CHECK_CAP_MS` comment now names the hidden-tab case.

### What holds

The landing logic from rounds 1-3: own scroller, layout-offset target, one-frame measuring pass with kept fallback
sizes, the quiet-frames and `scrollend` settle, and the frame-capped follow-up check. Plus the round 3 cost work
(memoized sections, short glide) and now a real glide.

### Nits (not blocking)

- The new e2e glide test also runs in CI's WebKit project, and its call-order assertion (no scroll call after the
  `smooth` one) fails whenever the jump has to correct, including a legitimate correction after an engine cuts the
  glide short, which is the original WebKit symptom. If that test alone goes red on WebKit while the landing tests
  pass, the right response is to scope the call-order assertion to Chromium, not to change the jump.
- From tap to the pre-jump takes about 220-370 ms unthrottled (the measuring frame plus the re-render of the tapped
  chip). That is acceptable, but a pressed state on the chip at `pointerdown` would make the tap feel instant.

### Confidence that CI's WebKit goes green

Moderate to good for the album specs. In every engine behaviour I can build, the jump lands and stays. Each test has
half the work it had in round 2, and the jump costs roughly a quarter less main-thread time. The remaining risk is the
portraits' sharpening on a slow software-painted runner, which is outside this package
(`docs/requests/fix-album-portrait-fling.md`). CI's WebKit run after the merge is the final check.

## fix-album round 6: PASS (merge-ready 1f25121d78bdfc7f36cf030859f7cb258e192c15)

Reviewed `1f25121d` (6a83163a, the temporary diagnostics 0afbcf96 and their removal 143701a1, plus merges of
main-ipy06f), trial-merged onto origin/main-ipy06f `f95ca19b`: clean. The only code change is one line in
`keepSizes`: `contain-intrinsic-size: <h>px` instead of `auto <h>px`. The guard in `album.spec.ts` is new.

### WebKit evidence (E2E probe job logs, read through the Actions API)

- The miss: run 51980150670 (b020877d), `album.spec.ts:60` filter test at 1280x720, repeat 1, `expectAt` at line 71
  received 217 (expected <= 24). The other 35 tests passed, so it is one real miss in three repeats.
- Run 51984165976 (0afbcf96, fix plus diagnostics): 54/54 passed.
- Run 51986649954 (1f25121d, the candidate): 36/36 passed. That includes all three repeats of the filter test at
  1280x720, run with `--repeat-each=3 --retries=0` per the workflow file.

### How I checked

- The cause: I agree, and it is partly mine. My round 1 FIX proposed `auto <h>px`. With `auto`, a section the engine
  already drew under the old filter keeps that remembered size, which beats the fallback. So after Missing, Stone and
  Bronze stay a tile row too tall while lazy. The jump lands on that layout, and the section then draws in at its real
  height. WebKit has no scroll anchoring, so the landing moves about 220 px, and a draw-in after the follow-up check is
  not corrected. The new guard shows it in Chromium: on round 5 code it fails with `stone: 928/708` (1280x720) and
  `stone: 986/802` (844x390); on the candidate it passes.
- `npm run typecheck`, eslint on `src` and the album specs: clean. `vitest src/ui`: 84 files, 1183 tests pass.
- Chromium, 3 workers, `--repeat-each=3`: `album.spec.ts` (5 tests, including the glide test) + `album-jump-engines`
  (6) + my WebKit-like modes (`no-measure`, `no-anchor`, `forget`, `anchor-interrupt`, `reduce`, both sizes): 63/63.
  CPU 4x, 1 worker: album + engines 11/11.
- A regression I looked for and did not find: with plain px, a section drawn after the filter and then lazy again
  takes the stale measured size instead of a fresh remembered one. So scrolling by hand after a filter, without a chip
  tap, could shift more often. I measured it with no scroll anchoring: jump, Missing, then scroll by hand to the bottom
  and back, counting on-screen shifts over 8 px of the section under the bar. Round 6 gives 2 shifts at 1280x720 (worst
  220 px) and 3 at 844x390 (worst 184 px). Round 5 (`auto`) gives exactly the same. So it is not worse, but see nit 1.

### What holds

Everything from round 5. The landing no longer depends on what the engine remembers from an earlier filter, and the
guard checks every lazy section's height against its laid-out height after each post-filter jump.

### Nits (not blocking)

1. A filter change with no jump still leaves the last measured sizes on the lazy sections until the next chip tap. That
   is the same with `auto`, as measured above, and causes a one-row shift per section on a hand scroll in WebKit. If it
   ever matters: clear or re-measure the kept sizes in a layout effect when the measure key changes, not at the next
   jump.
2. The measure key is filter, keyword, owned count and width. A locale switch (Danish in v1.1) re-wraps tile text but
   does not re-measure. Add `locale` to the key when Danish lands.

### Confidence that CI's WebKit stays green

Good. The one real WebKit miss has a cause that is shown, reproduced and guarded in Chromium. The fix is one line, and
two probe runs on WebKit pass every album test, including the three repeats of the failing one. With 1-in-3 as the
baseline failure rate, two green runs are good evidence, not proof. The rounds 3-5 cost work and the portraits' request
still govern the time budget.
