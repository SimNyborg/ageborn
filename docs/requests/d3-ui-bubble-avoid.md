# Request: the tutorial bubble keeps clear of a drop-3 warning's subject (UI-3 to the orchestrator)

**From:** UI-3 (`d3-ui`), answering REVIEW-D3V phase 2 round 1, item 1, and fix round 2, item 2 (the notch). **To:** the orchestrator, who applies it
(`src/app` is not UI-3's; one hunk is in `src/render/battleView.ts`, VIEW's file: two read-only getters, nothing drawn).
**Status:** proposed, with the exact diff below. It applies on `d3-ui` (and on `main-ipy06f` once `d3-ui` is merged,
because it reads `SignatureCaption.subject` from `src/tutorial/hints.ts`), alone or together with
`d3-ui-caption-moment.md` in either order.

## The problem

An untargeted hint sits in the middle of the screen, 38% of the way down (`placeBubble(null)`). On a phone that is the
air band, so the Dive caption covered the Dive Bomber while it said "Shoot the plane down first", and the glint caption
covered the bomber whose glint it explains.

## The change

- `src/tutorial/hints.ts` (UI-3, already on `d3-ui`): every drop-3 caption carries a `subject`: the troops it names
  (the diver; the charge's carrier and planter; the pulse's source; the glinting troop; the hardlight wall) and the lane
  points it marks (the locked shadow or strip with its half width; the pulse's ring; the blast point).
- `src/render/battleView.ts`: `unitScreenRect(id)` (a troop's drawn box in view-local CSS px; a craft is drawn about
  twice as wide as it is tall, so its box is widened by its height: the body size alone gave the Dive Bomber 41 px for
  an 80 px drawing) and `groundSpanScreen(xLu, halfLu)` (a stretch of road around a world x).
- `src/app/ui/TutorialBubble.tsx`: `placeFree`, for an untargeted bubble with a subject. Six slots: the middle at 38%
  as before, the left and right edges at that height, then the same three just under the top bar. The first slot clear
  of the subject and of the minimap strip wins, else the first clear of the subject, else the one covering least of
  it. The slot used last is kept while it stays clear, so the bubble does not hop as the plane flies. The subject's
  rects are followed every frame in the same `requestAnimationFrame` loop that follows a target. The edge slots sit
  inside the screen's safe area: `readSideInsets` reads `env(safe-area-inset-left/right)` once per caption from a
  hidden probe's computed padding, and the left slot starts at 8 px plus the left inset, the right slot ends 8 px plus
  the right inset from the edge (REVIEW-D3V fix round 2, item 2: at x = 8 a notched phone's sensor housing hid the
  first letters of each line). The middle slots do not move.
- `src/app/ui/BattleScreen.tsx`: passes the caption's subject to the bubble while that caption is the prompt.
- `src/app/test/bubbleAvoid.test.ts`: the plane at the right, the middle and the left of the lane, with its shadow,
  at 844 x 390, and once at 1280 x 720, using rects measured in a real match; and the same cases with 47 px insets on
  both sides (the edge slots stay inside them, one-sided insets move only their own slot, the middle is unchanged).

A caption without a subject (every drop-1 and drop-2 caption, every director hint) is placed exactly as before:
`placeFree` returns the old middle slot when the subject is empty, and the targeted path is untouched.

## How it was checked

On a scratch tree (never pushed) of `main-ipy06f` b4be0cc0 with `d3-content`, `d3-sim-a`, `d3-sim-b` and `d3-ui`
1bc9237e, in the sandbox (`?dev=1&sig=3&source=real&art=procedural&stage=1&format=w1.modern#sandbox/battle`, the scratch
tree's sandbox patched to load the drop-3 content), a Dive Bomber locking onto three standing Riflemen. The plane and
shadow rects came from the two getters. The real `placeFree` and `app.css` were imported from the dev server, and a real
bubble with the Dive line was placed:
`docs/signatures/reports/d3-ui/bubble-dive-right-844.webp` (the plane at the right: the bubble moves to the left edge),
`bubble-dive-midright-844.webp`, `bubble-dive-middle-844.webp` and `bubble-dive-1280.webp` (the subject rects dashed).
With the plane in the middle of a phone screen, no 440 px slot beside it is clear, so the bubble goes just under the
top bar and covers the minimap strip for the warning's few seconds. That is the order `placeBubble` already uses
(its own target first, the strip second), and covering the strip briefly costs less than covering the plane.
Typecheck, lint, `bubbleAvoid.test.ts` (6) and `uxFlow.test.ts` (13) pass with the patch applied.

The notch (fix round 2): on a scratch tree of `main-ipy06f` 63e2e18e with `d3-ui` and both requests, in the same
sandbox at 844 x 390 with Chromium's safe-area override at 47 px left and right
(`Emulation.setSafeAreaInsetsOverride`), `readSideInsets` read `{ l: 47, r: 47 }` from the real CSS. With the plane
right of the middle the bubble took the left slot at x = 55
(`docs/signatures/reports/d3-ui/bubble-notch-left-844.webp`, the housings drawn black); with the plane left of the
middle it took the right slot ending at x = 789 (`bubble-notch-right-844.webp`). `bubbleAvoid.test.ts` (8) passes.

Not checked: a full Quick Battle with the bubble on screen (the sandbox draws no tutorial bubble), so the reviewer's
check at 844 x 390 with the plane at the left, middle and right in a live battle still applies.

## The diff

```diff
diff --git a/src/app/test/bubbleAvoid.test.ts b/src/app/test/bubbleAvoid.test.ts
new file mode 100644
index 00000000..72032cb2
--- /dev/null
+++ b/src/app/test/bubbleAvoid.test.ts
@@ -0,0 +1,79 @@
+/**
+ * A drop-3 warning's bubble keeps clear of what it names (REVIEW-D3V phase 2 item 1: the Dive caption covered the plane
+ * it told the player to shoot down). The rects are the ones `BattleView.unitScreenRect` and `groundSpanScreen` gave in
+ * a real Modern sandbox match on the drop-3 content (a Dive Bomber's telegraph over three standing Riflemen), with the
+ * bubble's measured size (440 x 69 at 844 x 390 with two lines, 440 x 102 at 1280 x 720 with three).
+ */
+import { describe, expect, it } from 'vitest';
+import { placeFree, type Rect } from '../ui/TutorialBubble';
+
+const overlaps = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
+const boxOf = (p: { left: number; top: number }, w: number, h: number): Rect => ({ x: p.left, y: p.top, w, h });
+
+describe('the bubble keeps clear of a caption subject (REVIEW-D3V)', () => {
+  const W = 844;
+  const H = 390;
+  const BW = 440;
+  const BH = 69;
+  const strip: Rect = { x: 215, y: 42, w: 420, h: 34 };
+  // the plane at the right, the middle and the left of the lane, each with its locked shadow
+  const cases: Record<string, Rect[]> = {
+    right: [{ x: 560, y: 131, w: 107, h: 55 }, { x: 350, y: 256, w: 90, h: 40 }],
+    middle: [{ x: 329, y: 131, w: 107, h: 55 }, { x: 294, y: 256, w: 90, h: 40 }],
+    'middle right': [{ x: 460, y: 131, w: 107, h: 55 }, { x: 401, y: 256, w: 90, h: 40 }],
+    left: [{ x: 60, y: 131, w: 107, h: 55 }, { x: 150, y: 256, w: 90, h: 40 }],
+  };
+
+  for (const [name, subject] of Object.entries(cases)) {
+    it(`never covers the plane or its shadow with the plane at the ${name}, and stays on screen`, () => {
+      const pos = placeFree(BW, BH, W, H, H * 0.12, [strip], subject);
+      const box = boxOf(pos, BW, BH);
+      for (const r of subject) expect(overlaps(box, r), JSON.stringify({ box, r })).toBe(false);
+      expect(box.x).toBeGreaterThanOrEqual(0);
+      expect(box.x + box.w).toBeLessThanOrEqual(W);
+      expect(box.y).toBeGreaterThanOrEqual(H * 0.12);
+      expect(box.y + box.h).toBeLessThanOrEqual(H);
+    });
+  }
+
+  it('keeps the middle when nothing is in the way, and keeps clear of the minimap while a slot beside the plane is free', () => {
+    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], [])).toMatchObject({ slot: 0, left: (W - BW) / 2, top: H * 0.38 - BH / 2 });
+    for (const name of ['right', 'middle right', 'left'] as const) expect(overlaps(boxOf(placeFree(BW, BH, W, H, H * 0.12, [strip], cases[name]!), BW, BH), strip), name).toBe(false);
+  });
+
+  it('holds its slot while it stays clear, so it does not hop as the plane flies, and leaves it once the plane reaches it', () => {
+    const first = placeFree(BW, BH, W, H, H * 0.12, [strip], cases.right!);
+    expect(first.slot).toBe(1);
+    // the plane flies on toward the middle: the left slot is still clear, so it stays
+    const later = placeFree(BW, BH, W, H, H * 0.12, [strip], cases['middle right']!, first.slot);
+    expect(later.slot).toBe(first.slot);
+    // the plane reaches the left slot: the bubble moves
+    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], cases.left!, first.slot).slot).not.toBe(first.slot);
+  });
+
+  it("keeps its edge slots inside a notched phone's safe area (47 px each side in landscape; REVIEW-D3V round 2)", () => {
+    const notch = { l: 47, r: 47 };
+    for (const [name, subject] of Object.entries(cases)) {
+      const pos = placeFree(BW, BH, W, H, H * 0.12, [strip], subject, -1, notch);
+      const box = boxOf(pos, BW, BH);
+      for (const r of subject) expect(overlaps(box, r), `${name}: ${JSON.stringify({ box, r })}`).toBe(false);
+      expect(box.x, name).toBeGreaterThanOrEqual(notch.l);
+      expect(box.x + box.w, name).toBeLessThanOrEqual(W - notch.r);
+    }
+    // the plane at the right sends the bubble to the left slot, now just inside the housing's inset
+    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], cases.right!, -1, notch)).toMatchObject({ slot: 1, left: 8 + 47 });
+    // the plane left of the middle (under the middle and the left slot): the right slot, inset the same way
+    const leftish: Rect[] = [{ x: 180, y: 131, w: 107, h: 55 }];
+    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], leftish, -1, notch)).toMatchObject({ slot: 2, left: W - 8 - 47 - BW });
+    // one-sided (the housing on the left only): the right slot keeps the plain edge
+    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], leftish, -1, { l: 47, r: 0 })).toMatchObject({ slot: 2, left: W - 8 - BW });
+    // the middle slot is unchanged
+    expect(placeFree(BW, BH, W, H, H * 0.12, [strip], [], -1, notch).left).toBe((W - BW) / 2);
+  });
+
+  it('keeps clear at 1280 x 720 too', () => {
+    const subject: Rect[] = [{ x: 557, y: 299, w: 109, h: 56 }, { x: 527, y: 427, w: 91, h: 40 }];
+    const box = boxOf(placeFree(440, 102, 1280, 720, 720 * 0.12, [], subject), 440, 102);
+    for (const r of subject) expect(overlaps(box, r)).toBe(false);
+  });
+});
diff --git a/src/app/ui/BattleScreen.tsx b/src/app/ui/BattleScreen.tsx
index 7f41a949..1bd42b37 100644
--- a/src/app/ui/BattleScreen.tsx
+++ b/src/app/ui/BattleScreen.tsx
@@ -111,6 +111,7 @@ export function BattleScreen(p: {
           b.director.dismissHint();
           b.dismissCaption();
         }}
+        subject={prompt && b.captions.caption && prompt.id === `hint.${b.captions.caption.id}` ? (b.captions.caption.subject ?? null) : null}
       />
       {status === 'paused' && !p.externalPause ? (
         <div class="ab-pause" data-testid="pause">
diff --git a/src/app/ui/TutorialBubble.tsx b/src/app/ui/TutorialBubble.tsx
index efd493bf..5118946f 100644
--- a/src/app/ui/TutorialBubble.tsx
+++ b/src/app/ui/TutorialBubble.tsx
@@ -8,6 +8,7 @@
  */
 import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
 import type { PromptTarget, TutorialPrompt } from '@/tutorial';
+import type { CaptionSubject } from '@/tutorial/hints';
 import type { BattleView } from '@/render';
 
 /** HUD elements by prompt target (WP5's `data-testid`s). Mounts live on the canvas. */
@@ -147,6 +148,68 @@ export function placeBubble(t: Rect | null, bw: number, bh: number, W: number, H
   return clear ?? (options[0] as BubblePos);
 }
 
+/** The screen's left and right safe-area insets in px (`env(safe-area-inset-*)`). */
+export interface SideInsets {
+  l: number;
+  r: number;
+}
+
+const NO_INSETS: SideInsets = { l: 0, r: 0 };
+
+/** Reads the safe-area insets once, through a hidden probe padded by `env(safe-area-inset-left/right)`. */
+export function readSideInsets(root: HTMLElement): SideInsets {
+  const probe = document.createElement('div');
+  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)';
+  root.appendChild(probe);
+  const cs = getComputedStyle(probe);
+  const px = (v: string): number => {
+    const n = parseFloat(v);
+    return Number.isFinite(n) && n > 0 ? n : 0;
+  };
+  const out = { l: px(cs.paddingLeft), r: px(cs.paddingRight) };
+  probe.remove();
+  return out;
+}
+
+/** Overlap area of two rects (0 when apart). */
+function overlapArea(a: Rect, b: Rect): number {
+  return Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
+}
+
+/**
+ * Places an untargeted bubble (a hint, a first-seen caption) that must keep clear of its `subject` rects (the troop and
+ * the road a drop-3 warning names; REVIEW-D3V): the middle of the screen at 38% height as before, else the left or the
+ * right edge at that height, else the same three just under the top bar. The first slot clear of the subject and of
+ * `avoid` (the minimap strip) wins, else the first clear of the subject, else the one covering least of it. `prefer`
+ * keeps the slot used last while it is still clear, so the bubble does not hop as the plane flies. The edge slots sit
+ * inside the screen's safe area (`inset`: a notched phone's sensor housing in landscape; REVIEW-D3V round 2).
+ */
+export function placeFree(
+  bw: number,
+  bh: number,
+  W: number,
+  H: number,
+  topLimit: number,
+  avoid: readonly Rect[],
+  subject: readonly Rect[],
+  prefer = -1,
+  inset: SideInsets = NO_INSETS,
+): BubblePos & { slot: number } {
+  const midTop = H * 0.38 - bh / 2;
+  const highTop = topLimit + EDGE;
+  const lefts = [(W - bw) / 2, EDGE + inset.l, W - EDGE - inset.r - bw];
+  const slots: { left: number; top: number }[] = [...lefts.map((left) => ({ left, top: midTop })), ...lefts.map((left) => ({ left, top: highTop }))];
+  const box = (k: number): Rect => ({ x: slots[k]!.left, y: slots[k]!.top, w: bw, h: bh });
+  const hits = (k: number, rects: readonly Rect[]): number => rects.reduce((sum, r) => sum + overlapArea(box(k), r), 0);
+  const pick = (k: number): BubblePos & { slot: number } => ({ placement: 'center', left: slots[k]!.left, top: slots[k]!.top, arrow: 0, slot: k });
+  if (subject.length === 0) return pick(0);
+  if (prefer >= 0 && prefer < slots.length && hits(prefer, subject) === 0) return pick(prefer);
+  const all = slots.map((_, k) => k);
+  const clear = all.find((k) => hits(k, subject) === 0 && hits(k, avoid) === 0) ?? all.find((k) => hits(k, subject) === 0);
+  if (clear !== undefined) return pick(clear);
+  return pick(all.reduce((best, k) => (hits(k, subject) < hits(best, subject) ? k : best), 0));
+}
+
 /** A cartoon glove pointing up; its fingertip is at (19, 3) of the 48 px box. */
 function Hand() {
   const shapes = (
@@ -182,11 +245,19 @@ export function TutorialBubble(p: {
   mountsOwned: number;
   t: (key: string, vars?: Record<string, string | number>) => string;
   onDismiss: () => void;
+  /** What an untargeted caption is about (a drop-3 warning's troops and road): the bubble keeps clear of it. */
+  subject?: CaptionSubject | null;
 }) {
   const [rect, setRect] = useState<Rect | null>(null);
   const [size, setSize] = useState({ w: 0, h: 0 });
   const bubble = useRef<HTMLDivElement>(null);
   const { prompt, root, view, mountsOwned } = p;
+  const subject = p.subject ?? null;
+  // the subject's screen rects, followed every frame while the caption shows, and the free slot used last
+  const [subjectRects, setSubjectRects] = useState<readonly Rect[]>([]);
+  const freeSlot = useRef<{ id: string; slot: number }>({ id: '', slot: -1 });
+  // the safe-area insets, read when a caption with a subject first places itself (and again for each new caption)
+  const insets = useRef<{ id: string; v: SideInsets }>({ id: '', v: NO_INSETS });
 
   // Measure the bubble so it can be placed beside its target and kept on screen.
   useLayoutEffect(() => {
@@ -230,11 +301,20 @@ export function TutorialBubble(p: {
         const a = view ? view.powerAimScreen('home') : null;
         setAim((old) => (old && a && Math.abs(old.x - a.x) < 2 && Math.abs(old.y - a.y) < 2 ? old : a));
       }
+      if (subject && view && !prompt.target) {
+        const rects: Rect[] = [];
+        for (const id of subject.ids) {
+          const r = view.unitScreenRect(id);
+          if (r) rects.push(r);
+        }
+        for (const pt of subject.points) rects.push(view.groundSpanScreen(pt.x / 1000, pt.halfLu));
+        setSubjectRects((old) => (old.length === rects.length && old.every((o, k) => Math.abs(o.x - rects[k]!.x) < 2 && Math.abs(o.y - rects[k]!.y) < 2) ? old : rects));
+      } else setSubjectRects((old) => (old.length === 0 ? old : []));
       raf = requestAnimationFrame(tick);
     };
     tick();
     return () => cancelAnimationFrame(raf);
-  }, [prompt, root, view, mountsOwned]);
+  }, [prompt, root, view, mountsOwned, subject]);
 
   if (!prompt) return null;
   const box = root?.getBoundingClientRect();
@@ -242,7 +322,14 @@ export function TutorialBubble(p: {
   const H = box?.height ?? 600;
   // Never cover the minimap strip (its base and front buttons) unless the target is the strip itself.
   const avoid = prompt.target === 'minimap' ? [] : stripRects(root);
-  const pos = placeBubble(rect, size.w, size.h, W, H, H * 0.12, avoid);
+  let pos: BubblePos;
+  if (!rect && subjectRects.length > 0) {
+    const prefer = freeSlot.current.id === prompt.id ? freeSlot.current.slot : -1;
+    if (insets.current.id !== prompt.id && root) insets.current = { id: prompt.id, v: readSideInsets(root) };
+    const free = placeFree(size.w, size.h, W, H, H * 0.12, avoid, subjectRects, prefer, insets.current.v);
+    freeSlot.current = { id: prompt.id, slot: free.slot };
+    pos = free;
+  } else pos = placeBubble(rect, size.w, size.h, W, H, H * 0.12, avoid);
   const isMount = (prompt.target === 'mount0' || prompt.target === 'mount1' || prompt.target === 'mountBuy') && rect !== null && rect.w === MOUNT_RING_PX && rect.h === MOUNT_RING_PX;
   // Beats ask for an action: a hand shows it. Hints only point.
   const tapHand = prompt.kind === 'beat' && rect !== null && prompt.hand !== 'powerDrag';
diff --git a/src/render/battleView.ts b/src/render/battleView.ts
index 8c73e924..d15ad8c0 100644
--- a/src/render/battleView.ts
+++ b/src/render/battleView.ts
@@ -1503,6 +1503,35 @@ export class BattleView {
     return { x: pt.x, y: pt.y, scale: this.camera.scale };
   }
 
+  /**
+   * A troop's drawn box in view-local CSS px (its feet to its head, its body's width, a little margin), or null when
+   * it is not drawn: the tutorial bubble keeps clear of a caption's subject (REVIEW-D3V: the Dive warning covered the
+   * plane it named). Flyers included: their depth is their height in the air.
+   */
+  unitScreenRect(id: number): { x: number; y: number; w: number; h: number } | null {
+    const e = this.units.get(id);
+    if (!e || !e.view.root.visible) return null;
+    const feet = this.camera.worldToScreen(e.drawX, e.y);
+    const head = this.camera.worldToScreen(e.drawX, e.y + e.view.anchors.head.y);
+    const top = Math.min(feet.y, head.y);
+    const bottom = Math.max(feet.y, head.y);
+    // a craft is drawn about twice as wide as it is tall, far wider than its body size; a troop about half as wide
+    const half = Math.max(12, e.sizeLu * 0.5 * this.camera.scale, (bottom - top) * (e.air ? 1.2 : 0.4));
+    return { x: feet.x - half - 6, y: top - 8, w: 2 * half + 12, h: bottom - top + 16 };
+  }
+
+  /**
+   * A stretch of the road around world x `xLu` (± `halfLu`, at least 16 px each way) in view-local CSS px, from a
+   * little above the ground line to just below it: a dive's shadow or strip, a pulse's ring, a charge's blast point.
+   */
+  groundSpanScreen(xLu: number, halfLu: number): { x: number; y: number; w: number; h: number } {
+    const a = this.camera.worldToScreen(xLu - halfLu, 0);
+    const b = this.camera.worldToScreen(xLu + halfLu, 0);
+    const left = Math.min(a.x, b.x, (a.x + b.x) / 2 - 16);
+    const right = Math.max(a.x, b.x, (a.x + b.x) / 2 + 16);
+    return { x: left, y: a.y - 28, w: right - left, h: 40 };
+  }
+
   /** The slot the HUD aims now (A2.9.10: the dock has a Home and a Field button). */
   private aimSlot: PowerSlot = 'home';
   /** The preview's labels and reason, kept for the edge-scroll re-preview. */
```
