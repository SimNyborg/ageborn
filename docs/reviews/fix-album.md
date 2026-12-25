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
