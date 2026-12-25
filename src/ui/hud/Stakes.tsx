/**
 * Show the stakes in the HUD (queue item 58 change 2; `docs/design-history/item58-strategic-depth.md` 3.3). The
 * battle view draws the bands on the lane; this layer writes what they mean, and only while the stakes switch is on
 * (`HudViewBridge.stakes` returns null otherwise, and nothing here renders):
 *
 * - **The Siege call:** 30 s before a timed war's Siege rope, a banner in the moment slot ("Siege in 30 s · The side
 *   fighting in its own half crumbles"); it waits while another moment is on screen, so two never overlap. The
 *   clock's Siege mark pulses three times (no loop).
 * - **The rope's verdict:** a small chip under the top bar until Siege starts: who would crumble if it began now.
 *   Words and an icon, never colour alone. In Siege the HUD's own Crumbling chip takes over.
 * - **The crack:** in the last 10 s, if your front is more than the dead band behind theirs, the edge of your HP
 *   bar cracks (a fact, not advice).
 * - **Their Last Stand's reach on the minimap:** a hatched mark from their gate to the band's edge, so the band reads
 *   even when the camera is elsewhere or troops hide it on the lane.
 * - **"Last Stand" at a blast:** a 1.5 s caption over the blast, so a wipe has a visible cause.
 *
 * Nothing here is a control (A16.1's HUD ceiling): no new button, and nothing stays outside its window.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { HudCtx } from './context';
import { STAKES_BLAST_MS, STAKES_CALL_MS, stakesHudView, type SiegeVerdict } from './stakes';
import './stakes.css';

interface Box {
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

function Horn() {
  return (
    <svg class="hud-stakes-horn" viewBox="0 0 24 20" aria-hidden="true">
      <path d="M2 15 C 7 14, 12 11, 17 4" class="hud-stakes-horn-body" />
      <ellipse cx="18.5" cy="3.6" rx="3.6" ry="2.6" class="hud-stakes-horn-mouth" />
    </svg>
  );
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
    if (soon) hud.dataset['stakesSiege'] = 'soon';
    else delete hud.dataset['stakesSiege'];
    return () => {
      delete hud.dataset['stakesSiege'];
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

  if (!snap) return null;
  const pct = Math.max(0, Math.min(100, c.m.me.baseHpBp / 100));
  return (
    <div ref={host} class="hud-stakes" data-testid="hud-stakes">
      {callOn ? (
        <div class="hud-moment hud-moment-phase hud-stakes-call ui-rm-own" data-testid="hud-stakes-call" role="status">
          <div class="hud-moment-title">{t('stakes.banner.siegeCall')}</div>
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
      {blast ? (
        <div ref={blastEl} key={blast.seq} class="hud-stakes-blast" data-testid="hud-stakes-blast">
          <Horn />
          <span>{t('stakes.lastStand')}</span>
        </div>
      ) : null}
    </div>
  );
}
