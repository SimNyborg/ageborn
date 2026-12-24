# Request: a bound on the art provider's portrait cache

**Status: done** (2026-12-24). The provider side is SIG-ART's (e48d388): a byte-bounded LRU
(`src/visuals/portraitCache.ts`, 24 MB, 8 MB on WebKit), `dropPortrait(req)` and `portraitStats()`. The UI side is
POLISH's (8fa0b90, 244aab5, e834bf4):
- the kit's caches are byte-bounded (full sizes 8 MB, previews 4 MB apart, the latest of each picture 4 MB);
- a Collection tile two screens away goes back to its 48 px preview and lets go of its full size, in the kit and
  through `dropPortrait`;
- each tile is watched for one zone at a time, on observers shared per scroller.

Since b7effa3 the UI side is behind `LIST_PORTRAITS_LAZY` (`portraitPx.ts`), off until the provider's preview sheet:
REVIEW's R3 found the lazy list worse than R2 on a 4x-slow CPU. With it off, the UI keeps every portrait as in R2, and
the provider's own bound holds.

The game's Collection with the UI side on, 300 px/s to the end and back to the top: no tile without its art at
844 x 390 on 3x or at
1280 x 720 on 2x. The provider holds 5.1 MB, where it held 24.0 MB. The page's string memory is 78.6 MB, where it was
97.3 MB. That memory is the data URLs: CDP's `backingStorageSize`. `usedSize`, the heap SIG-ART read, never counts
them. The final numbers are in POLISH's report, section 15.

- **From:** Track POLISH (job 11, item 1: the Collection asks only for the portraits near its screen).
- **Why:** the art provider keeps every portrait it has drawn: `portraits` in `src/visuals/provider.ts` is a map of
  promises of data URLs that never drops an entry, and the UI kit's `portraitCache` in `src/ui/components/kit.ts` does
  the same. Job 11 made a long list ask only for what is near its screen, so opening the Collection on a 3x phone now
  holds about 2.6 MB of portraits, and 3.8 MB once the idle previews have run, where it held 29.1 MB. But a player
  who scrolls through the whole list draws every tile's full size on the way, and the caches keep each one: after a
  scroll to the end the page holds about 22.9 MB again (`S/polish/logs/j11-scroll-c.log`, the encodes counted at the
  canvas). The UI side cannot free them, because the provider still holds every URL it handed out.
- **Change** (the provider's owner):
  - bound `portraits` by the bytes it holds, with least-recently-used eviction. The bound depends on the device, for
    example 8 MB of data URLs on WebKit's 200 MB plan and 24 MB elsewhere. Sprite strips (`strip|...`) and promises
    still pending are never evicted;
  - or add `dropPortrait(req)` so the UI can let go of a size it no longer shows.
- **The UI side** (POLISH, once one of those exists):
  - the kit's `portraitCache` gets the same bound;
  - a list tile that leaves the near zone (two screens away) goes back to its 48 px preview, so its full size can
    be evicted.
  - Together these keep a whole-list scroll near the opening's few MB.
- **Check:** `S/polish/j11/coll.mjs` at 844 x 390 on 3x. After a 300 px/s scroll to the end, the page's JS heap (CDP
  `Runtime.getHeapUsage`) should stay within the bound plus the opening's few MB, and the scroll should still show no
  tile without its art.
