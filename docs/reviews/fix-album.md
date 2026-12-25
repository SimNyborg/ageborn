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
