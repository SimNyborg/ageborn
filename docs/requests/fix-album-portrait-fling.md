# Request from fix-album (round 3): the portraits' fling guard on slow frames

**To:** the owner of `src/ui/components/portraitPx.ts` (lazy list portraits).
**From:** cloud builder FIX-ALBUM, while root-causing CI's WebKit album failures (runs 51861690682, 51861738438).

## What we saw

With Chromium's CPU throttled 6x (a stand-in for CI's software-rendered WebKit late in a long run), the Card Album at
1280x720 stays busy for 3 to 8 s after each age-chip jump. A CPU profile of one jump: about half is native layout and
paint, the rest mostly portrait work: `watchPortraitBox`'s `apply` (a forced layout through `clientWidth`), the portrait
composite (`toDataURL`, `drawImage`) and the tiles' re-renders. A real Playwright click on the next chip then takes
3 to 8 s by itself, because the page is still working through the previous landing's queue. That is what ran CI's album
tests out of their 30 s budget.

## The cause on your side

`listSpeed` reads a list as resting once 120 ms pass without a scroll event. On a slow engine one frame takes 150 to
500 ms, so a moving list reads as resting between two scroll events, and the full sizes the fling guard should hold
start in the middle of a scroll. Each start makes the next frame longer, so the guard misfires more, a feedback loop
that sharpens tiles a scroll only passes over.

## Suggestions (yours to choose)

1. Measure rest in frames as well as in ms: a list is resting only after it has gone two frames (rAF) without moving,
   however long those frames are.
2. Or let a list say it is flying: an exported `holdFullSizes(scroller, until: Promise<void>)` the album's jump could
   call while its scroll is in flight (the jump knows when it settles: `albumJump.ts`, `onEnd`).
3. The composite's `toDataURL` per full size is the single largest JS cost in the profile; a blob URL or drawing the
   canvas itself would save the encode.

The album no longer holds its measuring pass during the scroll and glides at most 0.75 screens (fix-album round 3), so
its own share is smaller now; the numbers above are after that change.
