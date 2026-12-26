# Request: VIEW-3 to the owner of `src/visuals/adapters/atlas.ts` (WP4), through the lead: a duck-typed `bodyXformNow()`

From: VIEW-3 (branch `d3-view-l`), 2026-12-26, for REVIEW-D3V round 4 item 4. For: whoever holds
`src/visuals/adapters/atlas.ts` (DESIGN Part C WP4: `src/visuals/**`); the lead rules, since no drop-3 track owns the file
(PLAN-3 section 5).

Status: **done** (2026-12-26, approved by the orchestrator for VIEW-3 round 6). The patch below is applied as is, in its
own commit ("Apply d3-view-atlas-body-xform (orchestrator)") on `d3-view-l`; the test on the real `AtlasUnitView`
(REVIEW-D3V round 5 N1: `bodyXformNow().sx` changes sign after a retreat longer than `RETREAT_TURN_MS` and keeps it
when not turned) is in `src/visuals/test/atlasMotion.test.ts`. Drop 3's switch-on no longer waits on it.

## Why

The EMP switch turns a Barrier Trooper's hardlight screen off for 3 s, and the overlay (`src/render/signatureFeel.ts`)
draws the dead glass on the screen as drawn, frame by frame. The EMP stuns mechs only, so the light-bio trooper keeps
moving, and pulling back out of the Saboteur's reach is the natural answer (Fall back, or a Hold flag behind it,
A18.4.2). The atlas view turns any unit that retreats for longer than `RETREAT_TURN_MS` (700 ms, plus up to 180 ms by id)
and draws it facing home (`updateRetreat`, `setTurned`, `body.scale.x`). Nothing outside the view can see that turn
today: `aimNow` reports angles relative to the drawn facing, which cancels the facing out, and no hook exposes it. So the
dead glass kept the side's facing. After the turn the lit screen showed on the home side and the dark glass lay on the
trooper's torso, for up to about 2.1 s of the window (the review saw it at 844 x 390).

## The change (additive, one method)

Next to `bodyXform()` in `AtlasUnitView` (also as `d3-view-atlas-body-xform.patch` beside this file:
`git apply docs/requests/d3-view-atlas-body-xform.patch`):

```diff
@@ class AtlasUnitView implements UnitView {
     return candidates[pickAimedClip(candidates, aimAt, prev === null ? null : aimLevelOf(prev), maxLean)]?.anim ?? base;
   }
 
+  /**
+   * Drop 3 (duck-typed, the hardlight Cover's dead screen; `docs/requests/d3-view-atlas-body-xform.md`): the body's
+   * transform as last placed, in the root's space: offset (lu, y down), rotation (radians) and scale per lu. `sx` carries
+   * the drawn facing (mirrored while a long retreat walks home) and the turn's narrowing; `sx` and `sy` carry the squash,
+   * the pop and the cheer. Valid until the next call; null once destroyed.
+   */
+  bodyXformNow(): Readonly<BodyXform> | null {
+    return this.destroyed ? null : this.bodyXform();
+  }
+
   /** The body's transform as last placed: offset in the root's space, rotation, and scale per lu (x carries the facing). */
   private bodyXform(): BodyXform {
```

It reads the transform `place()` already set: `bodyXform()` is the private reader that `aimNow` and `damageFx` use. It
allocates nothing (it returns the same scratch object `aimNow` fills, valid until the next call of either) and changes
no behaviour. It is presentation only, with no sim, timing or balance effect.

## What uses it

- `signatureFeel.ts` (`bodyNow`, `heldScreen`): the dead glass, its static, the emitter, the flicker-out and the boot-up
  take the body's place, turn and scale from it. The facing it draws (the sign of `sx`) puts the face on the right side,
  the turn's narrowing (`turnScale`, down to half width over 140 ms, flipping at the middle) narrows it with the body,
  and the squash, pop and weave scale it (review round 4 N3). Views without the hook (stand-ins, the procedural views)
  keep today's reading: the side's facing and `aimNow` less the manifest muzzle.
- `signatureFeel.ts` (`drawnFacingOf`): the primed glint (a Saboteur falling back keeps it on its backpack coil) and the
  Fuse charges on a hull that falls back.
- The dev page's `__sigfx.held(id)` reports it as `bodySx`.

Until this lands, the branch behaves as round 4 did under a turn: correct while the trooper faces the enemy, mirrored
on the body after a turn for home. Drop 3 is behind `cover.hardlight` and live play never reaches it, but the hook has
to land before drop 3's switch-on.

## Tests

`src/render/test/signatures3.test.ts` drives the overlay with a fake Barrier Trooper view that plays the turn as
`atlas.ts` does (the same constants from `atlasMotion.ts`: `RETREAT_TURN_MS`, `RETREAT_UNTURN_MS`, `TURN_MS`,
`turnScale`, `turnHop`, the 180 ms spread by `loopPhase`). On every frame of the switch-off, for a wall that falls back
and stops while off and for one that walks home through the boot-up (each with and without Reduce motion), the glass is
on the body as drawn and faces its way. VIEW-3 verified the change at 844 x 390 and 1280 x 720 in the dev page's
`hardlight` scene, with this diff applied locally and not committed.
