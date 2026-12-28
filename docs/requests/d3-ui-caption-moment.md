# Request: a HUD moment banner holds a new caption back (UI-3 to the orchestrator)

**From:** UI-3 (`d3-ui`), answering REVIEW-D3V phase 2 round 1, item 2, and fix round 2, item 1 (a moment that starts while a caption is up). **To:** the orchestrator, who applies it
(`src/app` is not UI-3's). **Status:** applied; checked in code on 2026-12-28 (`main-ipy06f` daea4ebe) by SHIP-READY: `setMomentProbe` in `src/app/battle.ts` (around lines 71 and 267), passed as `moment` in the caption gate (around line 217), and the `.hud-moment` probe in `src/app/ui/BattleScreen.tsx`. Was: proposed, with the exact diff below. It applies on `d3-ui` (it sets
`CaptionGate.moment`, added to `src/tutorial/hints.ts` on `d3-ui`), alone or together with `d3-ui-bubble-avoid.md`.

## The problem

The caption gate in `battle.ts` sees the director's prompt, the power hint and the lead hints, but not the HUD's big
moment banners (`.hud-moment`: Overdrive, an evolve, a phase, blocked at their gate, a live match's away banner). The
Fuse warning covered "Overdrive! Gold ×2", and drop 1's Momentum caption showed over "Blocked at their gate".

## The change

- `src/tutorial/hints.ts` (UI-3, already on `d3-ui`): `CaptionGate.moment`. While it is true no caption starts, an
  urgent one included (an urgent warning keeps waiting until its blast, landing or mark is over, then is dropped), and a
  caption on screen gives way, exactly as it does to another teaching text: shown under 2 s, it goes back in the queue
  uncounted (a warning keeps its subject and its `until`, so it waits only while its blast or landing is still ahead);
  read longer, it counts and does not come back. Fix round 2, item 1: the first version let a caption already up
  stay, so a banner that came up a few ticks after the Fuse warning showed behind it. Tested in
  `sigCaptions3.test.ts`.
- `src/app/battle.ts`: `setMomentProbe`, read only while a caption shows or waits (as the teaching probe is), passed as
  `moment` in the gate.
- `src/app/ui/BattleScreen.tsx`: the probe is `root.current?.querySelector('.hud-moment') != null`, next to the power
  hint's probe.

With no banner up (every moment but a few seconds of a match) the gate is unchanged, so drops 1 and 2 behave as before
except that a caption no longer starts on, or stays over, a banner.

## How it was checked

Typecheck, lint and the app tests pass with the patch applied (on its own and with the bubble request).

In a running battle (fix round 2), on a scratch tree of `main-ipy06f` 63e2e18e with `d3-ui` and both requests:
`?dev=1&sig=1&quick=short` at 844 x 390, fast-forwarded with `__agebornDev` until drop 1's Momentum caption showed
(tick 2880, against Captain Kettle). An element with the class `hud-moment` was then put into the battle layer (a
stand-in for Overdrive's banner, with its text): two ticks later the bubble was gone, it stayed gone while the banner
stayed, and it came back with the same line a few ticks after the banner was removed
(`docs/signatures/reports/d3-ui/moment-cut-844.webp`: shown, cut, back). This is the calm path; the urgent path (a
Fuse or Dive warning cut and re-shown only before its blast or landing) is covered by the unit test. Not redone: a
Rook run with the real Overdrive banner over the Fuse warning, which needs the drop-3 content and Rook's bot.

## The diff

```diff
diff --git a/src/app/battle.ts b/src/app/battle.ts
index 6e8feee5..1566b240 100644
--- a/src/app/battle.ts
+++ b/src/app/battle.ts
@@ -67,6 +67,12 @@ export interface BattleHandle {
    * "Drag onto the battlefield") is on screen; a caption waits for it, and one on screen gives way.
    */
   setTeachingProbe(probe: (() => boolean) | null): void;
+  /**
+   * The HUD's big moment banners (REVIEW-D3V): the battle screen tells whether one is up (`.hud-moment`); a new caption
+   * waits for it (an urgent one only while its moment lasts), and one on screen gives way to it (back in the queue if
+   * it was hardly read).
+   */
+  setMomentProbe(probe: (() => boolean) | null): void;
   dispose(): void;
 }
 
@@ -162,6 +168,7 @@ export function createBattle(services: Services, setupIn: MatchSetup, o: BattleO
   const captions = new SignatureCaptions({ shown: o.save?.tutorial.hintsShown ?? {}, quiet: captionsQuiet(setup), carried: o.captionCarry ?? [] });
   let lastTeachTick = -SIG_CAPTION.quietTicks;
   let teachingProbe: (() => boolean) | null = null;
+  let momentProbe: (() => boolean) | null = null;
   // a caption gives way to the director's prompt, and leaves the bubble to it when it ends
   const leadHints = setup.config.lead ? new LeadHints(0, o.save?.tutorial.hintsShown ?? {}) : null;
   const showCaption = (tick: number): void => {
@@ -201,6 +208,7 @@ export function createBattle(services: Services, setupIn: MatchSetup, o: BattleO
       {
         otherOnScreen: director.prompt !== null || hud || (leadHints?.prompt() ?? null) !== null,
         calm: tick - lastTeachTick >= SIG_CAPTION.quietTicks && !director.dueWithin(tick, SIG_CAPTION.quietTicks),
+        moment: captions.active && momentProbe !== null && momentProbe(),
       },
     );
     if (cap.show) log.record('hintShown', cap.show.id, { tick: s.state.tick, match: setup.matchNumber });
@@ -249,6 +257,9 @@ export function createBattle(services: Services, setupIn: MatchSetup, o: BattleO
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
index 7f41a949..54f3af37 100644
--- a/src/app/ui/BattleScreen.tsx
+++ b/src/app/ui/BattleScreen.tsx
@@ -55,7 +55,13 @@ export function BattleScreen(p: {
   // on screen: a first-seen caption waits for it (the HUD's hint, in turn, waits while the bubble shows a caption).
   useEffect(() => {
     b.setTeachingProbe(() => root.current?.querySelector('[data-testid="hud-power-hint"]') != null);
-    return () => b.setTeachingProbe(null);
+    // A HUD moment banner (Overdrive, an evolve, a phase, blocked at their gate) holds a new caption back and cuts one
+    // on screen (REVIEW-D3V)
+    b.setMomentProbe(() => root.current?.querySelector('.hud-moment') != null);
+    return () => {
+      b.setTeachingProbe(null);
+      b.setMomentProbe(null);
+    };
   }, [b]);
   const live = b.live;
   const onSettings = p.onSettings;
```
