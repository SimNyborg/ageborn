/**
 * The tutorial prompt (DESIGN A8): a speech bubble next to the thing it talks about, a pulsing ring
 * around that thing, and a large animated hand that shows the action: a tap on cards, mounts and the
 * Evolve button, a drag for the Arrow Storm. Text only, at most 8 words; hints can be tapped away.
 *
 * The bubble never covers its target: it goes above the target when there is room, else below, to
 * the right or to the left, and its arrow points at the target (audit #2, #14).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { PromptTarget, TutorialPrompt } from '@/tutorial';
import type { CaptionSubject } from '@/tutorial/hints';
import type { BattleView } from '@/render';

/** HUD elements by prompt target (WP5's `data-testid`s). Mounts live on the canvas. */
const TESTID: Partial<Record<PromptTarget, string>> = {
  card0: 'hud-card-0',
  card1: 'hud-card-1',
  card2: 'hud-card-2',
  card3: 'hud-card-3',
  card4: 'hud-card-4',
  card5: 'hud-card-5',
  card6: 'hud-card-6',
  gold: 'hud-gold',
  evolve: 'hud-evolve',
  power: 'hud-power',
  stance: 'hud-stance',
  stanceCharge: 'hud-stance-charge',
  stanceHold: 'hud-stance-hold',
  lastStand: 'hud-laststand',
  minimap: 'hud-minimap-strip',
};

/** The ring around a mount on the canvas (CSS px). */
export const MOUNT_RING_PX = 64;
/** Gap between the bubble's arrow tip and its target. */
const GAP = 16;
/** Space kept free at the screen edges. */
const EDGE = 8;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  /** A target to look at, not to tap (no hand). */
  look?: boolean;
  /** Where the hand's fingertip lands, when not the centre (a part of the target that leaves its label free). */
  tip?: { x: number; y: number };
}

export type Placement = 'above' | 'below' | 'right' | 'left' | 'center';

export interface BubblePos {
  placement: Placement;
  left: number;
  top: number;
  /** Where the arrow meets the bubble edge, along that edge, from the bubble's left/top. */
  arrow: number;
}

/**
 * The Council beat's target as the player goes (MVP fix 2026-10-01: the ring stayed on the gold while
 * the sheet was open): the selected Economy pick (tap again), else its first ready pick, else Back
 * (another line is open), else the Economy track (the overview), else the Council button.
 */
const COUNCIL_STEPS: readonly { q: string; look?: true; aim?: string }[] = [
  // the hand taps the pick's badge, so its "Tap again to research" stays readable (R6 leftovers review round 2, finding 2)
  { q: '[data-testid="hud-council-line-economy"] .hud-pick.is-selected', aim: '.hud-pick-badge' },
  { q: '[data-testid="hud-council-line-economy"] .hud-pick.is-ready' },
  // A player who cannot pay yet (the beat shows by 1:15 whatever the gold; R7 flows review, finding 2): the ring frames
  // the pick's "Need N more gold" with no hand, since a tap on it does nothing, and the beat lets go after 12 s.
  { q: '[data-testid="hud-council-line-economy"] .hud-pick.is-poor .hud-pick-note', look: true },
  { q: '[data-testid="hud-council-sheet"] [data-testid="hud-council-back"]' },
  { q: '[data-testid="hud-track-economy"]' },
  { q: '[data-testid="hud-council"]' },
];

function targetRect(root: HTMLElement, target: PromptTarget | null, view: BattleView | undefined, mountsOwned: number): Rect | null {
  if (!target) return null;
  const box = root.getBoundingClientRect();
  if (target === 'council') {
    for (const step of COUNCIL_STEPS) {
      const el = root.querySelector<HTMLElement>(step.q);
      const r = el?.getBoundingClientRect();
      if (!el || !r || r.width <= 0) continue;
      const a = step.aim ? el.querySelector<HTMLElement>(step.aim)?.getBoundingClientRect() : undefined;
      const tip = a && a.width > 0 ? { x: a.left + a.width / 2 - box.left, y: a.top + a.height / 2 - box.top } : undefined;
      return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height, ...(step.look ? { look: true } : {}), ...(tip ? { tip } : {}) };
    }
    return null;
  }
  const id = TESTID[target];
  if (id) {
    const el = root.querySelector<HTMLElement>(`[data-testid="${id}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return null;
    // A card's "Beats Heavy" chip (A9.2) sits above it: the bubble goes above the chip, never over it.
    const chip = root.querySelector<HTMLElement>(`[data-testid="${id}-counter"]`)?.getBoundingClientRect();
    if (chip && chip.width > 0) {
      const top = Math.min(r.top, chip.top);
      const left = Math.min(r.left, chip.left);
      const right = Math.max(r.right, chip.right);
      return { x: left - box.left, y: top - box.top, w: right - left, h: r.bottom - top };
    }
    return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
  }
  const mount = target === 'mount0' ? 0 : target === 'mount1' ? 1 : target === 'mountBuy' ? mountsOwned : -1;
  // The mount's popover is open: point at its first build option (the Rock Thrower in match 1).
  if (mount >= 0 && target !== 'mountBuy') {
    const option = root.querySelector<HTMLElement>('[data-testid="hud-pop-build-0"]');
    if (option) {
      const r = option.getBoundingClientRect();
      return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
    }
  }
  const p = mount >= 0 ? view?.mountScreenPoint(mount) : null;
  const half = MOUNT_RING_PX / 2;
  return p ? { x: p.x - half, y: p.y - half, w: MOUNT_RING_PX, h: MOUNT_RING_PX } : null;
}

/** True when two rects overlap. */
function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/**
 * Places a `bw` × `bh` bubble next to `t` inside a `W` × `H` screen without covering `t`: above,
 * below, right, then left; the first side with room wins. `top` keeps the HUD top bar free. A side
 * whose bubble would cover one of the `avoid` rects (the caller passes the minimap strip with its jump
 * buttons and the gold counter, each unless it is the target) is skipped while another side fits; if
 * none does, the first side with room is used anyway.
 */
export function placeBubble(
  t: Rect | null,
  bw: number,
  bh: number,
  W: number,
  H: number,
  topLimit = 0,
  avoid: readonly Rect[] = [],
  hard: readonly Rect[] = [],
): BubblePos {
  if (!t) return { placement: 'center', left: (W - bw) / 2, top: H * 0.38 - bh / 2, arrow: 0 };
  const cx = t.x + t.w / 2;
  const cy = t.y + t.h / 2;
  const clampX = (x: number): number => Math.max(EDGE, Math.min(W - EDGE - bw, x));
  const clampY = (y: number): number => Math.max(topLimit + EDGE, Math.min(H - EDGE - bh, y));
  const options: BubblePos[] = [];
  const aboveTop = t.y - GAP - bh;
  if (aboveTop >= topLimit + EDGE) {
    const left = clampX(cx - bw / 2);
    options.push({ placement: 'above', left, top: aboveTop, arrow: cx - left });
  }
  const belowTop = t.y + t.h + GAP;
  if (belowTop + bh <= H - EDGE) {
    const left = clampX(cx - bw / 2);
    options.push({ placement: 'below', left, top: belowTop, arrow: cx - left });
  }
  const rightLeft = t.x + t.w + GAP;
  if (rightLeft + bw <= W - EDGE) {
    const top = clampY(cy - bh / 2);
    options.push({ placement: 'right', left: rightLeft, top, arrow: cy - top });
  }
  const leftLeft = t.x - GAP - bw;
  if (leftLeft >= EDGE || options.length === 0) {
    const top = clampY(cy - bh / 2);
    options.push({ placement: 'left', left: Math.max(EDGE, leftLeft), top, arrow: cy - top });
  }
  // `hard` rects (the tutorial hand) may never be covered: a side whose bubble would sit on one moves away from its
  // target, along its own axis, until it is clear, if the screen has room (R7 flows review, finding 1: the hand on the
  // minimap hid "or t" of the line under it); a side that cannot clear them drops out
  const fitted = hard.length === 0 ? options : options.map((o) => clearOf(o, bw, bh, W, H, topLimit, hard)).filter((o): o is BubblePos => o !== null);
  const pool = fitted.length > 0 ? fitted : options;
  const clear = pool.find((o) => !avoid.some((a) => overlaps({ x: o.left, y: o.top, w: bw, h: bh }, a)));
  if (clear) return clear;
  // no side is clear of the `avoid` rects where it stands: the first that can move clear of them (and of `hard`) along
  // its axis does (the Economy beat's bubble rises over the gold counter and the card prices)
  for (const o of pool) {
    const moved = clearOf(o, bw, bh, W, H, topLimit, [...hard, ...avoid]);
    if (moved) return moved;
  }
  return pool[0] as BubblePos;
}

/**
 * The bubble and the tap hand together: the bubble never covers any part of the hand's swing (its `handSweep`). The
 * hand hangs on its preferred side first, then on the other; where neither leaves room for the bubble, the hand is left
 * out (`hand` null) and the ring alone points.
 */
export function placeWithHand(
  t: Rect,
  bw: number,
  bh: number,
  W: number,
  H: number,
  topLimit: number,
  avoid: readonly Rect[],
  flipFirst: boolean,
): { pos: BubblePos; hand: HandBox | null; flip: boolean } {
  const tipX = t.tip?.x ?? t.x + t.w / 2;
  const tipY = t.tip?.y ?? t.y + t.h / 2;
  const down = handOffBottom(tipY, H);
  for (const flip of [flipFirst, !flipFirst]) {
    const hand = handRect(tipX, tipY, flip, down);
    const pos = placeBubble(t, bw, bh, W, H, topLimit, avoid, [handSweep(hand)]);
    if (!overlaps({ x: pos.left, y: pos.top, w: bw, h: bh }, handSweep(hand))) return { pos, hand, flip };
  }
  return { pos: placeBubble(t, bw, bh, W, H, topLimit, avoid), hand: null, flip: flipFirst };
}

/** `o` moved along its side's axis until its box is clear of every `hard` rect, or null when the screen runs out. */
function clearOf(o: BubblePos, bw: number, bh: number, W: number, H: number, topLimit: number, hard: readonly Rect[]): BubblePos | null {
  const at = { ...o };
  for (let pass = 0; pass < hard.length + 1; pass += 1) {
    const hit = hard.find((h) => overlaps({ x: at.left, y: at.top, w: bw, h: bh }, h));
    if (!hit) return at;
    if (at.placement === 'below') at.top = hit.y + hit.h + 4;
    else if (at.placement === 'above') at.top = hit.y - 4 - bh;
    else if (at.placement === 'right') at.left = hit.x + hit.w + 4;
    else if (at.placement === 'left') at.left = hit.x - 4 - bw;
    else return null;
  }
  const inside = at.left >= EDGE && at.left + bw <= W - EDGE && at.top >= topLimit + EDGE && at.top + bh <= H - EDGE;
  return inside && !hard.some((h) => overlaps({ x: at.left, y: at.top, w: bw, h: bh }, h)) ? at : null;
}

/** The screen's left and right safe-area insets in px (`env(safe-area-inset-*)`). */
export interface SideInsets {
  l: number;
  r: number;
}

const NO_INSETS: SideInsets = { l: 0, r: 0 };

/** Reads the safe-area insets once, through a hidden probe padded by `env(safe-area-inset-left/right)`. */
export function readSideInsets(root: HTMLElement): SideInsets {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)';
  root.appendChild(probe);
  const cs = getComputedStyle(probe);
  const px = (v: string): number => {
    const n = parseFloat(v);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  const out = { l: px(cs.paddingLeft), r: px(cs.paddingRight) };
  probe.remove();
  return out;
}

/** Overlap area of two rects (0 when apart). */
function overlapArea(a: Rect, b: Rect): number {
  return Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
}

/**
 * Places an untargeted bubble (a hint, a first-seen caption) that must keep clear of its `subject` rects (the troop and
 * the road a drop-3 warning names; REVIEW-D3V): the middle of the screen at 38% height as before, else the left or the
 * right edge at that height, else the same three just under the top bar. The first slot clear of the subject and of
 * `avoid` (the minimap strip and the gold counter) wins, else the first clear of the subject, else the one covering
 * least of it. `prefer` keeps the slot used last while it is still clear, so the bubble does not hop as the plane
 * flies. The edge slots sit inside the screen's safe area (`inset`: a notched phone's sensor housing in landscape;
 * REVIEW-D3V round 2).
 */
export function placeFree(
  bw: number,
  bh: number,
  W: number,
  H: number,
  topLimit: number,
  avoid: readonly Rect[],
  subject: readonly Rect[],
  prefer = -1,
  inset: SideInsets = NO_INSETS,
): BubblePos & { slot: number } {
  const midTop = H * 0.38 - bh / 2;
  const highTop = topLimit + EDGE;
  const lefts = [(W - bw) / 2, EDGE + inset.l, W - EDGE - inset.r - bw];
  const slots: { left: number; top: number }[] = [...lefts.map((left) => ({ left, top: midTop })), ...lefts.map((left) => ({ left, top: highTop }))];
  const box = (k: number): Rect => ({ x: slots[k]!.left, y: slots[k]!.top, w: bw, h: bh });
  const hits = (k: number, rects: readonly Rect[]): number => rects.reduce((sum, r) => sum + overlapArea(box(k), r), 0);
  const pick = (k: number): BubblePos & { slot: number } => ({ placement: 'center', left: slots[k]!.left, top: slots[k]!.top, arrow: 0, slot: k });
  if (subject.length === 0) return pick(0);
  if (prefer >= 0 && prefer < slots.length && hits(prefer, subject) === 0) return pick(prefer);
  const all = slots.map((_, k) => k);
  const clear = all.find((k) => hits(k, subject) === 0 && hits(k, avoid) === 0) ?? all.find((k) => hits(k, subject) === 0);
  if (clear !== undefined) return pick(clear);
  return pick(all.reduce((best, k) => (hits(k, subject) < hits(best, subject) ? k : best), 0));
}

/** A cartoon glove pointing up; its fingertip is at (19, 3) of the 48 px box. */
function Hand() {
  const shapes = (
    <>
      <rect x="14" y="2" width="10" height="26" rx="5" />
      <circle cx="28.5" cy="21" r="5" />
      <circle cx="34.5" cy="23" r="4.6" />
      <rect x="11" y="19" width="28" height="21" rx="9" />
      <ellipse cx="10.5" cy="28" rx="4.6" ry="7.5" transform="rotate(-24 10.5 28)" />
    </>
  );
  return (
    <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
      <g fill="#1b1330" stroke="#1b1330" stroke-width="5" stroke-linejoin="round">
        {shapes}
        <rect x="12" y="37" width="26" height="9" rx="3" />
      </g>
      <g fill="#fffaf0">{shapes}</g>
      <rect x="12" y="37" width="26" height="9" rx="3" fill="#ffc53d" />
      <path d="M17 7 v14" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
      <path d="M22 30 q5 3 11 0" stroke="#d9cdb2" stroke-width="2" fill="none" stroke-linecap="round" />
    </svg>
  );
}

/** Fingertip offset inside the hand box, so the tip lands on the target. */
const TIP = { x: 19, y: 3 };

/** The tap hand's box, and whether it comes in from above (`down`: its fingertip at the bottom of the box). */
export type HandBox = Rect & { down?: boolean };

/**
 * The tap hand's box for a fingertip at (`tipX`, `tipY`): hanging down and right of it, or left when `flip`. With `down`
 * it comes in from above instead, pointing down (a target at the bottom edge, where a hanging hand would be off the
 * screen: R6 leftovers review, finding 4).
 */
export function handRect(tipX: number, tipY: number, flip: boolean, down = false): HandBox {
  const x = flip ? tipX - (48 - TIP.x) - 4 : tipX - TIP.x + 4;
  return down ? { x, y: tipY - (48 - TIP.y) - 6, w: 48, h: 48, down: true } : { x, y: tipY - TIP.y + 6, w: 48, h: 48 };
}

/**
 * Whether a hanging hand at (`tipX`, `tipY`) would run off the bottom of an `H` tall screen: more than 10 px of it at the
 * low point of its tap (14 px under its box).
 */
export function handOffBottom(tipY: number, H: number): boolean {
  const h = handRect(0, tipY, false);
  return h.y + h.h + 14 > H + 10;
}

/** The drag hand's path (`ab-drag`: from its box at (`x`, `y`) by (`dx`, `dy`)), as boxes at most 16 px apart. */
export function dragPath(x: number, y: number, dx: number, dy: number): Rect[] {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 16));
  const out: Rect[] = [];
  for (let k = 0; k <= n; k += 1) out.push({ x: x + (dx * k) / n - 2, y: y + (dy * k) / n - 2, w: 52, h: 56 });
  return out;
}

/**
 * Everything the tap hand covers while it taps (`ab-tap` in app.css: up to 10 px right and 14 px down, a -8° tilt about
 * the fingertip, a 4 px drop shadow), with a 2 px margin.
 */
export function handSweep(h: HandBox): Rect {
  // from above (`ab-tap-down`) it rises 14 px instead of sinking, and its shadow falls on its own box
  return h.down ? { x: h.x - 2, y: h.y - 16, w: h.w + 21, h: h.h + 22 } : { x: h.x - 2, y: h.y - 2, w: h.w + 21, h: h.h + 22 };
}

export function TutorialBubble(p: {
  prompt: TutorialPrompt | null;
  root: HTMLElement | null;
  view: BattleView | undefined;
  mountsOwned: number;
  t: (key: string, vars?: Record<string, string | number>) => string;
  onDismiss: () => void;
  /** The player followed a beat to its pick step (the Economy beat's ring is on the pick): the director's `follow`. */
  onFollow?: (id: string) => void;
  /** What an untargeted caption is about (a drop-3 warning's troops and road): the bubble keeps clear of it. */
  subject?: CaptionSubject | null;
}) {
  const [rect, setRect] = useState<Rect | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const bubble = useRef<HTMLDivElement>(null);
  const { prompt, root, view, mountsOwned } = p;
  const subject = p.subject ?? null;
  // the subject's screen rects, followed every frame while the caption shows, and the free slot used last
  const [subjectRects, setSubjectRects] = useState<readonly Rect[]>([]);
  const freeSlot = useRef<{ id: string; slot: number }>({ id: '', slot: -1 });
  // the safe-area insets, read once per caption with a subject, in a layout effect (never in the render path)
  const [insets, setInsets] = useState<SideInsets>(NO_INSETS);

  // Balanced lines (`text-wrap: balance`) leave the box as wide as the longest line could have been: shrink it to the
  // widest line it drew, so the bubble is no wider than its text needs (R7 flows review, finding 2).
  const text = prompt ? `${prompt.id}|${prompt.textKey}|${JSON.stringify(prompt.varKeys ?? null)}` : '';
  const vw = root?.clientWidth ?? 0;
  useLayoutEffect(() => {
    const el = bubble.current;
    if (!el) return;
    el.style.width = '';
    const node = [...el.childNodes].find((n) => n.nodeType === 3);
    if (!node || typeof document.createRange !== 'function') return;
    const range = document.createRange();
    range.selectNodeContents(node);
    // a range may return a box per word: group them into lines by their top
    const lines = new Map<number, { l: number; r: number }>();
    for (const r of range.getClientRects()) {
      if (r.width <= 0) continue;
      const key = Math.round(r.top);
      const line = lines.get(key);
      lines.set(key, line ? { l: Math.min(line.l, r.left), r: Math.max(line.r, r.right) } : { l: r.left, r: r.right });
    }
    if (lines.size < 2) return;
    // the client rects carry the bubble's pop-in scale (`ab-pop`): measure in its own, unscaled pixels
    const scale = el.getBoundingClientRect().width / Math.max(1, el.offsetWidth);
    if (!(scale > 0.05)) return;
    const widest = Math.max(...[...lines.values()].map((x) => x.r - x.l)) / scale;
    const cs = getComputedStyle(el);
    const chrome = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
    if (Number.isFinite(widest) && Number.isFinite(chrome) && widest + chrome < el.offsetWidth - 1) el.style.width = `${Math.ceil(widest + chrome + 1)}px`;
  }, [text, vw]);

  // Measure the bubble so it can be placed beside its target and kept on screen.
  useLayoutEffect(() => {
    const w = bubble.current?.offsetWidth ?? 0;
    const h = bubble.current?.offsetHeight ?? 0;
    if (w !== size.w || h !== size.h) setSize({ w, h });
  });

  // Read the insets when a caption with a subject arrives; before paint, so its first placement already has them.
  const readsInsets = prompt !== null && !prompt.target && subject !== null && root !== null;
  useLayoutEffect(() => {
    if (!readsInsets || !root) return;
    const v = readSideInsets(root);
    setInsets((old) => (old.l === v.l && old.r === v.r ? old : v));
  }, [readsInsets, root, prompt?.id]);

  // A17.6: a beat about a mount first brings your base into view and holds the auto camera until it ends.
  const onBase = prompt?.target === 'mount0' || prompt?.target === 'mount1' || prompt?.target === 'mountBuy';
  useEffect(() => {
    if (!onBase || !view) return undefined;
    view.showBase();
    view.cameraHold('tutorial', true);
    return () => view.cameraHold('tutorial', false);
  }, [onBase, view, prompt?.id]);

  // The power drag beat brings a legal drop point into view and holds the camera there while it shows,
  // so the hand never demonstrates a drop into the enemy half (MVP fix 2026-10-01).
  const dragBeat = prompt?.hand === 'powerDrag';
  useEffect(() => {
    if (!dragBeat || !view) return undefined;
    view.powerAimScreen('home', true);
    view.cameraHold('tutorial', true);
    return () => view.cameraHold('tutorial', false);
  }, [dragBeat, view, prompt?.id]);

  // A card's prompt waits while the War Council's sheet covers the tray (R6 leftovers review, finding 1: the ring
  // framed a research card under the words "Try ranged troops"); it shows again when the sheet closes, if still current.
  const [held, setHeld] = useState(false);
  // Follow the target (HUD layout and the camera move); cheap, and only while a prompt shows.
  const [aim, setAim] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!prompt || !root) {
      setRect(null);
      setAim(null);
      return undefined;
    }
    let raf = 0;
    const tick = (): void => {
      const covers = prompt.target !== null && prompt.target.startsWith('card') && root.querySelector('[data-testid="hud-council-sheet"]') !== null;
      setHeld(covers);
      const r = targetRect(root, prompt.target, view, mountsOwned);
      setRect((old) =>
        old && r && Math.abs(old.x - r.x) < 0.5 && Math.abs(old.y - r.y) < 0.5 && old.w === r.w && old.h === r.h && old.look === r.look && old.tip?.x === r.tip?.x && old.tip?.y === r.tip?.y ? old : r,
      );
      if (prompt.hand === 'powerDrag') {
        const a = view ? view.powerAimScreen('home') : null;
        setAim((old) => (old && a && Math.abs(old.x - a.x) < 2 && Math.abs(old.y - a.y) < 2 ? old : a));
      }
      if (subject && view && !prompt.target) {
        const rects: Rect[] = [];
        for (const id of subject.ids) {
          const r = view.unitScreenRect(id);
          if (r) rects.push(r);
        }
        for (const pt of subject.points) rects.push(view.groundSpanScreen(pt.x / 1000, pt.halfLu));
        setSubjectRects((old) => (old.length === rects.length && old.every((o, k) => Math.abs(o.x - rects[k]!.x) < 2 && Math.abs(o.y - rects[k]!.y) < 2) ? old : rects));
      } else setSubjectRects((old) => (old.length === 0 ? old : []));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [prompt, root, view, mountsOwned, subject]);

  // the Economy beat followed to its pick (the ring frames the pick's "Need N"): the director keeps it up, with its pick line
  const onFollow = p.onFollow;
  const followedStep = prompt?.kind === 'beat' && prompt.target === 'council' && rect?.look === true;
  useEffect(() => {
    if (followedStep && prompt) onFollow?.(prompt.id);
  }, [followedStep, prompt?.id, onFollow]);

  if (!prompt || held) return null;
  const box = root?.getBoundingClientRect();
  const W = box?.width ?? 800;
  const H = box?.height ?? 600;
  // Never cover the minimap strip (its base and front buttons) unless the target is the strip itself, nor the gold
  // counter unless it is the target (item 59: the Evolve beat's bubble sat on it; it now goes beside the button).
  // Nor the cards' prices unless a card is the target (R7 flows review, finding 2: the Economy beat hid five of them).
  const onCard = prompt.target !== null && prompt.target.startsWith('card');
  const avoid = [
    ...(prompt.target === 'minimap' ? [] : stripRects(root)),
    ...(prompt.target === 'gold' ? [] : rectOf(root, '[data-testid="hud-gold"]')),
    ...(onCard ? [] : rectsOf(root, '.hud-card-cost')),
  ];
  let pos: BubblePos | null = null;
  if (!rect && subjectRects.length > 0) {
    const prefer = freeSlot.current.id === prompt.id ? freeSlot.current.slot : -1;
    const free = placeFree(size.w, size.h, W, H, H * 0.12, avoid, subjectRects, prefer, insets);
    freeSlot.current = { id: prompt.id, slot: free.slot };
    pos = free;
  }
  const isMount = (prompt.target === 'mount0' || prompt.target === 'mount1' || prompt.target === 'mountBuy') && rect !== null && rect.w === MOUNT_RING_PX && rect.h === MOUNT_RING_PX;
  // Beats ask for an action: a hand shows it. Hints only point.
  const tapHand = prompt.kind === 'beat' && rect !== null && !rect.look && prompt.hand !== 'powerDrag';
  // The hand hangs down and to the right of the fingertip; where that would cover the minimap (the
  // Evolve button sits beside its base button), it is mirrored to hang to the left instead.
  const tipX = rect ? (rect.tip?.x ?? rect.x + rect.w / 2) : 0;
  const tipY = rect ? (rect.tip?.y ?? rect.y + rect.h / 2) : 0;
  const handAt = (flip: boolean): HandBox => handRect(tipX, tipY, flip, handOffBottom(tipY, H));
  const covered = (h: Rect): number => avoid.reduce((sum, a) => sum + Math.max(0, Math.min(h.x + h.w, a.x + a.w) - Math.max(h.x, a.x)) * Math.max(0, Math.min(h.y + h.h, a.y + a.h) - Math.max(h.y, a.y)), 0);
  let flipHand = tapHand && covered(handAt(true)) < covered(handAt(false));
  let hand: HandBox | null = tapHand ? handAt(flipHand) : null;
  // the bubble's text never sits under the hand (R7 flows review, finding 1)
  if (!pos && tapHand && rect) {
    const both = placeWithHand(rect, size.w, size.h, W, H, H * 0.12, avoid, flipHand);
    pos = both.pos;
    hand = both.hand;
    flipHand = both.flip;
  }
  // the power drag's hand travels from the button to the drop point: the bubble keeps off its whole path
  const drag =
    prompt.hand === 'powerDrag' && rect
      ? {
          x: rect.x + rect.w / 2 - TIP.x,
          y: rect.y + rect.h / 2 - TIP.y,
          dx: Math.round((aim ? Math.max(24, Math.min(W - 24, aim.x)) : W * 0.4) - (rect.x + rect.w / 2)),
          dy: Math.round((aim ? aim.y : H * 0.55) - (rect.y + rect.h / 2)),
        }
      : null;
  if (!pos) pos = placeBubble(rect, size.w, size.h, W, H, H * 0.12, avoid, drag ? dragPath(drag.x, drag.y, drag.dx, drag.dy) : []);
  return (
    <>
      {rect ? (
        <div
          class={`ab-ring${isMount ? ' ab-ring--round' : ''}`}
          data-testid="tutorial-ring"
          style={{ left: `${rect.x - 6}px`, top: `${rect.y - 6}px`, width: `${rect.w + 12}px`, height: `${rect.h + 12}px` }}
        />
      ) : null}
      <div
        ref={bubble}
        class={`ab-bubble ab-bubble--${pos.placement}${prompt.kind === 'hint' ? ' ab-bubble--hint' : ''}`}
        data-testid="tutorial-bubble"
        data-prompt={prompt.id}
        data-placement={pos.placement}
        style={{
          left: `${Math.round(pos.left)}px`,
          top: `${Math.round(pos.top)}px`,
          ['--ab-arrow' as string]: `${Math.round(pos.arrow)}px`,
        }}
        onClick={prompt.kind === 'hint' ? p.onDismiss : undefined}
      >
        {prompt.varKeys
          ? p.t(prompt.textKey, Object.fromEntries(Object.entries(prompt.varKeys).map(([k, key]) => [k, p.t(key)])))
          : p.t(prompt.textKey)}
      </div>
      {tapHand && rect && hand ? (
        <div
          class={`ab-hand ab-hand--tap${flipHand ? ' ab-hand--flip' : ''}${hand.down ? ' ab-hand--down' : ''}`}
          data-testid="tutorial-hand"
          aria-hidden="true"
          style={{ left: `${Math.round(hand.x)}px`, top: `${Math.round(hand.y)}px` }}
        >
          <i class="ab-hand-ripple" />
          <Hand />
        </div>
      ) : null}
      {prompt.hand === 'powerDrag' && rect ? (
        <div
          class="ab-hand ab-hand--drag"
          data-testid="tutorial-hand"
          aria-hidden="true"
          style={{
            left: `${Math.round(drag?.x ?? 0)}px`,
            top: `${Math.round(drag?.y ?? 0)}px`,
            ['--ab-dx' as string]: `${drag?.dx ?? 0}px`,
            ['--ab-dy' as string]: `${drag?.dy ?? 0}px`,
          }}
        >
          <Hand />
        </div>
      ) : null}
    </>
  );
}

/** The box of one HUD part in `root` coordinates (a padding of 4 px), or none. */
function rectOf(root: HTMLElement | null, sel: string): Rect[] {
  const el = root?.querySelector(sel);
  if (!root || !el) return [];
  const b = root.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return r.width > 0 ? [{ x: r.left - b.left - 4, y: r.top - b.top - 4, w: r.width + 8, h: r.height + 8 }] : [];
}

/** The boxes of every HUD part matching `sel` in `root` coordinates (a padding of 2 px). */
function rectsOf(root: HTMLElement | null, sel: string): Rect[] {
  if (!root) return [];
  const b = root.getBoundingClientRect();
  const out: Rect[] = [];
  for (const el of root.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect();
    if (r.width > 0) out.push({ x: r.left - b.left - 2, y: r.top - b.top - 2, w: r.width + 4, h: r.height + 4 });
  }
  return out;
}

/** The minimap (strip, base and front buttons) in `root` coordinates (empty without a minimap). */
function stripRects(root: HTMLElement | null): Rect[] {
  const strip = root?.querySelector('[data-testid="hud-minimap"]');
  if (!root || !strip) return [];
  const b = root.getBoundingClientRect();
  const r = strip.getBoundingClientRect();
  return [{ x: r.left - b.left - 4, y: r.top - b.top - 4, w: r.width + 8, h: r.height + 8 }];
}
