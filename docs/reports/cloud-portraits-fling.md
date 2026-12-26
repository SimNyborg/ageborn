# PORTRAITS: lazy list portraits on slow engines (branch `portraits-fling`)

The scratch copy of this report and every capture and log named below: `/tmp/claude-0/s/448263306536/scratchpad/rev6/`
(not durable). The four captures in `docs/reports/portraits-fling/` are the ones that matter for the look.

Base: `origin/main-ipy06f` at `cbe9c5f4`. Everything below is Chromium (`/opt/pw-browsers/chromium`), with the CPU
throttled through CDP (`Emulation.setCPUThrottlingRate` 4x and 6x) as the stand-in for CI's software-rendered WebKit.
There is no WebKit on this machine. The machine is shared: its load average moved between 0.2 and 50 while I
measured, so every before/after comparison is interleaved (before, after, before, after) and given as ranges.

## What changed

| File | Change |
|---|---|
| `src/ui/components/portraitPx.ts` | The rest rule. A list rests only after **two animation frames without a scroll event and 120 ms** (`PORTRAIT_REST_FRAMES = 2`, `PORTRAIT_REST_MS = 120`), however long the frames. A per-list frame watch (`noteListFrame`) runs only while the list moves. The first scroll event after a rest counts its move over at most 120 ms instead of the whole rest. |
| `src/ui/components/CardTile.tsx` | A sharpen keeps the tile's picture in its own img. The new size takes the tile's img at once (only its `src` changes), and the replaced picture comes in a second img **after** it, over it, and fades out. Before, a picture "under" was inserted **before** the tile's img and removed after the fade. `useSharpen` returns `prev` instead of `under`. |
| `src/ui/theme.css` | `.ui-art__prev.is-leaving` (opacity 1 to 0, 120 ms, ease-out) replaces `.is-sharpen-wait` / `.is-sharpen` (0 to 1). For opaque portraits this is the same blend. |
| `tests/e2e/tester.spec.ts` | Line 63's box is read in the same poll as the element (`expect.poll(min(width, height)) > 20`, 30 s), not once, one call after the visibility. Same locator and the same 20 px threshold on both sides, so it still fails on a real 0 x 0 box. |
| `src/ui/components/test/portraitPx.test.tsx` | 3 new tests (slow-engine glide, the rest rule, the instant jump after a rest), 1 rewritten (the fling test now goes through real scroll events and frames). |
| `src/ui/components/test/sharpen.test.tsx` | Renamed to `prev`; new `CardArt` test: through a sharpen the tile's img is the same element and the first img, the replaced picture comes after it, fades and goes. |
| `docs/decisions.md`, `docs/requests/fix-album-portrait-fling.md` | Decision entry and a Resolution section on the request. |

## (3) tester.spec.ts:63: why the troop portrait measured 0 wide

**Cause.** The test takes `[data-testid^="portrait-"]... img` `.first()`, waits for it to be visible, then reads
`boundingBox()` in a second call. When the first troop tile sharpens (its preview, or a smaller size, giving way to
its full size), `useSharpen` inserted the "under" img **before** the tile's img. For that tile's fade, `.first()` named
the under img, and the under img is removed after the fade (160 ms after the new picture loads, at most 600 ms). On a
slow engine, where each protocol call waits seconds for the main thread, the box read can land on the under img just
as it is removed. Playwright then returns `null` for a detached element, and the test reads `box?.width ?? 0`: 0 wide.
The CSS box (`.gen-tile__art > .ui-art`, 56 x 56) was never the problem: in every read, the img that was still there
measured 52 px.

**Evidence** (Chromium, 6x, 844x390, the tester profile; the album opened first so every card's preview is cached, as
a session that has seen the Collection would have; a MutationObserver in the page records, after every DOM change,
which img the test's locator names first; 3 runs each, `diag-first` in the scratch specs):

| Build | DOM checks | First img was the "under" img | First img changed | The img that was first got detached |
|---|---|---|---|---|
| before | 35 / 33 / 33 | 4 / 4 / 6 | 2 / 2 / 2 | 1 / 1 / 1 |
| after | 33 / 39 / 37 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |

So in every "before" run the locator's first img was, for a while, the picture about to go, and it went while still
first. After the fix the first img never changes. In a plain run (no album first), Chromium's timing gives the first
tile its full size directly, so the original test passed 10/10 on the old build too; CI's WebKit presumably showed the
first tile's preview first. The "lazy list drops a tile's portrait when a slow frame reads it as far" theory does not
hold: going far only swaps the `src` back to the preview (the img stays), and the far line comes from the browser's
IntersectionObserver geometry, not from the speed read.

**The box in the product**: the tile's img keeps its element and its box through a sharpen (its `src` changes, the CSS
box does not depend on the image), and nothing is ever inserted before it.

**Runs, tester.spec.ts:63, `--repeat-each=10`, 2 workers:**

| Build, test, throttle | Result |
|---|---|
| after, new test, 4x from the start | 10/10 |
| after, new test, 6x from the start | 10/10 |
| after, new test, 4x from Home on | 10/10 |
| after, new test, 6x from Home on | 10/10 |
| after, original test, 6x from Home on | 10/10 |
| before, original test, 6x from Home on | 10/10 (see above: Chromium does not reach the swap without the album first) |

"From Home on" throttles after the tester reload (load 30-50 made the 6x reload alone miss its 30 s wait in a first
attempt, 6/10 and 10/10 failed at `page.waitForURL` and other setup steps, before the Customize step; those runs are
discarded). A first version of the new test polled for 10 s; under load 33 one `boundingBox()` call took 4.8-7.6 s at 4x (it returned 52,
bonker's img), so 4/10 timed out in the poll itself. The poll now has 30 s, as the test's other waits.

## (1) The rest rule

**What the old rule did.** `listSpeed` read a list as resting once 120 ms had passed since its last scroll event. A
dump of the scroll events, rAF frames and full-size starts over the album's sequence (6x, before) shows where that
misfires: the album's instant pre-jump and the end of its glide reach the page about a second apart, with frames and
no scroll event in between (the glide runs on the compositor), so full sizes started between the two, at the place the
list was about to leave. Example, the Future jump: pre-jump at +1187 ms, starts at +1510 ms, glide end at +2136 ms
(+498 px). With the new rule the same leg starts nothing between its first and last scroll event.

A second misread: the first scroll event after a rest measured its move over the whole rest. Just before the Cosmic
jump's pre-jump the list moved 220 px, 4.9 s after its last scroll event: that read as 45 px/s, under the guard, and
two full sizes started 3 ms later (6x, the rule without this fix). It now counts over at most 120 ms.

**Album long-task probe** (the reviewer's probe, docs/reviews/fix-album.md rounds 3 and 5: 1280x720, the full
sequence industrial, future, bronze, gunpowder, Missing filter, cosmic, medieval, starting 1 s after the album opens,
a longtask observer; plus `toDataURL` timing and an instrumented count of full-size starts, in separate instrumented
builds). Final code, interleaved runs (before, after, before, after).

Quiet machine (load average about 3), 2 runs each:

| | before 4x | after 4x | before 6x | after 6x |
|---|---|---|---|---|
| Long tasks, sequence (s) | 9.4-12.1 | 7.2-9.7 | 15.8-18.9 | 13.3-14.7 |
| Longest task (ms) | 326-398 | 315-330 | 507-545 | 456-511 |
| Long tasks incl. 2 s quiet tail (s) | 12.1-15.5 | 9.6-10.6 | 19.7-22.7 | 17.6-19.7 |
| Full sizes started | 202-208 | 146-158 | 233-240 | 186-198 |
| Started mid-glide (over 260 px still to move) | 6-10 | 0-2 | 10-14 | 0-2 |
| Started mid-jump (50 px or more still to move) | 16-22 | 10-20 | 16-20 | 8-10 |
| `toDataURL` of full sizes (s) | 1.4-1.7 | 1.1 | 2.3-2.7 | 2.1-2.3 |
| Tap to landing, mean of 6 jumps (s) | 2.1-2.6 | 1.7-2.1 | 3.3-3.6 | 3.0-3.3 |

Loaded machine (load average 11-35), 3 runs each:

| | before 4x | after 4x | before 6x | after 6x |
|---|---|---|---|---|
| Long tasks, sequence (s) | 10.0-10.7 | 8.5-14.1 | 16.3-18.0 | 14.7-19.6 |
| Longest task (ms) | 356-405 | 408-560 | 489-551 | 497-673 |
| Long tasks incl. 2 s quiet tail (s) | 12.7-14.5 | 10.1-17.1 | 20.5-23.7 | 19.3-24.5 |
| Full sizes started | 196-217 | 160-196 | 220-226 | 196-218 |
| Started mid-glide (over 260 px still to move) | 6-11 | 0 | 8-12 | 0 |
| Started mid-jump (50 px or more still to move) | 10-26 | 2-12 | 14-16 | 6-8 |
| `toDataURL` of full sizes (s) | 1.4-1.7 | 1.2-1.8 | 2.3-2.9 | 2.0-2.8 |
| Tap to landing, mean of 6 jumps (s) | 2.2-2.4 | 2.1-2.7 | 3.2-3.6 | 3.1-4.0 |

An earlier loaded set (the rest rule without the first-event fix, 3 runs each) read 11.3-14.3 s before against
8.5-15.4 s after at 4x and 17.3-32.1 s against 13.9-20.5 s at 6x, with starts 211-229 against 170-190 and 233-266
against 192-218.

"Mid-glide" and "mid-jump" count starts with a scroll event before them in the same leg and, before the next tap, a
move still to come of more than 260 px (the glide, 500 px at 1280x720) or of 50 px or more (any move). Mid-glide starts
are the misread the request describes: 6-14 a run before, none in 8 of the 10 runs after, and 2 in the other two. In
those two the page drew two frames between the pre-jump and the glide's first scroll event (at 6x: pre-jump at +1879 ms,
frames at about +1907 and +2323 without a scroll event, starts at +2444, the glide's -498 px at +2700). Three frames
would catch those too, at one more frame's wait after every real stop; I kept the two the brief asks for.

The mid-jump starts left after the fix are starts while the list really rested (two frames and 120 ms, often a second
or more) before the album's own correcting scroll: the Cosmic jump rests at +4289 ms, starts from +4428, and the album
corrects by -204 px at +4749; in one Medieval jump the list sat 1.5 s at 1747 (with 2-7 px nudges) before the album
corrected by -220 px. The rule cannot know a correction is coming; that is the album's settle.

**Reading.** The rule does what the request asked: full sizes almost never start in the middle of a glide on slow
frames any more. On the quiet machine that shows in every number: about 20-25 % fewer full sizes over the sequence,
about 10-25 % less long-task time and landings 0.3-0.5 s sooner; on the loaded machine the totals stay inside the
noise. Most of what is left is the full sizes each landing really needs (about 30 per landing, two a frame): the dumps
show a tap waiting behind the previous landing's queue before the jump scrolls. That is the next lever if CI's album
budget stays tight: the request's suggestion 2 (the album holds full sizes from the tap until it lands) or fewer full
sizes a frame on slow engines; both are outside this change.

## (2) The encode (suggestion 3): measured, not changed

A micro-benchmark in the page (a real still, composed as `composeStillPortrait` does; 20 portraits a size):

| Size | Compose | `toDataURL` | `toBlob`, 20 back after | Decode, data URL | Decode, blob URL |
|---|---|---|---|---|---|
| 224 px, CPU 1x | 0.8 ms | 2.2 ms | 1.08 s | 0.4 ms | 1.8 ms |
| 224 px, CPU 4x | 3.1 ms | 8.3 ms | 1.20 s | 1.7 ms | 2.7 ms |
| 224 px, CPU 6x | 4.8 ms | 13.0 ms | 1.34 s | 2.7 ms | 7.7 ms |
| 112 px, 1x / 4x / 6x | 0.4 / 1.9 / 2.9 ms | 0.7 / 2.9 / 3.7 ms | 1.0-1.4 s | 0.2-2.4 ms | 1.4-10.5 ms |

So the encode is about two thirds of a full size's JS cost, and in the probe the full sizes' `toDataURL` is about 11 %
of the album's long tasks. A blob URL would not remove it: `toBlob` is the same PNG encoder, Chromium runs it in idle
time (on this page the callbacks came back after about a second, every size), and the blob URL then decodes slower than
the data URL. Revoking blob URLs would also need reference counts across the provider's cache and the UI's three
caches, which bound bytes by a URL's length and assume a handed-out URL stays valid. Drawing the canvas itself would
save the encode but changes `ArtProvider.portrait` (a string today) and the img every screen and test addresses. Not
safe in this round; written up in `docs/decisions.md`.

## The portraits still sharpen, and at game scale

After a 12-step wheel fling down the album and a stop, the tiles on screen (CPU 1x, after build): during the fling all
previews (18 at 844x390, 24 at 1280x720), after the rest all full sizes (18/18, 24/24), in 3.4 s and 5.9 s on this
loaded machine (the before build: 6.3 s and 5.2 s). The cross-fade, traced every frame after a jump: the replaced
picture holds at opacity 1 while the new one loads, then goes 1.00, 0.48, 0.07 and is removed; no frame shows a bare
tile.

Captures (after build; the before build's 844x390 captures are byte-identical for Collection, its after-scroll view
and Army; the others differ only in the tester profile's random general):

- Collection after a fling and a stop: [844x390](portraits-fling/collection-after-scroll-844x390.png),
  [1280x720](portraits-fling/collection-after-scroll-1280x720.png)
- Customize > General, Portrait: [844x390](portraits-fling/general-portrait-844x390.png),
  [1280x720](portraits-fling/general-portrait-1280x720.png)
- Collection on opening, Army, and the before build's set: in the scratch folder (`caps/`).

## The album specs, throttled

`album.spec.ts` + `album-jump-engines.spec.ts`, throttled copies (a `beforeEach` sets the CDP rate), no retries:

| Throttle | Workers, repeats | Load | before | after |
|---|---|---|---|---|
| 4x | 1, x2 | 3-17 | 26/26 | 26/26 (an earlier run at load 21-25: 22/26) |
| 6x | 1, x1 | 0.2-5.6 | 13/13 | 13/13 |
| 6x | 1, x1 | 10-18 | 7/13 | 4/13 |
| 6x | 2, x2 | 15-20 | 5/26 | 6/26 |

Every failure, on both builds, is the 30 s test budget running out (`locator.click`, `page.evaluate` or the test
itself), none a wrong landing; they track the machine's load, not the build.

## Checks

- `npm run typecheck`: clean. `eslint src/ui/components tests/e2e/tester.spec.ts`: clean.
- `vitest src/ui`: 83 files, 1175 tests pass (one earlier run under load 30 had one failure elsewhere; the next two
  runs passed 1175/1175). `portraitPx.test.tsx` 21/21, `sharpen.test.tsx` 7/7. With the old `listSpeed`, the three new
  rest-rule tests fail.
- Full `vitest run`: 11211 pass, 3 fail under load 22, all timing tests outside this change (`src/sim/test/perf.test.ts`
  budget, `src/ai/test/controller.test.ts` and `lead.test.ts` timeouts); run alone, the three files pass 30/30.
- `npm run build`: clean (the bundles measured are `vite build` of this tree; the instrumented builds add one line,
  not committed).

## Scratch tools (not committed)

`pw.local.config.ts` (serves a given build on its own port) and `tests/e2e-throttle/` in the worktree: the throttled
spec copies, `probe-album` (long tasks, encodes, starts, mid-jump), `diag-first` (which img the locator names),
`bench-encode`, `fade-trace`, `capture`. Raw logs: `/tmp/claude-0/s/448263306536/scratchpad/rev6/` (`probe.log`,
`probe2.log`, `probe3.log`, `d2-*.json` and `d3-*.json` dumps, `diag-first.log`, `bench.log`, `tester-runs*.log`,
`album-runs*.log`).
