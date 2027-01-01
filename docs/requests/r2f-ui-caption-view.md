# Request: first-seen captions see the camera (SIG-UI to the orchestrator)

**From:** SIG-UI (`r2f-ui`), drop 1's fix round R2F, UI S3-6 and the play review's cross-reference
(`docs/reviews/d1r2-ui.md` S3-6). **To:** the orchestrator, who applies it (`src/app` is not SIG-UI's).
**Status:** applied; checked in code on 2026-12-28 (`main-ipy06f` daea4ebe) by SHIP-READY: `setViewProbe` in `src/app/battle.ts` (around lines 80 and 270), passed as `inView` in the caption gate (around line 218), and the `unitScreenRect` probe in `src/app/ui/BattleScreen.tsx`. Was: proposed, with the exact diff below. It applies on `r2f-ui` (it sets `CaptionGate.inView`, added to
`src/tutorial/hints.ts` there) and on `main-ipy06f` once `r2f-ui` is in.

## The problem

Captions do not check the camera. The Cover caption once showed with no shield troop in view: it counted a glance far
off screen and then waited, carried, for "a shield troop on the field", which the scrolled-away camera did not show.

## The change

- `src/tutorial/hints.ts` (SIG-UI, on `r2f-ui`): `CaptionGate.inView(id)`. With it,
  - an event counts only while a troop it is about is in view (the charger, the shield or the troop it glanced, the
    formation, the raider or the shooter it ran past, the trampler or its victim, the burning troop, the attacker, the
    Hardened troop hit); the next one in view counts instead;
  - a caption starts only while a troop of its family is in view: a carried one waits for that, a fresh one waits
    within its 15 s (a drop's own line that no card holds, and a family no troop of the match has, start as before);
  - the urgent warnings (Sapper, Fuse, Dive, strafing run, Sunder pulse) skip both: they warn about your gate and lane
    wherever the camera is.
  Without `inView` (a headless run, a test, before the view exists) nothing changes.
- `src/app/battle.ts`: `setViewProbe`, passed as `inView` in the gate.
- `src/app/ui/BattleScreen.tsx`: the probe asks the battle view where the troop is drawn
  (`unitScreenRect`, null when it is not drawn) and whether that box overlaps the battle's width; with no view yet,
  or no width, every troop is in view.

The probe runs only for an event that would count and while a caption waits, at 20 ticks a second: one map lookup and
two camera transforms per troop it asks about.

## The diff

```diff
diff --git a/src/app/battle.ts b/src/app/battle.ts
--- a/src/app/battle.ts
+++ b/src/app/battle.ts
@@ -73,6 +73,11 @@ export interface BattleHandle {
    * it was hardly read).
    */
   setMomentProbe(probe: (() => boolean) | null): void;
+  /**
+   * The camera (R2F, UI S3-6): the battle screen tells whether a troop is on screen; a first-seen caption counts an
+   * event only while a troop it is about is in view, and starts only while one of its family is. Null: every troop is.
+   */
+  setViewProbe(probe: ((id: number) => boolean) | null): void;
   dispose(): void;
 }
 
@@ -169,6 +174,7 @@ export function createBattle(services: Services, setupIn: MatchSetup, o: BattleO
   let lastTeachTick = -SIG_CAPTION.quietTicks;
   let teachingProbe: (() => boolean) | null = null;
   let momentProbe: (() => boolean) | null = null;
+  let viewProbe: ((id: number) => boolean) | null = null;
   // a caption gives way to the director's prompt, and leaves the bubble to it when it ends
   const leadHints = setup.config.lead ? new LeadHints(0, o.save?.tutorial.hintsShown ?? {}) : null;
   const showCaption = (tick: number): void => {
@@ -209,6 +215,7 @@ export function createBattle(services: Services, setupIn: MatchSetup, o: BattleO
         otherOnScreen: director.prompt !== null || hud || (leadHints?.prompt() ?? null) !== null,
         calm: tick - lastTeachTick >= SIG_CAPTION.quietTicks && !director.dueWithin(tick, SIG_CAPTION.quietTicks),
         moment: captions.active && momentProbe !== null && momentProbe(),
+        ...(viewProbe ? { inView: viewProbe } : {}),
       },
     );
     if (cap.show) log.record('hintShown', cap.show.id, { tick: s.state.tick, match: setup.matchNumber });
@@ -260,6 +267,9 @@ export function createBattle(services: Services, setupIn: MatchSetup, o: BattleO
     setMomentProbe(probe) {
       momentProbe = probe;
     },
+    setViewProbe(probe) {
+      viewProbe = probe;
+    },
     dispose() {
       liveMatch?.dispose();
       unsubscribePrompt();
diff --git a/src/app/ui/BattleScreen.tsx b/src/app/ui/BattleScreen.tsx
--- a/src/app/ui/BattleScreen.tsx
+++ b/src/app/ui/BattleScreen.tsx
@@ -58,9 +58,18 @@ export function BattleScreen(p: {
     // A HUD moment banner (Overdrive, an evolve, a phase, blocked at their gate) holds a new caption back and cuts one
     // on screen (REVIEW-D3V)
     b.setMomentProbe(() => root.current?.querySelector('.hud-moment') != null);
+    // R2F UI S3-6: a first-seen caption counts and starts only with its troops on screen (no view yet: all are)
+    b.setViewProbe((id) => {
+      const v = ui.viewOf(s.sim);
+      const w = root.current?.clientWidth ?? 0;
+      if (!v || w <= 0) return true;
+      const r = v.unitScreenRect(id);
+      return r !== null && r.x + r.w > 0 && r.x < w;
+    });
     return () => {
       b.setTeachingProbe(null);
       b.setMomentProbe(null);
+      b.setViewProbe(null);
     };
   }, [b]);
   const live = b.live;
```

## How it was checked

See "How it was checked" in `docs/signatures/reports/r2f-ui.md` (typecheck, lint, the tutorial and app tests with the
patch applied, and a running battle at 844 x 390 with the camera scrolled away from a glance and back).
