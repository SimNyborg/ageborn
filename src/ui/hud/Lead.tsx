/**
 * Lead a troop (queue item 28 prototype; docs/design-history/item28-unit-control.md 6.10, 6.11, 6.12): the tray's
 * lead controls. No new permanent button: while you lead, two groups swap in place (180 ms) and keep their widths,
 * so nothing else in the tray moves.
 *
 * - **The pad** (`LeadPad`) takes the place of the Council and Evolve buttons: ◀ and ▶, held to walk. They press on
 *   `pointerdown` and follow one pointer, so a thumb slides from one to the other without lifting.
 * - **Rejoin and Strike** (`LeadBar`) take the place of the stance buttons and the Fort button. Rejoin is slate and
 *   wears the lead's ring (amber under 3 s) with the seconds; Strike is the lead's primary action, a big round gold
 *   button with its reload ring and seconds, a coil on the press and a steady glow while armed.
 * - **The pip** (`LeadPip`): a small plume on the stance group's top edge while not leading: cream when a lead can
 *   start, a filling ring while the ring refills. A tap on one of your troops leads it (`battleView`), C leads the
 *   frontmost.
 */
import type { HudLead } from '@/contracts';
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { MOTION_DUR } from '@/core/motion';
import { haptic } from '../components/haptics';
import { animate, ease, reducedMotion } from '../components/motion';
import type { HudCtx } from './context';
import { leadMoveIntent, rejoinIntent, strikeIntent } from './model';
import { ReasonTip } from './Reason';
import './lead.css';

function cls(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** Under this on the ring, Rejoin's ring turns amber (6.11 "Ring low"). */
export const RING_LOW_MS = 3000;

/** The plume (6.11): a feather on a short stem, cream with a band in the team colour, a dark outline and a highlight. */
export function PlumeIcon(p: { size: number; band?: string; tilt?: number }) {
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 24 24" aria-hidden="true" style={p.tilt ? { transform: `rotate(${p.tilt}deg)` } : undefined}>
      <path d="M12 22.5 L12 15" stroke="#2a1c10" stroke-width="2.6" stroke-linecap="round" />
      <path d="M12 22.5 L12 15" stroke="#b98a4a" stroke-width="1.2" stroke-linecap="round" />
      <path d="M12 15.6 C6.2 13.8 5.4 6.4 12.6 1.6 C11.8 5.6 17.6 8.4 15.6 13 C14.9 14.6 13.6 15.6 12 15.6 Z" fill="#fff0cc" stroke="#2a1c10" stroke-width="1.5" stroke-linejoin="round" />
      <path d="M12 15.6 C9.6 14.8 8.4 13.4 8 11.8 C10 13 13.4 13.4 15.4 12.9 C14.8 14.5 13.5 15.6 12 15.6 Z" fill={p.band ?? '#4a90d9'} stroke="#2a1c10" stroke-width="1" stroke-linejoin="round" />
      <path d="M11.2 4.8 C8.6 7.4 8.6 10 9.6 11.6" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.85" />
    </svg>
  );
}

/** A bold chevron for the pad (points left for -1). */
function Chevron(p: { dir: -1 | 1; size: number }) {
  const d = p.dir === 1 ? 'M8.5 4.5 L16 12 L8.5 19.5' : 'M15.5 4.5 L8 12 L15.5 19.5';
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill="none" stroke="#1d1405" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round" />
      <path d={d} fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

/** The Strike gauntlet: a mailed fist thrown forward, with two speed lines behind it. */
function GauntletIcon(p: { size: number }) {
  return (
    <svg width={p.size} height={p.size} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M3 12.5 H8 M2 17.5 H7.5" stroke="#1d1405" stroke-width="2.6" stroke-linecap="round" opacity="0.7" />
      <path
        d="M10 10.5 C10 9 11 8 12.5 8 H21 C22 6.4 24.6 6.4 25.6 8 C27.6 8.4 28.8 10 28.6 12 L28.4 20.4 C28.3 22.6 26.6 24 24.4 24 H14.4 C13.6 24 13 23.6 12.6 23 L10.4 23 C9.6 23 9 22.4 9 21.6 V12 C9 11.2 9.4 10.7 10 10.5 Z"
        fill="#e7e2d6"
        stroke="#1d1405"
        stroke-width="1.8"
        stroke-linejoin="round"
      />
      <path d="M21 8 V13.4 M25.6 8.2 V13.4 M16.2 8 V13.4" stroke="#1d1405" stroke-width="1.5" stroke-linecap="round" />
      <path d="M13 13.6 H28.4" stroke="#1d1405" stroke-width="1.5" />
      <path d="M13 16.4 C15.4 15.6 18.6 16 20 18.2" fill="none" stroke="#1d1405" stroke-width="1.6" stroke-linecap="round" />
      <path d="M9 14.6 H12.6 V22.8" fill="none" stroke="#1d1405" stroke-width="1.4" />
      <path d="M12.4 9.6 H19.8" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" opacity="0.8" />
    </svg>
  );
}

/** Seconds as the ring label: whole seconds, rounded up. */
function sLeft(ms: number): number {
  return Math.max(0, Math.ceil(ms / 1000));
}

/**
 * The pad (6.10): ◀ and ▶ in the Council and Evolve row. One pointer drives it: the press picks a side, sliding onto
 * the other turns, a release (or a lost pointer) stops. The pressed button shows at once (U3); the sim's echo follows.
 */
export function LeadPad(p: { c: HudCtx }) {
  const { c } = p;
  const live = useRef(c);
  live.current = c;
  const [held, setHeld] = useState<-1 | 0 | 1>(0);
  const heldRef = useRef<-1 | 0 | 1>(0);
  const pointer = useRef<number | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const send = (dir: -1 | 0 | 1): void => {
    if (heldRef.current === dir) return;
    heldRef.current = dir;
    setHeld(dir);
    const now = live.current;
    now.act(leadMoveIntent(now.m, now.side, dir));
    if (dir !== 0) {
      now.audio?.play('ui_click');
      haptic('tick');
    }
  };
  const dirAt = (clientX: number): -1 | 1 => {
    const r = box.current?.getBoundingClientRect();
    return r && clientX >= r.left + r.width / 2 ? 1 : -1;
  };
  // a lead that ends (the ring, a death, Rejoin) unmounts the pad: nothing stays held
  useEffect(
    () => () => {
      heldRef.current = 0;
    },
    [],
  );
  // lit while held here, or while the troop walks that way (the arrow keys)
  const walking = c.m.me.lead?.led?.dir ?? 0;
  const btn = (dir: -1 | 1) => (
    <span class={cls('hud-lead-pad-btn', (held === dir || (held === 0 && walking === dir)) && 'is-held')} data-testid={dir === 1 ? 'hud-lead-forward' : 'hud-lead-back'} role="button" aria-label={c.t(dir === 1 ? 'hud.lead.forwardAria' : 'hud.lead.backAria')}>
      <span class="hud-lead-pad-face">
        <Chevron dir={dir} size={c.compact ? 26 : 32} />
      </span>
      {c.keys ? <span class="hud-key">{dir === 1 ? '→' : '←'}</span> : null}
    </span>
  );
  return (
    <div
      ref={box}
      class="hud-lead-pad"
      data-testid="hud-lead-pad"
      onPointerDown={(e) => {
        if (c.readOnly || pointer.current !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
        e.preventDefault();
        pointer.current = e.pointerId;
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          // synthetic events in tests cannot be captured
        }
        send(dirAt(e.clientX));
      }}
      onPointerMove={(e) => {
        if (pointer.current !== e.pointerId) return;
        send(dirAt(e.clientX));
      }}
      onPointerUp={(e) => {
        if (pointer.current !== e.pointerId) return;
        pointer.current = null;
        send(0);
      }}
      onPointerCancel={(e) => {
        if (pointer.current !== e.pointerId) return;
        pointer.current = null;
        send(0);
      }}
      onLostPointerCapture={(e) => {
        if (pointer.current !== e.pointerId) return;
        pointer.current = null;
        send(0);
      }}
    >
      {btn(-1)}
      {btn(1)}
    </div>
  );
}

/** A round ring that sweeps `frac` (0..1) of a turn, drawn as a conic gradient around its children. */
function Ring(p: { frac: number; tone: 'cream' | 'amber' | 'gold' | 'dim'; class?: string; children?: ComponentChildren }) {
  return (
    <span class={cls('hud-lead-ring', `tone-${p.tone}`, p.class)} style={{ '--f': Math.max(0, Math.min(1, p.frac)) }}>
      {p.children}
    </span>
  );
}

/** Rejoin and Strike (6.10): where the stance buttons and the Fort button were, in their total width. */
export function LeadBar(p: { c: HudCtx; lead: HudLead }) {
  const { c, lead } = p;
  const live = useRef(c);
  live.current = c;
  const strikeRef = useRef<HTMLButtonElement>(null);
  const armed = lead.led?.armed === true;
  const ready = !armed && lead.strikeInMs <= 0;
  const low = lead.ringMs < RING_LOW_MS;

  // the reload's end: a soft tock and the face brightens (6.11 "Reload"; no flash)
  const wasReady = useRef(ready);
  useEffect(() => {
    if (ready && !wasReady.current) {
      live.current.audio?.play('ui_toggle');
      const el = strikeRef.current;
      if (el && !reducedMotion(el)) {
        animate(el.querySelector('.hud-strike-face') ?? el, [{ transform: 'scale(0.94)' }, { transform: 'scale(1.05)', offset: 0.55 }, { transform: 'scale(1)' }], {
          duration: MOTION_DUR.small,
          easing: ease('back'),
          fill: 'none',
        });
      }
    }
    wasReady.current = ready;
  }, [ready]);

  const strike = (): void => {
    const now = live.current;
    const i = strikeIntent(now.m, now.side);
    now.act(i);
    if (i.k !== 'command') return;
    haptic('thump');
    now.audio?.play('ui_confirm');
    // anticipation: the face coils down and springs back (the troop's own coil is in the world)
    const el = strikeRef.current?.querySelector('.hud-strike-face');
    if (el && !reducedMotion(el)) {
      animate(el, [{ transform: 'scale(1)' }, { transform: 'scale(0.86) rotate(-6deg)', offset: 0.35 }, { transform: 'scale(1.08) rotate(2deg)', offset: 0.7 }, { transform: 'scale(1)' }], {
        duration: MOTION_DUR.medium,
        easing: ease('out'),
        fill: 'none',
      });
    }
  };
  const rejoin = (): void => {
    const now = live.current;
    now.act(rejoinIntent(now.m, now.side));
    now.audio?.play('ui_click');
    haptic('tick');
  };
  const press = (fn: () => void) => ({
    onPointerDown: (e: PointerEvent) => {
      if (c.readOnly || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      fn();
    },
    // keyboard (Enter or Space on the focused button)
    onClick: (e: MouseEvent) => {
      if (e.detail === 0) fn();
    },
  });
  const reloadFrac = lead.strikeReloadMs > 0 ? 1 - lead.strikeInMs / lead.strikeReloadMs : 1;
  return (
    <div class="hud-lead-bar" data-testid="hud-lead-bar">
      <button class={cls('hud-lead-rejoin', low && 'is-low')} data-testid="hud-lead-rejoin" aria-label={c.t('hud.lead.rejoinAria')} title={c.t('hud.lead.rejoin')} disabled={c.readOnly} {...press(rejoin)}>
        <Ring frac={lead.ringMaxMs > 0 ? lead.ringMs / lead.ringMaxMs : 0} tone={low ? 'amber' : 'cream'} class="hud-lead-rejoin-ring">
          <span class="hud-lead-rejoin-disc">
            <PlumeIcon size={c.compact ? 18 : 24} tilt={-35} band={c.colors?.me} />
          </span>
        </Ring>
        <span class="hud-lead-rejoin-label" data-tag>
          {c.t('hud.lead.ring', { s: sLeft(lead.ringMs) })}
        </span>
        {c.keys ? <span class="hud-key">C</span> : null}
      </button>
      <span class="hud-strike-slot">
        <button
          ref={strikeRef}
          class={cls('hud-strike', ready && 'is-ready', armed && 'is-armed', c.denied('lead') && 'is-denied')}
          data-testid="hud-lead-strike"
          data-state={armed ? 'armed' : ready ? 'ready' : 'reload'}
          aria-label={c.t('hud.lead.strikeAria')}
          disabled={c.readOnly}
          {...press(strike)}
        >
          <Ring frac={armed ? 1 : reloadFrac} tone={armed || ready ? 'gold' : 'dim'} class="hud-strike-ring">
            <span class="hud-strike-face">
              <GauntletIcon size={c.compact ? 30 : 40} />
              <span class="hud-strike-label" data-tag>
                {ready || armed ? c.t('hud.lead.strike') : c.t('hud.lead.ring', { s: sLeft(lead.strikeInMs) })}
              </span>
            </span>
          </Ring>
          {c.keys ? <span class="hud-key">A</span> : null}
        </button>
        <ReasonTip c={c} target="lead" />
      </span>
    </div>
  );
}

/**
 * The pip (6.10): on the stance group's top edge while not leading. Cream when a lead can start; while the ring
 * refills, its ring fills. Not a button: a tap on a troop leads it.
 */
export function LeadPip(p: { c: HudCtx; lead: HudLead }) {
  const { c, lead } = p;
  const can = lead.ringMs >= lead.startMinMs;
  const frac = lead.ringMaxMs > 0 ? lead.ringMs / lead.ringMaxMs : 0;
  return (
    <span class={cls('hud-lead-pip', can && 'is-ready')} data-testid="hud-lead-pip" title={c.t(c.keys ? 'hud.lead.pipKeys' : 'hud.lead.pip')} aria-label={c.t(c.keys ? 'hud.lead.pipKeys' : 'hud.lead.pip')} role="img">
      <Ring frac={frac} tone={can ? 'cream' : 'dim'} class="hud-lead-pip-ring">
        <span class="hud-lead-pip-disc">
          <PlumeIcon size={c.compact ? 13 : 15} band={c.colors?.me} />
        </span>
      </Ring>
      <ReasonTip c={c} target="lead" />
    </span>
  );
}
