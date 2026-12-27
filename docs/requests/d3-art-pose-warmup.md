# Request: warm the signature pose sheets at spawn, latch the dive's clip (ART-3 to VIEW-3 / the orchestrator)

**From:** ART-3 (`d3-art`), REV-MOTION's FIX on pushes 7 and 8.
**To:** VIEW-3 (`src/render/signatureFeel.ts` and `src/render/signatureFeel3.ts` are VIEW's files).
**Status:** applied by ART-3 in push 9, as the orchestrator's note of 2026-12-27 asked ("warm each unit's signature pose
sheet at spawn ... file a request to VIEW if that call belongs to its files, and say so in your report"). Tests in
`src/render/test/signatures3.test.ts`. VIEW may move or reshape it; this file records what changed and why.

## The bug

A drop-only pose sheet (`<slug>.sig<N>.x`, `<slug>.sig.x`) loads on a pose's first use: `AtlasUnitView.hasPose` starts
the load and answers false until it merges. The signature one-shots start on an instant sim event and ask `hasPose`
only then, so the first use of each played neither the clip (not loaded) nor, for a dive, the fallback pitch (the sheet
landed mid-dive and the next frame's `hasPose` turned the pitch off). In `sigfx/dive` the first strafe slid level.
The Firing Line's kneel never had this, because `setPoses` asks for its poses as soon as the unit stands in the line.

## The change

1. `signatureClips(def)` (exported from `signatureFeel.ts`): the one-shot clips a card's signature plays on an instant
   event: Dive `dive` or `strafe` (by its shape), Backstep `hop_back`, Overrun `board_hop`, an attack with a fuse
   `detonate`. `updatePoses`, which already walks every unit each frame, asks `hasPose` for these once per unit when it
   first sees it (a `warmed` set, pruned like `poseSent`). A clip no pose sheet holds costs nothing (`wantPose` returns
   null).
2. `Drop3Overlay.updateDives` decides at the telegraph whether the plane plays its own clip and keeps that for the whole
   dive (`diveOwn`, cleared with `diveBeat`), so a sheet that lands mid-dive keeps that dive's pitch.

Checked through the real atlas in the dev page (a local hook that reads the view's one-shot, not committed): the first
strafe in `sigfx/dive` plays `strafe` from its telegraph (tick 69) to after the strike; with the warm-up switched off it
plays nothing. The first Voltigeurs backstep and the first Sticky Bomber stick play their clips.

**Limit:** the warm-up reads the card's abilities, so a card whose content does not carry the signature yet is not
warmed. Today that is the Moonlings (no Backstep until drop 3's Future part, C3b): in a scene that swaps a Moonling into
the backstep events, its first hop is still the generic leap. Once C3b gives it Backstep, it is warmed like the
Voltigeurs.
