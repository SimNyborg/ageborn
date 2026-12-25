/**
 * The stance control (DESIGN A18.4.2; owner request 2026-09-30): three direct buttons, left to
 * right Fall back, Hold and Charge, so a stance is one tap away. The current one is lit. S toggles
 * Charge and Hold, Shift+S is Fall back (`Hud.tsx`).
 *
 * A stance switches at once (owner decision 2026-10-07: no cooldown, so no wait sweep and no "Ready in"
 * denial). The chosen icon pops (MR-71). In Hold the flag on the lane can be dragged (`HoldFlag.tsx`).
 */
import type { StanceMode } from '@/contracts';
import { useEffect, useRef, useState } from 'preact/hooks';
import { MOTION_DUR } from '@/core/motion';
import { animate, ease, reducedMotion } from '../components/motion';
import { haptic } from '../components/haptics';
import type { HudCtx } from './context';
import { StanceGlyph } from './councilIcons';
import { useFitLabel } from './fit';
import { stanceSetIntent } from './model';
import { ReasonTip } from './Reason';

function cls(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

export function stanceName(c: Pick<HudCtx, 't'>, s: StanceMode): string {
  switch (s) {
    case 'charge':
      return c.t('hud.stance.charge');
    case 'hold':
      return c.t('hud.stance.hold');
    case 'fallback':
      return c.t('hud.stance.fallback');
  }
}

function stanceHint(c: Pick<HudCtx, 't'>, s: StanceMode): string {
  switch (s) {
    case 'charge':
      return c.t('hud.stanceHint.charge');
    case 'hold':
      return c.t('hud.stanceHint.hold');
    case 'fallback':
      return c.t('hud.stanceHint.fallback');
  }
}

/** Owner request 2026-09-30: three direct buttons, left to right Fall back, Hold, Charge. */
const ORDER: readonly StanceMode[] = ['fallback', 'hold', 'charge'];

export function StanceControl(p: { c: HudCtx }) {
  const { c } = p;
  const { m } = c;
  const icon = useRef<HTMLSpanElement>(null);
  const live = useRef(c);
  live.current = c;

  // MR-71: the chosen stance pops in its button (sim-confirmed).
  const last = useRef(m.me.stance);
  useEffect(() => {
    if (last.current === m.me.stance) return;
    last.current = m.me.stance;
    const el = icon.current;
    if (el && !reducedMotion(el)) {
      animate(el, [{ transform: 'scale(0.7)', opacity: 0.5 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)' }], {
        duration: MOTION_DUR.micro,
        easing: ease('back'),
        fill: 'none',
      });
    }
  }, [m.me.stance]);

  const choose = (s: StanceMode): void => {
    const now = live.current;
    if (s === now.m.me.stance) return;
    const i = stanceSetIntent(now.m, now.side, s);
    now.act(i);
    if (i.k === 'command') {
      now.audio?.play('ui_click');
      haptic('tick');
    }
  };

  // Progressive HUD (ui-plan 4.7): until the stance is taught its space stays an empty gap.
  if (!m.me.stanceVisible) return <span class="hud-stance-slot" aria-hidden="true" />;
  const cur = m.me.stance;
  const full = m.me.pop >= m.me.popCap;
  return (
    <div class="hud-stance-wrap">
      {/* The army counter is a badge on the stance (DESIGN A9.2 item 3, A16.1): it arrives with the control that
          commands the army, and the gold counter keeps its row clear of a notched iPhone's housing. */}
      <span class={cls('hud-army-count', full && 'is-full', c.denied('army') && 'is-denied')} data-testid="hud-army" aria-label={c.t('hud.armyLabel')}>
        {c.t('hud.army', { pop: m.me.pop, cap: m.me.popCap })}
      </span>
      <StanceGroup c={c} cur={cur} icon={icon} choose={choose} />
    </div>
  );
}

function StanceGroup(p: { c: HudCtx; cur: StanceMode; icon: { current: HTMLSpanElement | null }; choose: (s: StanceMode) => void }) {
  const { c, cur, icon, choose } = p;
  return (
    <div
      class={cls('hud-stance-slot', 'hud-stance-seg', c.denied('stance') && 'is-denied')}
      role="radiogroup"
      aria-label={c.t('hud.stanceButton', { stance: stanceName(c, cur) })}
      data-testid="hud-stance"
      data-stance={cur}
    >
      {ORDER.map((s) => (
        <button
          key={s}
          class={cls('hud-stance-btn', `seg-${s}`, s === cur && 'is-on')}
          role="radio"
          aria-checked={s === cur}
          title={`${stanceName(c, s)}: ${stanceHint(c, s)}`}
          aria-label={stanceName(c, s)}
          disabled={c.readOnly}
          data-testid={`hud-stance-${s}`}
          onPointerDown={(e) => {
            if (c.readOnly || (e.pointerType === 'mouse' && e.button !== 0)) return;
            e.preventDefault();
            choose(s);
          }}
          onClick={(e) => {
            // Keyboard (Enter or Space on the focused button).
            if (e.detail === 0) choose(s);
          }}
        >
          <span ref={s === cur ? icon : undefined} class="hud-stance-icon">
            <StanceGlyph mode={s} size={c.compact ? 20 : 24} />
          </span>
          <StanceLabel text={c.t(`hud.stanceShort.${s}`)} compact={c.compact} />
        </button>
      ))}
      <ReasonTip c={c} target="stance" />
    </div>
  );
}

/**
 * A stance label fitted to its button's width when the tray is tight (44 px buttons, A18.9): it shrinks evenly to the
 * 11 px floor and, below it, gives way to the stance's glyph alone (item 55, T-U8: never squeezed sideways).
 */
function StanceLabel(p: { text: string; compact: boolean }) {
  const el = useRef<HTMLSpanElement>(null);
  const [off, setOff] = useState(false);
  useFitLabel(el, () => (el.current?.closest('button')?.clientWidth ?? 0) - 4, [p.text, p.compact], (fits) => setOff(!fits));
  return (
    <span class={cls('hud-stance-label', off && 'is-off')} data-tag>
      <span ref={el} class="hud-fit">
        {p.text}
      </span>
    </span>
  );
}
