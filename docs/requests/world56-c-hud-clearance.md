# Request (world56-c): HUD clearance for fitted strips

**From:** cloud worker C (item 56). **To:** the owner of `src/visuals/adapters/procedural/backdropView.ts`.

REVIEW's City Skyline round 1 asks for the Deco tower's needle to end at least 8 lu below the war-progress bar at
phone L, M and R. On phone the far strip is fitted to the band under the HUD (`bandFit`), so its tallest point always
lands `HUD_CLEAR_LU` (6 lu) under the HUD band, however tall the tower is: shortening the needle from 53 to 18 lu and
lowering the shaft 30 lu did not move the tip on screen (the strip just shrinks less).

Proposal: raise `HUD_CLEAR_LU` from 6 to 8 (or 10), so every fitted strip keeps the clearance REVIEW asks for. It is
one constant; `src/visuals/test/backdropFit.test.ts` should be checked with it. Not done here: `src/` is not mine.
