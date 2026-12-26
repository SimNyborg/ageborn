# Request to the visuals owner: the sprite strip test pins the Footman's old idle

From: MOTION-LIB (queue item 57, batch 1), 2026-12-25.

## Why

Batch 1 re-renders every age's Commons on the motion library's v2 tables. The Footman's idle is now the C4 idle
(`moves.idle_v3`, `idle.small` timing): 6 unique poses played in the table's 9 steps
(`sequence [0, 1, 2, 1, 0, 3, 4, 5, 3]`), about 2.5 s per loop at the Footman's tempo, where the old idle was
6 poses in 920 ms.

`src/visuals/test/spriteStrip.test.ts` reads the installed `public/art/units/medieval/footman.json` and pins the
old clip, so three of its tests now fail on `motion-lib`:

- "fits the clip's frames and team twins into 96% of a cell": `expect(l.frames).toHaveLength(6)` gets 9
- "says where the feet are, how large the unit stands and how long the clip is": `frames: 6, ms: 920` gets
  `frames: 9, ms: 2487`
- "puts each frame in its cell over its team twin": the length 6 at line 123 gets 9

The strip code itself is right: it lays out the clip's steps (the sequence), as the live layer plays them.

## What we ask

In `src/visuals/test/spriteStrip.test.ts` (yours, not MOTION-LIB's), read the expected frame count and length
from the sheet instead of the literals, from `footman.meta.ageborn.clips.idle` (`sequence.length` and
`durationMs`), so a later re-render of the Footman cannot break the test again. Pinning the new
literals (9 and 2487) also works, but it breaks again with the next idle change.

MOTION-LIB has not touched the file (it stays out of `src/visuals` apart from the generated files).
