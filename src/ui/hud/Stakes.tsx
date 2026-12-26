/**
 * Show the stakes in the HUD (queue item 58 change 2; `docs/design-history/item58-strategic-depth.md` 3.3). The
 * battle view draws the bands on the lane; this layer writes what they mean, and only while the stakes switch is on
 * (`HudViewBridge.stakes` returns null otherwise, and nothing here renders):
 *
 * - **The Siege call:** 30 s before a timed war's Siege rope, a banner in the moment slot ("Siege in 30 s · The side in
 *   its own half crumbles"); it waits while another moment is on screen, so two never overlap. The
 *   clock's Siege mark pulses three times (no loop).
 * - **The rope's verdict:** a small chip under the top bar until Siege starts: who would crumble if it began now.
 *   Words and an icon, never colour alone. In Siege the HUD's own Crumbling chip takes over.
 * - **The crack:** in the last 10 s, if your front is more than the dead band behind theirs, the edge of your HP
 *   bar cracks (a fact, not advice).
 * - **Their Last Stand's reach on the minimap:** a hatched mark from their gate to the band's edge, so the band reads
 *   even when the camera is elsewhere or troops hide it on the lane.
 * - **First-seen captions** (once per player, 5 s on screen, tap to close; seen after 2 s on screen): their Last
 *   Stand armed, beside the band's marker post on the lane side (never over the band, clear of the edge badges,
 *   hidden while the post is out of view); the Siege window, under the verdict chip it explains, once the Siege call
 *   has ended and the chip is back. Each waits while a moment banner, a tutorial bubble or the power hint shows.
 * - **"Last Stand" at a blast:** a 1.5 s caption over the blast, so a wipe has a visible cause.
 *
 * Nothing here is a control (A16.1's HUD ceiling): no new button, and nothing stays outside its window.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { HudCtx } from './context';
import { HornIcon } from './icons';
import { callSeconds, captionsWanted, noteCaption, readCaptionCounts, STAKES_BLAST_MS, STAKES_CALL_MS, STAKES_CAPTION_COUNT_MS, STAKES_CAPTION_HIDDEN_MS, STAKES_CAPTION_MS, STAKES_CHIP_SETTLE_MS, stakesHudView, type CaptionCounts, type SiegeVerdict, type StakesCaptionId } from './stakes';
import './stakes.css';

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

function boxIn(el: Element | null | undefined, root: HTMLElement): Box | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const o = root.getBoundingClientRect();
  if (r.width <= 0) return null;
  return { left: r.left - o.left, top: r.top - o.top, width: r.width, height: r.height };
}

/** The rope icon of the verdict chip: a pegged rope, its knot leaning to the side that holds. */
function RopeGlyph(p: { verdict: SiegeVerdict }) {
  const lean = p.verdict === 'me' ? -5 : p.verdict === 'foe' ? 5 : 0;
  return (
    <svg class="hud-stakes-glyph" viewBox="0 0 28 18" aria-hidden="true">
      <path d="M2 9 C 8 5, 10 13, 14 9 S 20 5, 26 9" class="hud-stakes-rope" />
      <rect x="0.5" y="4" width="3" height="10" rx="1" class="hud-stakes-peg" />
      <rect x="24.5" y="4" width="3" height="10" rx="1" class="hud-stakes-peg" />
      <circle cx={14 + lean} cy="9" r="3" class="hud-stakes-knot" />
    </svg>
  );
}

/** The crack over the edge of your HP bar (drawn, not an image; ink with a light lip). */
function Crack() {
  return (
    <svg class="hud-stakes-crack-svg" viewBox="0 0 40 20" preserveAspectRatio="none" aria-hidden="true">
      <path d="M38 0 L31 6 L35 9 L26 13 L29 16 L22 20" class="hud-stakes-crack-lip" />
      <path d="M38 0 L31 6 L35 9 L26 13 L29 16 L22 20" class="hud-stakes-crack-ink" />
      <path d="M31 6 L24 5 M26 13 L19 11" class="hud-stakes-crack-ink is-thin" />
    </svg>
  );
}

/** The Last Stand caption's arrow points at the marker post's top, this high above the ground (lu; the art's post). */
const CAPTION_POST_LU = 104;
/**
 * The screen's edge columns the caption keeps clear of (px from each side) at the least: the off-screen badges stand
 * there (Minimap.tsx: 44 px at 20 px from the edge, plus their chevron and ring), review FIX 2.
 */
export const CAPTION_EDGE_CLEAR = 78;
/** Room kept between an edge badge's box and the caption (the badge's ring and chevron reach past its box). */
export const CAPTION_BADGE_GAP = 14;

export interface CaptionEdges {
  /** The caption's box stays within [lo, hi] (px from the HUD's left). */
  lo: number;
  hi: number;
}

/**
 * The caption's free band between the edge-badge columns. `left` and `right` are the badge columns' real boxes (the
 * probes that carry the badges' own CSS, safe-area inset included: review round 2 FIX 1); without them the fixed
 * clearance applies.
 */
export function captionEdges(width: number, left: Box | null, right: Box | null): CaptionEdges {
  const lo = Math.max(CAPTION_EDGE_CLEAR, left ? left.left + left.width + CAPTION_BADGE_GAP : 0);
  const hi = Math.min(width - CAPTION_EDGE_CLEAR, right ? right.left - CAPTION_BADGE_GAP : width);
  return { lo, hi };
}

/** The badge columns' boxes, from the probes in the stakes layer. */
function edgesOf(hud: HTMLElement): CaptionEdges {
  const width = hud.clientWidth || 0;
  return captionEdges(width, boxIn(hud.querySelector('.hud-stakes-edge.is-left'), hud), boxIn(hud.querySelector('.hud-stakes-edge.is-right'), hud));
}

/** The marker post stands where the caption can point at it: on screen, outside the edge-badge columns. */
function postInView(c: HudCtx, edgeP: number | null, e: CaptionEdges): boolean {
  const pt = edgeP !== null ? c.view?.laneScreen?.(edgeP) : null;
  return !!pt && pt.x >= e.lo + 16 && pt.x <= e.hi - 16;
}

/** Places the Last Stand caption beside the marker post; false (hide it) while the post is out of view. */
function placeLastStand(el: HTMLElement, c: HudCtx, edgeP: number | null): boolean {
  const hud = el.closest<HTMLElement>('.hud');
  if (!hud) return false;
  const e = edgesOf(hud);
  if (edgeP === null || !postInView(c, edgeP, e)) return false;
  const pt = c.view?.laneScreen?.(edgeP);
  if (!pt) return false;
  const toward = c.view?.laneScreen?.(edgeP - 50);
  const left = toward ? toward.x < pt.x : true;
  const w = el.offsetWidth || 0;
  const h = el.offsetHeight || 0;
  const lo = e.lo;
  const hi = Math.max(lo, e.hi - w);
  const x = Math.max(lo, Math.min(hi, left ? pt.x + 18 - w : pt.x - 18));
  el.style.left = `${Math.round(x)}px`;
  el.style.top = `${Math.round(Math.max(6, pt.y - CAPTION_POST_LU * pt.scale - h - 12))}px`;
  el.style.setProperty('--arrow', `${Math.round(Math.min(w - 14, Math.max(14, pt.x - x)))}px`);
  return true;
}

export function StakesLayer(p: { c: HudCtx }) {
  const { c } = p;
  const { t, view } = c;
  const snap = view?.stakes?.() ?? null;
  const v = stakesHudView(snap);
  const host = useRef<HTMLDivElement>(null);

  // The Siege call: once per match, when the window opens; it waits for a free moment slot.
  const called = useRef(false);
  const [call, setCall] = useState<number>(0);
  useEffect(() => {
    if (!v.call || called.current || c.readOnly) return;
    const hud = host.current?.closest('.hud');
    if (hud?.querySelector('.hud-moment:not(.hud-stakes-call)')) return;
    called.current = true;
    setCall((n) => n + 1);
    // the Siege bell, once and far off: what is coming in 30 s (a sting of its own is an audio request)
    c.audio?.play('siege_bell', { volumeDb: -12 });
  });
  const [callOn, setCallOn] = useState(false);
  useEffect(() => {
    if (!call) return;
    setCallOn(true);
    const id = setTimeout(() => setCallOn(false), STAKES_CALL_MS);
    return () => clearTimeout(id);
  }, [call]);

  // The clock's Siege mark pulses while the window is open (the CSS runs it three times).
  const soon = v.call;
  useLayoutEffect(() => {
    const hud = host.current?.closest<HTMLElement>('.hud');
    if (!hud) return;
    if (soon) hud.setAttribute('data-stakes-siege', 'soon');
    else hud.removeAttribute('data-stakes-siege');
    return () => {
      hud.removeAttribute('data-stakes-siege');
    };
  }, [soon]);

  // Where the chip and the crack stand: under the top bar's lowest piece, and on your HP bar.
  const [chipTop, setChipTop] = useState<number | null>(null);
  const [crackBox, setCrackBox] = useState<Box | null>(null);
  const [mmBox, setMmBox] = useState<Box | null>(null);
  const reach = snap?.foeReach ?? null;
  useLayoutEffect(() => {
    const el = host.current;
    const hud = el?.closest<HTMLElement>('.hud');
    if (!el || !hud) return;
    if (v.verdict) {
      const parts = [hud.querySelector('.hud-top'), hud.querySelector('[data-testid="hud-minimap"]')].map((x) => boxIn(x, hud)).filter((b): b is Box => b !== null);
      const bottom = parts.reduce((m, b) => Math.max(m, b.top + b.height), 0);
      if (bottom !== chipTop) setChipTop(bottom);
    }
    if (reach) {
      const cv = hud.querySelector<HTMLElement>('[data-testid="hud-minimap"] canvas');
      const box = boxIn(cv, hud);
      const wl = Number(cv?.dataset['worldLeft']);
      const wr = Number(cv?.dataset['worldRight']);
      if (box && Number.isFinite(wl) && Number.isFinite(wr) && wr > wl) {
        const at = (x: number): number => box.left + ((x - wl) / (wr - wl)) * box.width;
        const a = at(reach.from);
        const z = at(reach.to);
        const next = { left: Math.round(Math.min(a, z)), top: Math.round(box.top), width: Math.round(Math.abs(z - a)), height: Math.round(box.height) };
        if (!mmBox || next.left !== mmBox.left || next.top !== mmBox.top || next.width !== mmBox.width || next.height !== mmBox.height) setMmBox(next);
      } else if (mmBox) setMmBox(null);
    }
    if (v.crack) {
      const b = boxIn(hud.querySelector('[data-testid="hud-hp-me"]'), hud);
      if (b && (!crackBox || b.left !== crackBox.left || b.top !== crackBox.top || b.width !== crackBox.width)) setCrackBox(b);
    }
  });

  // "Last Stand" at a blast: follows the lane's ground point for 1.5 s.
  const [blast, setBlast] = useState<{ seq: number; p: number } | null>(null);
  const lastSeq = useRef(0);
  const blastEl = useRef<HTMLDivElement>(null);
  const b = snap?.blast ?? null;
  useEffect(() => {
    if (!b || b.seq === lastSeq.current) return;
    lastSeq.current = b.seq;
    setBlast({ seq: b.seq, p: b.p });
    const id = setTimeout(() => setBlast((cur) => (cur?.seq === b.seq ? null : cur)), STAKES_BLAST_MS);
    return () => clearTimeout(id);
  }, [b?.seq]);
  useEffect(() => {
    if (!blast || typeof requestAnimationFrame !== 'function') return;
    let raf = 0;
    const step = (): void => {
      raf = requestAnimationFrame(step);
      const pt = c.view?.laneScreen?.(blast.p);
      const el = blastEl.current;
      if (!pt || !el) return;
      el.style.left = `${pt.x}px`;
      el.style.top = `${pt.y - 150 * pt.scale}px`;
    };
    step();
    return () => cancelAnimationFrame(raf);
  }, [blast]);

  // First-seen captions: one at a time, only when nothing else teaches or announces (review FIX 1, 2).
  const counts = useRef<CaptionCounts | null>(null);
  if (counts.current === null) counts.current = readCaptionCounts();
  const [cap, setCap] = useState<{ id: StakesCaptionId; seq: number } | null>(null);
  const capSeq = useRef(0);
  const capEl = useRef<HTMLDivElement>(null);
  /** The caption on screen has been counted as seen (after STAKES_CAPTION_COUNT_MS on screen, or a tap). */
  const capCounted = useRef(false);
  const snapRef = useRef(snap);
  snapRef.current = snap;
  const wanted = captionsWanted(snap, counts.current);
  const edgeP = snap?.foeReach?.edgeP ?? null;
  // the Siege caption explains the chip, so it waits for the call banner to have shown and ended and the chip to
  // be back (its entry takes 320 ms)
  const [callDone, setCallDone] = useState(false);
  useEffect(() => {
    if (!call || callOn) return;
    const id = setTimeout(() => setCallDone(true), STAKES_CHIP_SETTLE_MS);
    return () => clearTimeout(id);
  }, [call, callOn]);
  const chipShown = v.verdict !== null && chipTop !== null && !callOn;
  useEffect(() => {
    if (cap || wanted.length === 0 || c.readOnly) return;
    const el = host.current;
    const hud = el?.closest<HTMLElement>('.hud');
    if (!el || !hud) return;
    const busy = hud.querySelector('.hud-moment') || hud.querySelector('[data-testid="hud-power-hint"]') || el.ownerDocument.querySelector('[data-testid="tutorial-bubble"]');
    if (busy) return;
    // the first caption whose place is ready: the Last Stand one needs its marker post clear of the edge-badge
    // columns, so it can point at it; the Siege one needs the call to have ended and the chip back
    const want = wanted.find((id) => (id === 'lastStand' ? postInView(c, edgeP, edgesOf(hud)) : callDone && chipShown));
    if (!want) return;
    capCounted.current = false;
    setCap({ id: want, seq: ++capSeq.current });
  });
  const countCap = (id: StakesCaptionId): void => {
    if (capCounted.current) return;
    capCounted.current = true;
    counts.current = noteCaption(id);
  };
  // the Last Stand caption goes once the horn is no longer armed (it fired, or the base healed above it)
  const capGone = cap?.id === 'lastStand' && snap?.foeLastStand !== 'armed';
  useEffect(() => {
    if (capGone) setCap(null);
  }, [capGone]);
  // Its time runs only while it is on screen: the Last Stand caption follows the marker post (above the troops'
  // heads, on the lane side of the post) and hides while the post is outside the view; it counts as seen after
  // STAKES_CAPTION_COUNT_MS on screen, and leaves after STAKES_CAPTION_MS on screen.
  useEffect(() => {
    if (!cap || typeof requestAnimationFrame !== 'function') return;
    let raf = 0;
    let last = Date.now();
    let shown = 0;
    let hidden = 0;
    const step = (): void => {
      raf = requestAnimationFrame(step);
      const now = Date.now();
      const dt = Math.min(100, Math.max(0, now - last));
      last = now;
      const el = capEl.current;
      if (!el) return;
      const visible = cap.id === 'lastStand' ? placeLastStand(el, c, snapRef.current?.foeReach?.edgeP ?? null) : true;
      el.style.visibility = visible ? '' : 'hidden';
      if (!visible) {
        // hidden a while (the camera went elsewhere): give the slot up, so another caption can show (round 3)
        hidden += dt;
        if (hidden >= STAKES_CAPTION_HIDDEN_MS) setCap((cur) => (cur?.seq === cap.seq ? null : cur));
        return;
      }
      hidden = 0;
      shown += dt;
      if (shown >= STAKES_CAPTION_COUNT_MS) countCap(cap.id);
      if (shown >= STAKES_CAPTION_MS) setCap((cur) => (cur?.seq === cap.seq ? null : cur));
    };
    step();
    return () => cancelAnimationFrame(raf);
  }, [cap?.seq]);

  if (!snap) return null;
  const pct = Math.max(0, Math.min(100, c.m.me.baseHpBp / 100));
  return (
    <div ref={host} class="hud-stakes" data-testid="hud-stakes">
      {/* invisible probes with the edge badges' own placement (safe-area inset included): the caption keeps clear */}
      <i class="hud-stakes-edge is-left" aria-hidden="true" />
      <i class="hud-stakes-edge is-right" aria-hidden="true" />
      {callOn ? (
        <div class="hud-moment hud-moment-phase hud-stakes-call ui-rm-own" data-testid="hud-stakes-call" role="status">
          <div class="hud-moment-title">{t('stakes.banner.siegeCall', { s: callSeconds(snap) })}</div>
          <div class="hud-moment-sub">{t('stakes.banner.siegeCallSub')}</div>
        </div>
      ) : null}
      {v.verdict && chipTop !== null && !callOn ? (
        <div class={`hud-stakes-chip is-${v.verdict}`} style={{ top: `${chipTop + 4}px` }} data-testid="hud-stakes-verdict" data-verdict={v.verdict} role="status" aria-label={t('stakes.siege.label', { state: t(`stakes.siege.${v.verdict}`) })}>
          <RopeGlyph verdict={v.verdict} />
          <span>{t(`stakes.siege.${v.verdict}`)}</span>
        </div>
      ) : null}
      {reach && mmBox && snap?.foeLastStand ? (
        <div
          class={`hud-stakes-mm is-${snap.foeLastStand}${reach.to < reach.from ? ' is-left' : ''}`}
          data-testid="hud-stakes-mm"
          aria-hidden="true"
          style={{ left: `${mmBox.left}px`, top: `${mmBox.top}px`, width: `${mmBox.width}px`, height: `${mmBox.height}px` }}
        />
      ) : null}
      {v.crack && crackBox ? (
        <div
          class="hud-stakes-crack"
          data-testid="hud-stakes-crack"
          style={{ left: `${crackBox.left + (crackBox.width * pct) / 100 - Math.min(crackBox.height * 2, 40)}px`, top: `${crackBox.top}px`, width: `${Math.min(crackBox.height * 2, 40)}px`, height: `${crackBox.height}px` }}
        >
          <Crack />
        </div>
      ) : null}
      {cap ? (
        <div
          ref={capEl}
          key={cap.seq}
          class={`hud-stakes-cap is-${cap.id}`}
          data-testid="hud-stakes-caption"
          data-caption={cap.id}
          role="status"
          style={cap.id === 'siege' && chipTop !== null ? { top: `${chipTop + 40}px` } : undefined}
          onClick={() => {
            countCap(cap.id);
            setCap(null);
          }}
        >
          {t(`stakes.caption.${cap.id}`)}
        </div>
      ) : null}
      {blast ? (
        <div ref={blastEl} key={blast.seq} class="hud-stakes-blast" data-testid="hud-stakes-blast">
          <HornIcon size={22} class="hud-stakes-horn" />
          <span>{t('stakes.lastStand')}</span>
        </div>
      ) : null}
    </div>
  );
}
