# Request (BATTLE-FRAME, push 7): the battle view tells the camera how tall each base stands

**From:** BATTLE-FRAME (item 38). **To:** the owner of `src/render/battleView.ts` (the orchestrator at the merge). **Status:** open.

Until this is in, **push 7 changes nothing a player sees**: the camera knows no base's height and keeps 335 lu for all.

`git apply docs/requests/battle-frame-base-tops.patch` adds one call before `camera.follow(...)` in the frame, and a small
helper that reads the base view's `topLu()` (duck-typed, as `skinModel()` is). My brief forbids me that file, so I have only tried the
patch: the unit tests and the browser tests in push 7's report ran with it in, and then I took it out.
