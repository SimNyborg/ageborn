/**
 * The HUD bottom tray (DESIGN A9.2; docs/ui-plan.md 4.7, 6.5). Actions along the bottom, under the
 * thumbs, left to right:
 *
 * 1. **Left cluster** (100 px on phones): the gold counter with its income under it, a readout (item 61:
 *    the War Council button is the one way into research, A18.5). On a notched iPhone the gold starts clear of the
 *    housing. Under it, side by side, the round War Council button (`Council.tsx`, A18.5.7) and the round
 *    **Evolve** button with its XP ring (moved from the top bar to the left thumb, UA-05). Evolve
 *    glows when ready and breathes only when it is the one pulse (U11); after your evolve it stays dark
 *    for 2 s even with full XP (UA-07).
 * 2. **Seven unit cards** (A18.9, owner request 2026-10-07; at most 62 × 84 on 844 px phones, 56 × 76
 *    below 820 px wide, 72 × 96 from 900 px, 88 × 116 on desktops; each takes a seventh of the room the
 *    other controls leave: 56 × 76 at 844 px, 51 × 69 with the Fort button and both powers). Cost
 *    top-left, class icon top-right, the name in up to two lines at the bottom (never an ellipsis), a radial training fill, the queue badge, the key badge once keys are
 *    used. Affordable cards glow and rest (they never keep moving). Empty loadout slots show a quiet
 *    socket so the tray never jumps between ages.
 *    - **Train on release** (U10): a card trains when a press ends within 450 ms and moved less than
 *      8 px; the pressed look shows on `pointerdown` (U3). The long-press ring (MR-07) starts after
 *      150 ms; at 450 ms the card's tip opens instead and nothing trains. The tip shows class, counters
 *      and, while the card has a queue, "Cancel one" (the touch alternative to A2.12's right-click).
 *      Hover (desktop) opens the same tip after 350 ms. Keys train on keydown (`Hud.tsx`).
 *    - A train pops the card (MR-65) with a short flash and floats "-50" from the gold; a denied press
 *      flashes red, shakes and says why above the card (MR-03, MR-67).
 * 3. **Stance** (`Stance.tsx`): three direct buttons (owner request 2026-09-30), with the army counter
 *    ("Army 44/60") as a badge over them (A9.2 item 3, A16.1).
 * 4. **The Fort button** (`FortButton.tsx`, A16.14.7): in the placement dock with the powers, because
 *    all three are dragged onto the lane; the stance stands between it and the unit cards, so the
 *    train-on-release row keeps one meaning. Only when the loadout has a Fort card.
 * 5. **The power dock** (`PowerButton.tsx`, A2.9.10): Home and Field, 64 px each on phones (96 on
 *    desktops), 6 px apart; drag onto the field (A18.9.2). Last Stand floats above the Home button only
 *    while armed (A2.11).
 *
 * Width check (A18.9 seven cards, measured with Playwright 2026-10-07): the cards area is a size container
 * and each card is min(the breakpoint's card, a seventh of the area minus the gaps). At 844 the row is 828:
 * cluster 100, stance 3 × 46 + 14 = 152, dock 2 × 64 + 6 = 134, 6 px gaps leave 424, so the cards are
 * 56 × 76; with the Fort button (`has-fort`, A16.14.7) the dock is
 * 2 × 56 + 6 and the Fort 56, leaving 378: cards 51 × 69 with 4 px gaps. Below 820 px (800: row 784,
 * cluster 92, stance 3 × 44 + 14, Fort 52, dock 2 × 52 + 6) 48 × 65. Desktop 1280: 88 × 116, with the
 * Fort button 81 × 106. `tests/e2e/hud.spec.ts` checks the budget with all of it.
 */
import type { AgeId, HudCard, UnitDef } from '@/contracts';
import { Fragment } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { MOTION_DUR, MOTION_TRANSFORM } from '@/core/motion';
import type { HudCtx } from './context';
import { isLegendaryUnit, unitClass } from '@/core/cardClass';
import { ClassIcon, CLASS_NAME_KEY } from '../components/ClassIcon';
import { unitKeywords } from '../components/keyword';
import { detailCounterClasses } from '../screens/model/cards';
import { KeywordInline } from '../components/KeywordChip';
import { animate, ease, reducedMotion, scaleOf } from '../components/motion';
import { haptic } from '../components/haptics';
import { usePortraitPx } from '../components/portraitPx';
import { CouncilButton } from './Council';
import type { CouncilView } from './council';
import { AgeGlyph, CoinIcon, HornIcon, RoleGlyph } from './icons';
import {
  LONG_PRESS_MS,
  TAP_SLOP_PX,
  affordFraction,
  ageIds,
  cancelIntent,
  cardTarget,
  evolveIntent,
  fortSlotView,
  heldByEvents,
  lastStandIntent,
  lastStandVisible,
  powerSlotView,
  secondsUntilAffordable,
  trainIntent,
  type HudPulse,
} from './model';
import { FortButton } from './FortButton';
import { LeadBar, LeadPad, LeadPip } from './Lead';
import { PowerDock } from './PowerButton';
import { rimLabelAvail, useFitLabel } from './fit';
import { frameV2DesktopEnabled, frameV2Enabled } from './frameSwitch';
import { fitTrayName, trayNames, trayNamesHidden, type MeasureText, type NameFit } from './nameFit';
import { ReasonTip } from './Reason';
import { StanceControl } from './Stance';
import { CardPips } from './TurretPath';
import { usePortrait } from './usePortrait';

/** The smallest phones (568 x 320), the width hud.css's last phone step uses too. */
const TINY_HUD_PX = 640;

/**
 * The troops that would lose their name at this card width (`trayNamesHidden`): any at all, and no card shows a name,
 * so the tray never mixes named and nameless cards (item 55, job 6). Every troop's tray name fits a 39 px box
 * (`test/trayNames.test.ts`), so the list is empty on every tray from 800 x 360 and every notched iPhone up. Cached
 * per font, width, size and the measured width of a probe ({@link FACE_PROBE}): the face a canvas measures with shows
 * in that width, so a list measured with a fallback face is never reused once the text face measures (R2's CI runs:
 * the names stayed off for good, whatever the font loading API said).
 */
const namesOffCache = new Map<string, string[]>();
function trayNameMisses(content: HudCtx['config']['content'], t: HudCtx['t'], measure: MeasureText, font: string, avail: number, base: number, probe: number): string[] {
  const key = `${probe}|${font}|${avail}|${base}|${Object.keys(content.units).length}`;
  const hit = namesOffCache.get(key);
  if (hit !== undefined) return hit;
  const misses = trayNamesHidden(Object.values(content.units), t, measure, avail, base);
  namesOffCache.set(key, misses);
  return misses;
}

/** Two names from the misses' long end, whose width differs between the text face and any stand-in. */
const FACE_PROBE = 'Wooden Blunderbuss';

/**
 * A fresh 2D context for one fit (null where there is no canvas, as in the unit tests): a context kept from before a
 * face arrived could go on measuring with the stand-in it resolved then.
 */
function measureCtx(): CanvasRenderingContext2D | null {
  try {
    return typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
  } catch {
    return null;
  }
}

function cls(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** A number that floats up from an element ("-50" from the gold). */
export interface Float {
  id: number;
  text: string;
  kind: 'spend' | 'need';
  /** Card slot for card floats; -1 = the gold counter. */
  slot: number;
}

const FLOAT_MS = 900;
/** The tip a long-press pinned stays this long unless the player taps elsewhere first. */
const TIP_PIN_MS = 4000;

/** MR-03: a red flash and a ±4 px shake for two frames (the flash is CSS, `is-denied`). */
function shake(el: Element | null): void {
  if (!el || reducedMotion(el)) return;
  animate(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], {
    duration: MOTION_DUR.small,
    easing: ease('out'),
    fill: 'none',
  });
}

/** MR-65: on release the card pops to 1.06 and settles (120 ms, back). */
function popCard(el: Element | null, peak: number = MOTION_TRANSFORM.lift): void {
  if (!el || reducedMotion(el)) return;
  animate(el, [{ transform: `scale(${scaleOf(MOTION_TRANSFORM.pressScale)})` }, { transform: `scale(${scaleOf(peak)})`, offset: 0.45 }, { transform: 'scale(1)' }], {
    duration: MOTION_DUR.small,
    easing: ease('out'),
    fill: 'none',
  });
}

/**
 * The gold counter: the gold on one line, the income under it; a readout, never a button (item 61). The army counter is a
 * badge on the stance (`Stance.tsx`; DESIGN A9.2 item 3, A16.1), so the gold row has room for four digits on every
 * phone and, on a notched iPhone, starts clear of the sensor housing (hud.css, `--hud-notch`).
 */
function GoldCounter(p: { c: HudCtx; goldRef: (el: HTMLElement | null) => void; bump: boolean; floats: Float[] }) {
  const { c } = p;
  const { m, t } = c;
  // A readout in every match (item 61): the War Council button is the one way into research (A18.5).
  return (
    <div ref={p.goldRef} class={cls('hud-gold', p.bump && 'is-bump', c.denied('gold') && 'is-denied')} data-testid="hud-gold" role="group" aria-label={t('hud.goldText', { n: m.me.gold })}>
      <span class="hud-gold-main">
        <CoinIcon size={c.compact ? 16 : 22} />
        <span class="hud-gold-value" data-testid="hud-gold-value">
          {m.me.gold}
        </span>
      </span>
      <span class={cls('hud-gold-rate', (m.me.mintGoldPerSec ?? 0) > 0 && 'is-mint')}>{t('hud.goldRate', { n: m.me.goldPerSec })}</span>
      {p.floats
        .filter((f) => f.slot === -1)
        .map((f) => (
          <span key={f.id} class={`hud-float hud-float-${f.kind}`} data-testid="hud-gold-float">
            {f.text}
          </span>
        ))}
    </div>
  );
}

/**
 * What a card is (hover on desktop, a long-press on touch): class and counters as class icons. The rows are the card
 * detail's (R2F UI S2-4): a class its signature's Strong or Weak line contradicts is left out, so the tip in battle and
 * the card detail never give opposite advice (live cards have no signature and keep their rows).
 */
function CardInfo(p: { c: HudCtx; def: UnitDef; queued: number; pinned: boolean; onCancel: () => void }) {
  const { c, def } = p;
  const klass = unitClass(def);
  const { strong, weak } = detailCounterClasses(c.config.content, def, c.t);
  const row = (key: 'hud.info.strongVs' | 'hud.info.weakVs', list: typeof strong, tone: string) =>
    list.length > 0 ? (
      <div class={cls('hud-card-info-vs', tone)} data-testid={tone === 'is-good' ? 'hud-info-strong' : 'hud-info-weak'}>
        <span class="hud-card-info-vs-label">{c.t(key)}</span>
        {list.map((k) => (
          <span key={k} class="hud-card-info-vs-item">
            <ClassIcon id={k} size={18} />
            {c.t(CLASS_NAME_KEY[k])}
          </span>
        ))}
      </div>
    ) : null;
  return (
    <div class="hud-card-info" role="tooltip" data-testid="hud-card-info">
      <div class="hud-card-info-name">
        <ClassIcon id={klass} size={22} />
        {c.t(def.nameKey)}
      </div>
      <div class="hud-card-info-role" data-testid="hud-info-class">
        {c.t(CLASS_NAME_KEY[klass])}
        {isLegendaryUnit(def) ? <span class="hud-card-info-legendary">{c.t(CLASS_NAME_KEY.legendary)}</span> : null}
        <KeywordInline keywords={unitKeywords(c.config.content, def)} testid="hud-info-kw" />
      </div>
      <div class="hud-card-info-desc">{c.t(def.descKey)}</div>
      <div class="hud-card-info-stats">
        <span>{c.t('hud.info.hp', { n: def.hp })}</span>
        <span>{c.t('hud.info.cost', { n: def.cost })}</span>
      </div>
      {row('hud.info.strongVs', strong, 'is-good')}
      {row('hud.info.weakVs', weak, 'is-bad')}
      {p.pinned && p.queued > 0 && !c.readOnly ? (
        <button class="hud-card-info-cancel" data-testid="hud-card-cancel" onClick={p.onCancel}>
          {c.t('hud.tip.cancelOne', { n: p.queued })}
        </button>
      ) : null}
    </div>
  );
}

interface Press {
  id: number;
  x: number;
  y: number;
  /** The press event's own timestamp: tap or hold is read from the events (`heldByEvents`), never from the timer alone. */
  t0: number;
  timer: ReturnType<typeof setTimeout> | null;
  /** The long-press timer ran (the tip opened). */
  held: boolean;
}

function Card(p: { c: HudCtx; card: HudCard; floats: Float[]; onFloat: (f: Omit<Float, 'id'>) => void }) {
  const { c, card } = p;
  const { m, t } = c;
  const def = card.card ? c.config.content.units[card.card] : undefined;
  // queue item 46: the equipped skin's still where it has one (the provider gives the card's own portrait otherwise)
  const skin = card.card ? (c.config.sides[c.side]?.skins?.[card.card] ?? null) : null;
  // the portrait at the size its box shows on this screen (FACES: a fixed 72 px was upscaled about 2x on a 2x phone)
  const [px, artEl] = usePortraitPx(c.compact ? 72 : 88);
  const url = usePortrait(c.portrait, card.card, card.foil, px, true, skin);
  const press = useRef<Press | null>(null);
  const [pressed, setPressed] = useState(false);
  // The tip: pinned by a long-press (touch) until a tap elsewhere; hover shows it through CSS.
  const [pinned, setPinned] = useState(false);
  // A card you are tapping to train is not a card you want explained: after a train the hover tip
  // stays away until the pointer leaves the card, so it never sits over the battlefield mid-fight.
  const [quiet, setQuiet] = useState(false);
  const [flash, setFlash] = useState(0);
  const self = useRef<HTMLButtonElement>(null);
  const slotEl = useRef<HTMLDivElement>(null);
  const nameEl = useRef<HTMLSpanElement>(null);
  const nameText = def ? t(def.nameKey) : '';
  // Names wrap between words and never take an ellipsis (U6) or a sideways squeeze (item 55, T-U8): they shrink
  // evenly to the 11 px floor and a word wider than the card breaks once with a hyphen there. Where any name a tray can
  // hold would still need a third line, no card shows its name (portrait and cost; the label and tip name it), so the
  // tray never mixes named and nameless cards. `nameFit.ts` holds the rule.
  const [fit, setFit] = useState<NameFit | null>(null);
  // The card's width follows the room the tray leaves (A18.9 seven cards: the Fort button or a second
  // power narrows them), so the fit reruns whenever the card itself changes width, and once the text face
  // has loaded (the first measure may use the fallback face).
  const [fitSeq, setFitSeq] = useState(0);
  // the text face this card asked for (once per face: `document.fonts.load`), and whether the card is still there
  const askedFace = useRef<string | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    // a late fit once the page's fonts have settled, and one more a second on, in case a face arrived unannounced
    const again = (): void => {
      if (mounted.current) setFitSeq((n) => n + 1);
    };
    void (typeof document !== 'undefined' ? document.fonts?.ready : undefined)?.then(again, () => undefined);
    const late = setTimeout(again, 1000);
    return () => {
      mounted.current = false;
      clearTimeout(late);
    };
  }, []);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const on = (): void => setFitSeq((n) => n + 1);
    window.addEventListener('resize', on);
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    fonts?.addEventListener?.('loadingdone', on);
    const box = self.current;
    let last = box?.clientWidth ?? -1;
    const ro =
      box && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (box.clientWidth === last) return;
            last = box.clientWidth;
            on();
          })
        : null;
    if (box) ro?.observe(box);
    return () => {
      window.removeEventListener('resize', on);
      fonts?.removeEventListener?.('loadingdone', on);
      ro?.disconnect();
    };
  }, []);
  useLayoutEffect(() => {
    const el = nameEl.current;
    const box = self.current;
    if (!el || !box) return;
    // (no canvas or styles in the unit tests' DOM: the name then keeps its plain words)
    const ctx = measureCtx();
    const view = el.ownerDocument?.defaultView;
    if (!ctx || typeof view?.getComputedStyle !== 'function') return;
    const cs = view.getComputedStyle(el);
    const base = parseFloat(cs.getPropertyValue('--hud-name-px')) || parseFloat(cs.fontSize) || 12;
    const measure = (text: string, px: number): number => {
      ctx.font = `${cs.fontWeight} ${px}px ${cs.fontFamily}`;
      return ctx.measureText(text).width;
    };
    // the name's own box: the card's inner width less its 2 px side padding (`.hud-card-name`)
    const avail = box.clientWidth - 4;
    const face = `${cs.fontWeight} ${base}px ${cs.fontFamily}`;
    // the face this canvas measures with, as a width: it changes when the text face arrives, whatever the font
    // loading API says (R2's CI runs: a check() that said "in" while the canvas still measured a stand-in)
    const probe = Math.round(measure(FACE_PROBE, base) * 10) / 10;
    const misses = trayNameMisses(c.config.content, t, measure, `${cs.fontWeight} ${cs.fontFamily}`, avail, base, probe);
    // Ask for the text face once (a canvas measure never does) and fit again when the request settles; 'loadingdone',
    // the fonts' ready, a late timer, a resize and the card's own size changes fit again too.
    const fonts = el.ownerDocument?.fonts;
    if (askedFace.current !== face && typeof fonts?.load === 'function') {
      askedFace.current = face;
      fonts.load(face).then(
        () => {
          if (mounted.current) setFitSeq((n) => n + 1);
        },
        () => undefined,
      );
    }
    const off = misses.length > 0;
    // which names switched the tray's names off, and at what box (read by hud.spec when names are hidden)
    el.dataset['nameMisses'] = off ? `${avail}px: ${misses.slice(0, 8).join(', ')}${misses.length > 8 ? ` and ${misses.length - 8} more` : ''}` : '';
    const next: NameFit = off || !def ? { px: base, lines: [], hidden: true } : fitTrayName(trayNames(t, def), measure, avail, base);
    setFit((f) => (f && f.px === next.px && f.hidden === next.hidden && f.lines.join('|') === next.lines.join('|') ? f : next));
  }, [nameText, c.compact, fitSeq]);
  // The long press fires 450 ms later; it must read the model of that moment, not of the press.
  const latest = useRef(c);
  latest.current = c;
  useEffect(
    () => () => {
      if (press.current?.timer) clearTimeout(press.current.timer);
    },
    [],
  );
  // MR-66: a unit walked out, the radial fill closed: a small 1.05 pop.
  const trainedSeq = useRef(card.queued);
  useEffect(() => {
    if (card.queued < trainedSeq.current) popCard(self.current, 1050);
    trainedSeq.current = card.queued;
  }, [card.queued]);
  // A pinned tip closes on a tap anywhere else, or after a while.
  useEffect(() => {
    if (!pinned) return undefined;
    const close = (e: PointerEvent): void => {
      if (slotEl.current && e.target instanceof Node && slotEl.current.contains(e.target)) return;
      setPinned(false);
    };
    const id = setTimeout(() => setPinned(false), TIP_PIN_MS);
    document.addEventListener('pointerdown', close, true);
    return () => {
      clearTimeout(id);
      document.removeEventListener('pointerdown', close, true);
    };
  }, [pinned]);

  if (card.state === 'empty' || !card.card || !def) return <EmptySlot c={c} slot={card.slot} />;

  const endPress = (): void => {
    if (press.current?.timer) clearTimeout(press.current.timer);
    press.current = null;
    setPressed(false);
  };
  const train = (el: HTMLElement): void => {
    const now = latest.current;
    const i = trainIntent(now.m, card.slot, now.side, now.m.me.queueMax ?? now.config.content.economy.queueMax);
    now.act(i);
    if (i.k === 'command') {
      if (!quiet) setQuiet(true);
      popCard(el);
      setFlash((f) => f + 1);
      now.audio?.play('ui_click');
      haptic('tick');
      p.onFloat({ text: `-${card.cost}`, kind: 'spend', slot: -1 });
    } else if (i.k === 'deny') {
      shake(el);
    }
  };
  const name = t(def.nameKey);
  // A state tag keeps clear of a shown name: the name's text rises this far from the card's foot (POLISH job 10: on
  // the short cards of 812 x 375 and 800 x 360 the tag at 36 % covered a two-line name's first line).
  const tagAt = fit && !fit.hidden ? { '--name-top': `${3 + fit.lines.length * fit.px}px` } : undefined;
  const fill = card.trainFillBp / 10000;
  const poor = card.state === 'unaffordable' && m.me.gold < card.cost;
  const waitS = poor ? secondsUntilAffordable(card.cost, m.me.gold, m.me.goldPerSec) : null;
  const afford = poor ? affordFraction(card.cost, m.me.gold) : 1;
  const klass = unitClass(def);
  return (
    <div ref={slotEl} class={cls('hud-card-slot', quiet && 'is-quiet', pinned && 'is-pinned', card.queued > 0 && 'has-queue')} onPointerLeave={() => setQuiet(false)}>
      <button
        ref={self}
        class={cls(
          'hud-card',
          `state-${card.state}`,
          card.foil !== 'none' && `foil-${card.foil}`,
          card.trainFillBp > 0 && 'is-training',
          pressed && 'is-pressed',
          c.denied(cardTarget(card.slot)) && 'is-denied',
          card.beatsHeavy && 'is-counter',
        )}
        data-testid={`hud-card-${card.slot}`}
        data-tile=""
        data-state={card.state}
        data-counter={card.beatsHeavy ? 'heavy' : undefined}
        aria-label={card.beatsHeavy ? `${t('hud.cardLabel', { name, cost: card.cost })}. ${t('hud.beatsHeavyLabel', { name })}` : t('hud.cardLabel', { name, cost: card.cost })}
        disabled={c.readOnly}
        style={{ '--fill': fill, '--afford': afford }}
        onPointerDown={(e) => {
          if (c.readOnly || (e.pointerType === 'mouse' && e.button !== 0)) return;
          if (press.current?.timer) clearTimeout(press.current.timer);
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          const pr: Press = { id: e.pointerId, x: e.clientX, y: e.clientY, t0: e.timeStamp, timer: null, held: false };
          pr.timer = setTimeout(() => {
            pr.timer = null;
            pr.held = true;
            setPressed(false);
            setPinned(true);
            latest.current.audio?.play('ui_toggle');
            haptic('tick');
          }, LONG_PRESS_MS);
          press.current = pr;
          setPressed(true);
        }}
        onPointerMove={(e) => {
          const pr = press.current;
          if (!pr || pr.id !== e.pointerId || pr.held) return;
          if (Math.hypot(e.clientX - pr.x, e.clientY - pr.y) > TAP_SLOP_PX) endPress();
        }}
        onPointerUp={(e) => {
          const pr = press.current;
          if (!pr || pr.id !== e.pointerId) return;
          // Tap or hold by the events' own times (REVIEW job 10): a quick release that a late frame held back until
          // after the timer still trains, and takes the tip back; a long press whose timer has not run yet opens it.
          const timerHeld = pr.held;
          const held = heldByEvents(pr.t0, e.timeStamp, timerHeld);
          endPress();
          if (held) {
            if (!timerHeld) {
              setPinned(true);
              latest.current.audio?.play('ui_toggle');
              haptic('tick');
            }
            return;
          }
          if (timerHeld) setPinned(false);
          train(e.currentTarget as HTMLElement);
        }}
        onPointerCancel={endPress}
        onClick={(e) => {
          // Pointer presses train on release above; a keyboard click (Tab focus, Enter) trains here.
          if (e.detail === 0) train(e.currentTarget as HTMLElement);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          endPress();
          c.act(cancelIntent(m, c.side, card.slot));
        }}
      >
        <span class="hud-card-art" ref={artEl}>
          {url ? <img src={url} alt="" draggable={false} /> : <RoleGlyph group={def.group} size={30} />}
        </span>
        <CardPips c={c} card={card} cls={t(CLASS_NAME_KEY[klass])} />
        {poor ? <i class="hud-card-afford" /> : null}
        <i class="hud-card-train" aria-hidden="true" />
        <span
          ref={nameEl}
          class={cls('hud-card-name', fit && 'is-fit', fit?.hidden && 'is-hidden')}
          style={fit && !fit.hidden ? { '--name-px': `${fit.px}px` } : undefined}
          data-clip-check
          data-tag
        >
          {fit && !fit.hidden
            ? fit.lines.map((l, i) => (
                <Fragment key={i}>
                  {i > 0 && !fit.lines[i - 1]!.endsWith('-') ? ' ' : null}
                  <span>{l}</span>
                </Fragment>
              ))
            : name.split(' ').map((w, i) => (
                <Fragment key={i}>
                  {i > 0 ? ' ' : null}
                  <span>{w}</span>
                </Fragment>
              ))}
        </span>
        <span class="hud-card-cost">
          <CoinIcon size={c.compact ? 10 : 13} />
          {card.cost}
        </span>
        <span class="hud-card-class" data-testid={`hud-card-${card.slot}-class`} data-class={klass}>
          <ClassIcon id={klass} size={c.compact ? 16 : 22} title={t(CLASS_NAME_KEY[klass])} />
        </span>
        {waitS !== null && waitS > 0 ? (
          <span class="hud-card-wait" data-testid={`hud-card-${card.slot}-wait`}>
            {t('hud.wait', { s: waitS })}
          </span>
        ) : null}
        {card.state === 'armyFull' ? (
          <span class="hud-card-tag" style={tagAt}>
            {t('hud.armyFull')}
          </span>
        ) : null}
        {card.state === 'legendaryInField' ? (
          // The short form fits the card; a press says it in full ("Legendary in field", MR-67).
          <span class="hud-card-tag is-legendary" style={tagAt} title={t('hud.legendaryInField')}>
            {t('hud.inField')}
          </span>
        ) : null}
        {flash > 0 ? <i key={`f${flash}`} class="hud-card-flash" aria-hidden="true" /> : null}
        {pressed ? (
          <svg class="hud-card-hold" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="17" pathLength="100" />
          </svg>
        ) : null}
      </button>
      {/* Outside the card's clipped box, so it can rest on the corner (R5 review R13); the card's label names the card. */}
      {c.keys ? (
        <kbd class="hud-key" aria-hidden="true" data-badge="key">
          {card.slot + 1}
        </kbd>
      ) : null}
      {card.queued > 0 ? (
        // On the card's top-left corner, above it: never over the name, the cost or the wait (item 55, T-U8).
        <span key={`q${card.queued}`} class="hud-card-queue" data-testid={`hud-card-${card.slot}-queued`} aria-label={t('hud.queued', { n: card.queued })}>
          {card.queued}
        </span>
      ) : null}
      {card.beatsHeavy ? (
        // A9.2 counter hint (owner feedback 2026-09-29): the enemy fields Heavies and this card beats
        // them. A tab above the card with the Anti-heavy glyph; it pops in once and the card lifts once
        // (MR-69: a lift and a glow, never a flash).
        <span class="hud-card-counter" data-testid={`hud-card-${card.slot}-counter`} aria-hidden="true">
          <ClassIcon id="antiArmor" size={c.compact ? 12 : 15} />
          <span class="hud-card-counter-text">{t('hud.beatsHeavy')}</span>
        </span>
      ) : null}
      <ReasonTip c={c} target={cardTarget(card.slot)} />
      {p.floats
        .filter((f) => f.slot === card.slot)
        .map((f) => (
          <span key={f.id} class={`hud-float hud-float-${f.kind}`}>
            {f.text}
          </span>
        ))}
      <div class={cls('hud-card-info-wrap', pinned && 'is-open')}>
        <CardInfo
          c={c}
          def={def}
          queued={card.queued}
          pinned={pinned}
          onCancel={() => {
            const now = latest.current;
            now.act(cancelIntent(now.m, now.side, card.slot));
            now.audio?.play('ui_toggle');
          }}
        />
      </div>
    </div>
  );
}

/** A loadout slot without a card: a quiet socket, so seven slots always show and nothing jumps. */
function EmptySlot(p: { c: HudCtx; slot: number }) {
  return (
    <div class="hud-card-slot">
      <div class="hud-card is-empty" data-testid={`hud-card-${p.slot}-empty`} aria-hidden="true" />
    </div>
  );
}

/**
 * The round Evolve button in the left cluster (ui-plan 4.7, UA-05): its ring fills with XP; ready, it
 * turns gold with a steady glow and shows the next age; it breathes only as the one pulse (U11).
 */
function EvolveButton(p: { c: HudCtx; nextAge: AgeId | undefined; rearming: boolean; pulse: boolean }) {
  const { c } = p;
  const { m, t } = c;
  const ready = m.me.evolveReady && !p.rearming && !m.me.ascending;
  const label = m.me.ascending ? t('hud.evolving') : ready ? t('hud.evolveReady') : t('hud.evolve');
  // The visible tag stays short ("Evolve" / "Evolve!"); the spinning ring says it is evolving.
  const tag = ready ? t('hud.evolveReady') : t('hud.evolve');
  const xp = p.rearming ? 0 : Math.max(0, Math.min(1, m.me.xpBp / 10000));
  const tagEl = useRef<HTMLSpanElement>(null);
  const btnEl = useRef<HTMLButtonElement>(null);
  // At most a pixel past the button each side, like the Council label beside it (`rimLabelAvail`); below the 11 px
  // floor the tag gives way to the next age's glyph alone (item 55, T-U8: never squeezed sideways), and the Council
  // label with it (hud.css: the pair shows or hides together).
  const [tagOff, setTagOff] = useState(false);
  useFitLabel(tagEl, () => rimLabelAvail(btnEl.current, tagEl.current?.parentElement ?? null), [tag, c.compact], (fits) => setTagOff(!fits));
  return (
    <div class="hud-evolve-wrap">
      <button
        ref={btnEl}
        class={cls('hud-evolve', ready && 'is-ready', p.pulse && ready && 'is-pulse', m.me.ascending && 'is-ascending', c.denied('evolve') && 'is-denied')}
        data-testid="hud-evolve"
        data-ready={ready}
        {...(p.pulse && ready ? { 'data-pulse': '' } : {})}
        aria-disabled={!ready}
        aria-label={label}
        disabled={c.readOnly}
        style={{ '--xp': xp }}
        onClick={(e) => {
          const i = evolveIntent(m, c.side, c.config, p.rearming);
          c.act(i);
          if (i.k === 'deny') shake(e.currentTarget);
          else if (i.k === 'command') haptic('thump');
        }}
      >
        <i class="hud-evolve-ring" />
        <span class="hud-evolve-disc">{p.nextAge ? <AgeGlyph age={p.nextAge} size={c.compact ? 24 : 30} /> : null}</span>
        <span class={cls('hud-evolve-label', tagOff && 'is-off')} data-tag>
          <span ref={tagEl} class="hud-fit">
            {tag}
          </span>
        </span>
        {c.keys ? <kbd class="hud-key">E</kbd> : null}
      </button>
      {/* beside the button, never over the gold row above it (item 55, T-U8) */}
      <ReasonTip c={c} target="evolve" align="side" />
    </div>
  );
}

// The Age Power button and its drag / tap-to-aim targeting live in `PowerButton.tsx`.
export { MINIMAP_HIT_PX, minimapDropX } from './PowerButton';

/** Last Stand (A2.11): 56 px round, floating above the Home power only while armed. */
function LastStandButton(p: { c: HudCtx }) {
  const { c } = p;
  const { m, t } = c;
  if (!lastStandVisible(m)) return null;
  const charging = m.me.lastStand === 'charging';
  return (
    <button
      class={cls('hud-laststand', charging && 'is-charging', c.denied('lastStand') && 'is-denied')}
      data-testid="hud-laststand"
      data-state={m.me.lastStand}
      aria-label={t('hud.lastStand')}
      disabled={c.readOnly}
      onClick={() => c.act(lastStandIntent(m, c.side))}
    >
      <HornIcon size={c.compact ? 22 : 28} />
      <span class="hud-laststand-label" data-tag>
        {t('hud.lastStand')}
      </span>
      {c.keys ? <kbd class="hud-key">L</kbd> : null}
    </button>
  );
}

/** The War Council button's state, owned by `Hud.tsx` (the sheet lives there). */
export interface TrayCouncil {
  v: CouncilView;
  open: boolean;
  toggle: () => void;
  burst: number;
  stamp: number;
  btnRef: (el: HTMLElement | null) => void;
}

export function Tray(p: {
  c: HudCtx;
  goldRef: (el: HTMLElement | null) => void;
  goldBump: boolean;
  council?: TrayCouncil | null;
  /** A research spend to float from the gold counter ("-150"); a new `id` floats once. */
  spend?: { id: number; amount: number } | null;
  /** The 2 s after your own evolve (UA-07): Evolve stays dark. */
  evolveRearming: boolean;
  /** The one attention pulse (U11). */
  pulse: HudPulse;
  trayRef?: (el: HTMLElement | null) => void;
}) {
  const { c } = p;
  const [floats, setFloats] = useState<Float[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const set = timers.current;
    return () => {
      for (const id of set) clearTimeout(id);
    };
  }, []);
  const addFloat = (f: Omit<Float, 'id'>): void => {
    const id = nextId.current++;
    setFloats((list) => [...list.slice(-5), { ...f, id }]);
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setFloats((list) => list.filter((x) => x.id !== id));
    }, FLOAT_MS);
    timers.current.add(timer);
  };
  const spendId = p.spend?.id ?? 0;
  useEffect(() => {
    if (p.spend) addFloat({ text: `-${p.spend.amount}`, kind: 'spend', slot: -1 });
    // One float per spend id.
  }, [spendId]);
  const ages = ageIds(c.config);
  const age = ages[c.m.me.ageIndex] ?? 'stone';
  const fmt = c.config.content.formats[c.config.format];
  const finalAge = !fmt || c.m.me.ageIndex >= fmt.ages.length - 1;
  // The scripted first match shows only its cards (a card granted later pops into the next slot, with no padlock
  // well before it: item 61); every other match shows all seven loadout slots, empty ones as quiet sockets.
  const scripted = c.config.training?.script !== undefined;
  const cards = scripted ? c.m.me.cards.filter((card) => card.state !== 'empty' && card.card) : c.m.me.cards;
  // The Fort button joins the placement dock (A16.14.7); with it the tray uses the tighter 4.7 sizes.
  const hasFort = fortSlotView(c.m) !== null;
  const [fortAiming, setFortAiming] = useState(false);
  const [powerAiming, setPowerAiming] = useState(false);
  const lead = c.m.me.lead;
  const isLeading = lead?.led != null;
  // The new framing (item 38, frameSwitch.ts): the HUD root carries the mark its rules in hud.css hang on. Set before the HUD
  // measures itself for the camera; an attribute Hud.tsx does not render, so its updates never clear it.
  const el = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const root = el.current?.closest<HTMLElement>('.hud');
    if (frameV2Enabled()) root?.setAttribute('data-frame', '2');
    if (frameV2DesktopEnabled()) root?.setAttribute('data-frame-desktop', '2');
  }, []);
  // Two rows at the right (hud.css, `data-corner`): the Fort and the powers over the stance. Under 640 px one power is
  // enough, or a new player's four cards stay 36 px wide there.
  const [tiny, setTiny] = useState(false);
  useLayoutEffect(() => {
    const root = el.current?.closest<HTMLElement>('.hud');
    if (!root) return undefined;
    const measure = (): void => setTiny(root.clientWidth > 0 && root.clientWidth < TINY_HUD_PX && root.clientHeight < 500);
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);
  const powers = (['home', 'field'] as const).filter((s) => powerSlotView(c.m, s).p !== null).length;
  const corner = !lead && c.m.me.stanceVisible && (hasFort || powers > (tiny ? 0 : 1));
  const fortCol = hasFort ? (
    <div class="hud-fort-col">
      <FortButton c={c} powerAiming={powerAiming} onAiming={setFortAiming} onSpend={(n) => addFloat({ text: `-${n}`, kind: 'spend', slot: -1 })} />
    </div>
  ) : null;
  return (
    <div
      class={`hud-tray${hasFort ? ' has-fort' : ''}`}
      data-testid="hud-tray"
      data-corner={corner ? '' : undefined}
      ref={(x) => {
        el.current = x;
        p.trayRef?.(x);
      }}
    >
      <div class="hud-cluster">
        <GoldCounter c={c} goldRef={p.goldRef} bump={p.goldBump} floats={floats} />
        <div class={cls('hud-cluster-row', lead && 'hud-lead-swap', isLeading && 'is-leading')}>
          {isLeading ? <LeadPad c={c} /> : null}
          {p.council ? (
            <CouncilButton c={c} v={p.council.v} open={p.council.open} onToggle={p.council.toggle} burst={p.council.burst} stamp={p.council.stamp} btnRef={p.council.btnRef} />
          ) : (
            <span class="hud-cluster-gap" />
          )}
          {finalAge ? <span class="hud-cluster-gap" /> : <EvolveButton c={c} nextAge={ages[c.m.me.ageIndex + 1]} rearming={p.evolveRearming} pulse={p.pulse === 'evolve'} />}
        </div>
      </div>
      <div class="hud-cards-area">
        <div class="hud-cards">
          {cards.map((card, i) => (
            // Keyed by age: after an evolve the new cards flip in, one after another (MR-80).
            <div key={`${age}-${card.slot}`} class="hud-card-flip" style={{ '--i': i }}>
              <Card c={c} card={card} floats={floats} onFloat={addFloat} />
            </div>
          ))}
        </div>
      </div>
      {lead ? (
        // Lead a troop (queue item 28 prototype, 6.10): Rejoin and Strike swap in over the stance and Fort, same width
        <div class={cls('hud-lead-swap', 'hud-lead-group', isLeading && 'is-leading')}>
          <StanceControl c={c} />
          {fortCol}
          {isLeading ? <LeadBar c={c} lead={lead} /> : <LeadPip c={c} lead={lead} />}
        </div>
      ) : (
        <Fragment>
          <StanceControl c={c} />
          {fortCol}
        </Fragment>
      )}
      <div class="hud-power-col">
        <LastStandButton c={c} />
        <PowerDock
          c={c}
          pulse={p.pulse === 'power'}
          onSpend={(n) => addFloat({ text: `-${n}`, kind: 'spend', slot: -1 })}
          fortAiming={fortAiming}
          onPowerAim={setPowerAiming}
        />
      </div>
    </div>
  );
}
