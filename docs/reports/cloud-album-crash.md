# ALBUM-CRASH: why CI's WebKit content process crashes in the Card Album

READY FOR REVIEW bd0eb095 (this line names it in the commit after it). These are findings, not a proven fix: no game-side cause
of the album crash was found, and nothing in the game is shown to change its rate. Read "Questions" first.

## Short answer

- **It is not memory.** CI's WebKit content process sits at 1.0-1.1 GB at Home and 1.4-2.6 GB in the album, on a
  runner with about 11 GB free. dmesg never shows an OOM kill, and WebKit's own memory-pressure relief drops the
  process back each time it climbs. The page's own image memory is small: data URLs 2-3.5 MB, decoded images
  7-10 MB, the portrait cache 2-4 MB.
- **Every content-process crash caught mid-test is a fault in CI's WPE WebKit build**, not in the page. With core
  dumps sorted on CI (exit-time cores dropped, mid-run cores symbolized through debuginfod), three signatures turned
  up:
  1. `epoxy_get_proc_address: Assertion '0 && "Couldn't find current GLX or EGL context."'` (SIGABRT on the main
     thread, called from libWPEWebKit) during a navigation. It hit tester.spec.ts:63 twice, both times at the
     `tester-confirm` navigation ("page.waitForURL: Navigation failed because page crashed!"). This matches WebKit
     bug 277696 ("[Skia] Web process crash in epoxy_get_proc_address when closing browser tab").
  2. A SIGSEGV in a `SkiaGPUWorker` thread inside Mesa's libgallium while the process exits (`exit` → `_dl_fini`).
     This is harmless teardown noise and appears in many tests.
  3. `std::optional<unsigned long>::_M_get: Assertion 'this->_M_is_engaged()'` (SIGABRT, libWPEWebKit) on the
     **second reload of any page whose current history entry came from `history.pushState`**. This one is fully
     reproducible (below).
- **The album crash's own signature was never captured.** About 1,200 album tests ran on CI WebKit across these
  probes and none crashed. The orchestrator's single failure (1 of 36, run 52030887674) came right after
  tester.spec ran in the same worker. Signature 1 is the closest match, but that is not proven.

## Reproducer for signature 3 (independent of the game)

The page is served from the preview server's URL through `page.route`:

```html
<!doctype html><title>p</title><h1>plain</h1><script>history.pushState({ t: 1 }, "");</script>
```

`page.goto(url)`, then `page.reload()` twice. The second reload aborts the content process: 12 of 12 on CI WebKit
(Playwright webkit-2215, WPE MiniBrowser). The game page aborts the same way: 24 of 24 at Home and 4 of 4 on a fresh
profile's first screen. Its back trap (`src/ui/history.ts`) pushes one same-URL entry. With `pushState` and
`replaceState` stubbed, the game reloads cleanly: 0 of 6 (4 reloads each). A plain page, the favicon SVG and six
`goto` calls of the game URL never abort. Removing WebGL, workers, audio, the Cache API, modulepreload or 304
revalidation does not help. Removing the page's JavaScript does, because then nothing calls `pushState`.

A libstdc++ assertion aborts only in a build with assertions on, which Playwright's WPE build has. Whether Apple's
Safari reaches the same code path is not known: Safari is a different WebKit port, and this was not tested on a
device.

## What was measured

| Run | What | Result |
|---|---|---|
| 52034172779 | album open, every age, filters; both engines | Chromium renderer: Home ~410 MB, album 0.9-1.35 GB. WebKit: Home 1.0-1.1 GB, album 1.4-1.6 GB, peak ~2.0 GB. 56/56 passed |
| 52037540640 | album specs ×10, WebKit, cores sorted | 119/120 passed. One mid-run core: signature 1 in tester.spec. 13 exit cores (signature 2) |
| 52038061803 | album CSS variants (no animation, no filter, no images) and 8 visits | CSS variants change nothing in either engine. WebKit climbs ~130-200 MB per visit to 2.4-2.6 GB, then drops through pressure relief. Chromium levels off at ~820 MB anon |
| 52040242350 | canvas churn in the album: GPU, CPU-backed and reused canvases | 18/18 passed, no crash. Round 30: ~1.6 GB reused, 1.65-1.77 GB GPU/CPU |
| 52042250717 | base vs fix, album ×10 and visits | Portrait hashes identical (844 c5cc4f99535a, 1280 58098a90a221). Fix peaks 2.2-2.6 GB against base 2.4-2.6 GB: no real change. 120/120 passed |
| 52044702655 | base vs fix, 6 shards each, album ×10 + tester.spec:63 | Base 720/720. Fix 719/720: one tester.spec:63 crash, signature 1. No album test crashed in either arm |
| 52048849181 | WebGL lifecycle: make/draw/lose ×200, make/draw/drop ×200, 25 Home ↔ album visits, Home reloads | lose, drop and visits: 0 crashes in 72 tests. Reload: 24/24 crashed (signature 3) |
| 52050414870, 52051187020, 52051753270, 52052222038 | reload bisection | See the reproducer above |

Chromium, locally with CDP: the JS heap is ~42 MB, and the renderer settles at 930-960 MB after GC. memory-infra
shows the album adds ~100 MB of partition_alloc, and `cc/image_memory` grows from 9 to 105 MB over the age jumps.

## What changed in the game, and why it stays

`src/visuals/portraitCanvas.ts`: every portrait (`worldPortrait.ts`, `mintPortrait.ts`, the stills and previews
that already used it) now draws on a scratch canvas pair per size, with the four most recent sizes kept, and a
CPU-backed 2D context (`willReadFrequently`, like the sprite strips' `CPU_2D`). Before, each full-size portrait made
a fresh canvas pair and left it to the garbage collector: one pass over the album's age chips made about 420 canvases
at 1280x720. Now 8 stay live.

- **Look:** all 958 album portrait data URLs are byte-identical before and after in Chromium. In WebKit the combined
  hash per viewport is identical. Album screenshots at 844x390 and 1280x720 differ by 0-46 px, the same timing noise
  the build shows against itself (0-24 px).
- **Effect:** no measurable change in CI WebKit's album memory and no proven change in crash rate. It is kept as
  hygiene, because it is cheaper and draws the same pixels. The doc comment says only that. If the reviewer would
  rather not carry an unproven change, revert 064964a2's `src/` part; nothing else depends on it.
- Unit test: `src/visuals/test/portraitPreviews.test.ts` ("every portrait draws on the scratch pair of its size").

## Not done

- No game-side fix of the album crash: no cause in the game was found.
- The probes (`tests/e2e/probe-*.spec.ts`, `tools/probe-tmp/corewatch.sh`) are removed. `e2e-probe.yml` is restored
  to 6f5bd1ed. No memory test is kept: the numbers swing by hundreds of MB with WebKit's pressure relief, so a cheap
  threshold would be flaky.
- Signature 3 was not reported upstream (WebKit or Playwright). That is the owner's or orchestrator's call.

## Questions for the reviewer

1. The back trap triggers signature 3 on any double reload in CI's WebKit. No current e2e test reloads twice. If one
   ever does, it will crash for this reason. Option: arm the trap on the first user gesture instead of at load.
   Chrome already skips history entries pushed without a user gesture when going back, so a trap armed at load may
   not catch the first back in Chrome anyway. That is a product change, so it is not made here.
2. Should the canvas hygiene stay (pixel-identical, no proven effect), or be reverted to keep the diff to zero?
3. The rare album "hangs" (death at ~90 s, no call log) are probably dead pages, as the brief says. With no crash
   captured in ~1,200 album runs, that stays unconfirmed.
