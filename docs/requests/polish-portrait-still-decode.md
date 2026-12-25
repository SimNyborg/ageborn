# Request: decode the portrait stills off the main thread, or a preview sheet

- **From:** Track POLISH (job 11, REVIEW's R3 S2: every Collection tile's preview within about a second of opening).
- **Why:**
  - Since job 11, a long list asks every tile for a 48 px preview as it mounts, the tiles near the view first, and
    for its full size only near the view (`src/ui/components/portraitPx.ts`).
  - A preview is about twenty times smaller to hold than a full size, but nearly as costly to draw. Both decode the
    card's two 320 px stills (`art/portraits/<slug>.webp` and `<slug>_team.webp`) on the main thread:
    `renderStillPortrait` draws `HTMLImageElement`s, and a browser decodes an image that is not decoded yet at the
    `drawImage` call.
  - A Chromium trace of the Collection's first 2.5 s at 844 x 390 on 3x, without CPU slowdown
    (`S/polish/j11/trace.mjs`):
    - the main thread is busy for 1,768 ms;
    - 648 ms of that is "Decode Image" (736 decode slices);
    - most of the 523 ms of microtasks is the draws and the encodes.
  - So every preview lands about 2 s after the list mounts at desktop speed, not 1 s. With a 4x CPU slowdown, as on a
    phone, it takes about four times as long.
  - A hard fling in the first half second after opening outruns the previews at 1280 x 720
    (`S/polish/logs/j11-early2.log`).
  - The UI can only order and pace the starts: near the view first, and no full size while the list is flung. The
    decode cost is the floor.
- **Change** (the provider's owner, `src/visuals/adapters/atlasPortrait.ts`), either of:
  1. **Decode the stills off the main thread.** Load them with `fetch` and `createImageBitmap(blob)`, which decodes off
     the main thread in Chromium, WebKit and Gecko. Keep the `ImageBitmap`s in the LRU, `close()` them on eviction,
     and draw those. The memory stays the same: a decoded still is 400 KB either way, 24 of them kept.
  2. **A preview sheet.** Every card's base and team layers at 64 px, in one WebP each (about 200 cards, a few hundred
     KB), drawn by an option such as `portrait({ ..., preview: true })`. A preview then takes three `drawImage` calls
     from one decoded sheet, and no decode of its own.
- **The UI side** (POLISH, once one of those exists): with option 2, list tiles ask for the preview option, not for a
  48 px portrait.
- **Check:**
  - `S/polish/j11/open2.mjs` (the Collection from its list's mount, CPU x1): all 272 tiles drawn within about 1 s,
    and the frames over the first 3 s near 50 fps. Now it is 2.0 s and 34 fps; before job 11 (a4d632b) it was 3.3 s
    and 7 fps.
  - `S/polish/j11/coll.mjs` with `SETTLE_MS=0 WAIT_MS=300 SPEEDS=3000` at 1280 x 720 on 2x: no glyph frame.
