# Request: a bound on the art provider's portrait cache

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
