# Request: a HUD moment banner holds a new caption back (UI-3 to the orchestrator)

**From:** UI-3 (`d3-ui`), answering REVIEW-D3V phase 2 round 1, item 2. **To:** the orchestrator, who applies it
(`src/app` is not UI-3's). **Status:** proposed, with the exact diff below. It applies on `d3-ui` (it sets
`CaptionGate.moment`, added to `src/tutorial/hints.ts` on `d3-ui`), alone or together with `d3-ui-bubble-avoid.md`.

## The problem

The caption gate in `battle.ts` sees the director's prompt, the power hint and the lead hints, but not the HUD's big
moment banners (`.hud-moment`: Overdrive, an evolve, a phase, blocked at their gate, a live match's away banner). The
Fuse warning covered "Overdrive! Gold ×2", and drop 1's Momentum caption showed over "Blocked at their gate".

## The change

- `src/tutorial/hints.ts` (UI-3, already on `d3-ui`): `CaptionGate.moment`. While it is true no caption starts, an
  urgent one included (an urgent warning keeps waiting until its blast, landing or mark is over, then is dropped), and a
  caption already on screen stays (the moment does not end it). Tested in `sigCaptions3.test.ts`.
- `src/app/battle.ts`: `setMomentProbe`, read only while a caption shows or waits (as the teaching probe is), passed as
  `moment` in the gate.
- `src/app/ui/BattleScreen.tsx`: the probe is `root.current?.querySelector('.hud-moment') != null`, next to the power
  hint's probe.

With no banner up (every moment but a few seconds of a match) the gate is unchanged, so drops 1 and 2 behave as before
except that a caption no longer starts on top of a banner.

## How it was checked

Typecheck, lint and the app tests pass with the patch applied (on its own and with the bubble request). Not checked in a
running battle: the probe is one selector, so the reviewer's Overdrive and "Blocked at their gate" runs are the check.

## The diff

```diff
diff --git a/src/app/battle.ts b/src/app/battle.ts
index d3cb7766..feb3b53d 100644
--- a/src/app/battle.ts
+++ b/src/app/battle.ts
@@ -64,6 +64,11 @@ export interface BattleHandle {
    * "Drag onto the battlefield") is on screen; a caption waits for it, and one on screen gives way.
    */
   setTeachingProbe(probe: (() => boolean) | null): void;
+  /**
+   * The HUD's big moment banners (REVIEW-D3V): the battle screen tells whether one is up (`.hud-moment`); a new caption
+   * waits for it (an urgent one only while its moment lasts), and one already up stays.
+   */
+  setMomentProbe(probe: (() => boolean) | null): void;
   dispose(): void;
 }
 
@@ -159,6 +164,7 @@ export function createBattle(services: Services, setupIn: MatchSetup, o: BattleO
   const captions = new SignatureCaptions({ shown: o.save?.tutorial.hintsShown ?? {}, quiet: captionsQuiet(setup), carried: o.captionCarry ?? [] });
   let lastTeachTick = -SIG_CAPTION.quietTicks;
   let teachingProbe: (() => boolean) | null = null;
+  let momentProbe: (() => boolean) | null = null;
   // a caption gives way to the director's prompt, and leaves the bubble to it when it ends
   const leadHints = setup.config.lead ? new LeadHints(0, o.save?.tutorial.hintsShown ?? {}) : null;
   const showCaption = (tick: number): void => {
@@ -197,6 +203,7 @@ export function createBattle(services: Services, setupIn: MatchSetup, o: BattleO
       {
         otherOnScreen: director.prompt !== null || hud || (leadHints?.prompt() ?? null) !== null,
         calm: tick - lastTeachTick >= SIG_CAPTION.quietTicks && !director.dueWithin(tick, SIG_CAPTION.quietTicks),
+        moment: captions.active && momentProbe !== null && momentProbe(),
       },
     );
     if (cap.show) log.record('hintShown', cap.show.id, { tick: s.state.tick, match: setup.matchNumber });
@@ -243,6 +250,9 @@ export function createBattle(services: Services, setupIn: MatchSetup, o: BattleO
     setTeachingProbe(probe) {
       teachingProbe = probe;
     },
+    setMomentProbe(probe) {
+      momentProbe = probe;
+    },
     dispose() {
       liveMatch?.dispose();
       unsubscribePrompt();
diff --git a/src/app/ui/BattleScreen.tsx b/src/app/ui/BattleScreen.tsx
index 7f41a949..89e080df 100644
--- a/src/app/ui/BattleScreen.tsx
+++ b/src/app/ui/BattleScreen.tsx
@@ -55,7 +55,12 @@ export function BattleScreen(p: {
   // on screen: a first-seen caption waits for it (the HUD's hint, in turn, waits while the bubble shows a caption).
   useEffect(() => {
     b.setTeachingProbe(() => root.current?.querySelector('[data-testid="hud-power-hint"]') != null);
-    return () => b.setTeachingProbe(null);
+    // A HUD moment banner (Overdrive, an evolve, a phase, blocked at their gate) holds a new caption back (REVIEW-D3V)
+    b.setMomentProbe(() => root.current?.querySelector('.hud-moment') != null);
+    return () => {
+      b.setTeachingProbe(null);
+      b.setMomentProbe(null);
+    };
   }, [b]);
   const live = b.live;
   const onSettings = p.onSettings;
```
