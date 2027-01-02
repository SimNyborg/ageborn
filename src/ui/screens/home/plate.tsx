/**
 * The match plate over Battle (DESIGN A9 #2; spec "online-first Battle hub" 1.4, 2026-10-01): the
 * lobby card. It always shows **exactly what Battle will do**, in one state per situation, as three
 * rows in the same 244 / 340 px box: who you fight (the AI General with the AI chip and tier), the one
 * choice the mode needs, and one line.
 *
 * | State | Opponent row | Choice row | Line |
 * |---|---|---|---|
 * | P1 Training | the onboarding General, AI | none | none |
 * | P2 Ladder, one length | online ranked play (owner decision 2026-10-07): a neutral silhouette, "Opponent · ● Online", "A player" | none | "Short War · 3 ages · up to 8½ min" |
 * | P3 Ladder, several lengths (every arena since 2026-10-03) | as P2 | the length chip ("Short War ▾"); its popover lists Short, Medium, Long and Last Base Standing in words | "3 ages · up to 8½ min · win +30 🏆" |
 * | P4 Last Base Standing | as P2 | as P3, the chip reads "Last Base Standing", the name its menu row uses; the rules open from the popover row's info button | "7 ages · no clock · win +48 🏆"; a first-time caption (queued behind a currency caption) |
 * | Ladder · vs AI (item 61) | the next AI General, AI chip and tier | as P3 | as P3 |
 * | Ladder searching and found | `ranked.tsx`: the radar and the time counting up, then the found player with the Player chip | the trophy window, then their trophies | a tip, then the length |
 * | P5 Quick Battle | the Quick General for the difficulty | the difficulty chip ("Normal ▾", five rows) | "Short War · 5 Amber per win" |
 * | P6 Daily | today's challenge, AI, its tier | the difficulty chip ("Veteran ▾", three rows) | "Today: <modifier> · Medium War" |
 * | P7 Skirmish | the set-up General, AI | the summary and Change | the reward |
 *
 * Under the line, once the saved decks are open (right after the onboarding), the deck switch: the deck
 * Battle plays, one tap away (owner request 2026-10-07; `shared/Decks.tsx`).
 *
 * The online states (P8-P14) live in `online.tsx` and show only in the dev mock until they work.
 * A mode change cross-fades the plate's body (MR-120).
 */
import type { DailyDifficulty } from '../../router';
import { boardCounts, chanceLine, generalName } from '../board/model';
import type { BoardUi } from '../board/types';
import { JoinSheet } from '../board/JoinSheet';
import { formatNameKey, modifierNameKey } from '@/content/keys';
import type { Difficulty } from '@/content/types';
import type { FormatId } from '@/contracts';
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { GeneralPortrait } from '../../components/Avatar';
import { Button, IconButton } from '../../components/Button';
import { AiBadge } from '../../components/Chips';
import { Toggle } from '../../components/Controls';
import { formatInt, tierLabel, withoutAiPrefix } from '../../components/format';
import { CalendarIcon, CaretIcon, CheckIcon, InfoIcon, LastBaseIcon, LockIcon, TrophyIcon } from '../../components/icons';
import { PortalContext } from '../../components/kit';
import { pushBackHandler } from '../../history';
import { rovingNextIndex } from '../../components/keys';
import { Modal } from '../../components/Modal';
import { useUi } from '../context';
import { opponentName } from '../model/opponent';
import { formatAges, formatName } from '../model/plan';
import { DAILY_DIFFICULTIES, DIFFICULTY_NAME_KEYS, difficultyFlags, ladderWin, lastDifficulty, unlocks } from '../model/progress';
import {
  dailyDifficulty,
  dailyDifficultyFlags,
  type HomeMode,
  lengthOptions,
  type LengthOption,
  minutesText,
  quickGeneralFor,
  skirmishSetup,
  untimed,
} from '../model/homeMode';

/** Short labels for the length picker (whole literals, so the strings check sees them). */
const LEN_KEY: Readonly<Record<string, string>> = {
  short: 'ui.hub.format.short',
  standard: 'ui.hub.format.standard',
  full: 'ui.hub.format.full',
  last: 'ui.hub.format.last',
};
const DAILY_KEY: Readonly<Record<string, string>> = { recruit: 'ui.mode.daily.recruit', veteran: 'ui.mode.daily.veteran', warlord: 'ui.mode.daily.warlord' };
/** The No clock caption's first-seen flag (Home's deck hint waits while it is due, one caption at a time, U8). */
export const LAST_SEEN = 'ui-seen.lastBase';

/** "3 ages · up to 8½ min" or "7 ages · no clock" (one line; the win chip and the info panel say the rest). */
export function lengthLine(content: ReturnType<typeof useUi>['content'], t: ReturnType<typeof useUi>['t'], f: FormatId): string {
  const def = content.formats[f];
  const ages = formatAges(content, f).length;
  if (!def || untimed(content, f)) return t('ui.hub.lineUntimed', { ages });
  return t('ui.hub.lineTimed', { ages, min: minutesText(def.finalBellMs ?? 0) });
}

// ---------------------------------------------------------------------------------------------
// The plate frame
// ---------------------------------------------------------------------------------------------

/** The plate's three rows. `portrait` is the opponent well (a General's portrait or a glyph). */
export function PlateFrame(p: {
  state: string;
  portrait: ComponentChildren;
  /** The AI chip under the portrait: every bot surface carries it (A7.1). */
  ai?: boolean;
  over: ComponentChildren;
  name: ComponentChildren;
  choice?: ComponentChildren;
  line?: ComponentChildren;
  aside?: boolean;
  /** Re-runs the body's cross-fade when it changes (MR-120). */
  swapKey: string;
  extra?: ComponentChildren;
  /** The saved-deck switch at the plate's foot, next to Battle (owner request 2026-10-07). */
  foot?: ComponentChildren;
  class?: string;
}) {
  return (
    <div class={`hub-plate${p.aside ? ' is-away' : ''}${p.class ? ` ${p.class}` : ''}`} data-testid="home-opponent" data-state={p.state} data-unlock-wall="">
      <div class="hub-plate__body" key={p.swapKey}>
        <div class="hub-plate__who">
          <span class="hub-plate__portrait">
            {p.portrait}
            {p.ai ? (
              <span class="hub-plate__ai">
                <AiBadge size="sm" />
              </span>
            ) : null}
          </span>
          <span class="hub-plate__text">
            <span class="hub-plate__over" data-tag="">
              {p.over}
            </span>
            <span class="hub-plate__name" data-clip-check="">
              {/* The AI chip under the portrait is the label here, so a procedural name drops its "AI · " prefix (bug hunt #14). */}
              {p.ai && typeof p.name === 'string' ? withoutAiPrefix(p.name) : p.name}
            </span>
          </span>
        </div>
        {p.choice ? <div class="hub-plate__format">{p.choice}</div> : null}
        {p.line ? p.line : null}
        {p.foot ? <div class="hub-plate__foot">{p.foot}</div> : null}
      </div>
      {p.extra}
    </div>
  );
}

function Portrait(p: { generalId: string | null; label: string }) {
  return p.generalId ? <GeneralPortrait generalId={p.generalId} size={44} label={p.label} /> : <span class="hub-plate__glyph" />;
}

/** The opponent before one is found: a neutral silhouette with no face, name or avatar. */
export function Silhouette(p: { dim?: boolean }) {
  return (
    <span class={`hub-plate__glyph is-unknown${p.dim ? ' is-dim' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 44 44" width="44" height="44">
        <circle cx="22" cy="16" r="8" fill="#5b6478" />
        <path d="M8 42a14 14 0 0 1 28 0z" fill="#5b6478" />
        <text x="22" y="20" text-anchor="middle" font-size="12" font-weight="900" fill="#c9d1dc">
          ?
        </text>
      </svg>
    </span>
  );
}

/** "● Online": the ranked Ladder's status beside "Opponent" (owner decision 2026-10-07). */
function OnlineDot() {
  const { t } = useUi();
  return (
    <span class="hub-conn" data-testid="ranked-online">
      <i />
      {t('ui.ranked.online')}
    </span>
  );
}

function TierPill(p: { tier: number; testid?: string }) {
  const { t } = useUi();
  return (
    <span class="hub-plate__tier" data-testid={p.testid}>
      {tierLabel(p.tier, t)}
    </span>
  );
}

// ---------------------------------------------------------------------------------------------
// The length picker (A2.10: Short, Medium, Long, No clock)
// ---------------------------------------------------------------------------------------------

/**
 * Four segments, each ≥ 48 px. A locked length keeps its place with a padlock and says on tap which
 * arena opens it (U12). On a phone plate (< 300 px) the fourth segment stacks the cracked-tower glyph
 * over "No clock" in small type; from 300 px they sit side by side (container query in lobby.css).
 */
export function LengthPicker(p: { value: FormatId; options: readonly LengthOption[]; onChange(f: FormatId): void; testid?: string }) {
  const { t, content, toasts, locale } = useUi();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const open = p.options.map((o, i) => (o.open ? i : -1)).filter((i) => i >= 0);
  const current = p.options.findIndex((o) => o.format === p.value);
  function pick(o: LengthOption, el?: Element | null) {
    if (o.open) {
      p.onChange(o.format);
      return;
    }
    const at = o.opensAt;
    if (at)
      toasts.show(t('ui.hub.lengthLocked', { name: formatName(content, t, o.format), n: at.arena, trophies: formatInt(at.trophies, locale) }), {
        tone: 'info',
        icon: <LockIcon size={20} />,
        // Over the tapped length, not over the currency chips at the top (bug hunt 2026-10-01 #29).
        ...(el ? { anchor: el } : {}),
      });
  }
  function onKey(e: KeyboardEvent, i: number) {
    const pos = open.indexOf(i);
    const next = rovingNextIndex(e.key, pos < 0 ? 0 : pos, open.length, 'both');
    if (next === null) return;
    e.preventDefault();
    const target = open[next]!;
    p.onChange(p.options[target]!.format);
    refs.current[target]?.focus();
  }
  return (
    <div class="ui-seg ui-seg--sm hub-len" role="radiogroup" aria-label={t('ui.hub.lengths')} data-testid={p.testid}>
      {p.options.map((o, i) => {
        const on = o.format === p.value;
        const last = untimed(content, o.format);
        const label = t(LEN_KEY[o.format] ?? formatNameKey(o.format));
        return (
          <button
            key={o.format}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-disabled={o.open ? undefined : 'true'}
            aria-label={last ? t('ui.hub.lastAria') : label}
            tabIndex={i === (current >= 0 ? current : (open[0] ?? 0)) ? 0 : -1}
            class={`ui-seg__opt hub-len__opt${on ? ' is-on' : ''}${o.open ? '' : ' is-locked'}${last ? ' is-last' : ''}`}
            data-format={o.format}
            onClick={(e) => pick(o, e.currentTarget)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {last ? (
              <span class="hub-len__glyph">
                <LastBaseIcon size={20} />
              </span>
            ) : null}
            {/* 11 px on phones, so it is tagged (the budget allows 11 px tags). */}
            <span class={last ? 'hub-len__lbl' : undefined} data-tag={last ? '' : undefined}>
              {label}
            </span>
            {o.open ? null : (
              <span class="hub-len__lock" aria-hidden="true">
                <LockIcon size={13} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// The plate's one setting chip and its popover (item 61, finding 3)
// ---------------------------------------------------------------------------------------------

/** One row of a chip's popover: the choice's name, a line of what it means, and an optional readout or info button. */
export interface ChoiceRow<V extends string> {
  value: V;
  name: string;
  /** What the choice means in words ("3 ages · up to 8½ min", "Tier IV · Kettle"). */
  detail?: string;
  /** A readout at the row's end (what a win pays). */
  aside?: ComponentChildren;
  /** Locked: the row keeps its place with a padlock; a tap says why (`onLocked`). */
  locked?: boolean;
  /** An info button at the row's end (Last Base Standing's rules). */
  info?: { label: string; onOpen(): void; testid?: string };
}

const POP_W = 272;
const POP_EDGE = 8;
const POP_GAP = 12;

/** Where the popover sits: left of the chip (the plate is at the right edge), else above or below it; never off screen. */
interface PopAt {
  left: number;
  top: number;
  side: 'left' | 'above' | 'below';
  /** The arrow's offset along the popover's edge that faces the chip. */
  arrow: number;
}

export function placeChoicePopover(chip: { left: number; right: number; top: number; bottom: number; width: number; height: number }, h: number, vw: number, vh: number): PopAt {
  const w = Math.min(POP_W, vw - POP_EDGE * 2);
  const cy = chip.top + chip.height / 2;
  if (chip.left - POP_GAP - w >= POP_EDGE) {
    const top = Math.max(POP_EDGE, Math.min(vh - h - POP_EDGE, cy - h / 2));
    return { left: chip.left - POP_GAP - w, top, side: 'left', arrow: Math.max(16, Math.min(h - 16, cy - top)) };
  }
  const cx = chip.left + chip.width / 2;
  const left = Math.max(POP_EDGE, Math.min(vw - w - POP_EDGE, cx - w / 2));
  const above = chip.top - POP_GAP - h >= POP_EDGE || chip.top > vh - chip.bottom;
  const top = above ? Math.max(POP_EDGE, chip.top - POP_GAP - h) : Math.min(vh - h - POP_EDGE, chip.bottom + POP_GAP);
  return { left, top, side: above ? 'above' : 'below', arrow: Math.max(16, Math.min(w - 16, cx - left)) };
}

/**
 * The plate's one setting (item 61): a chip that names the current choice ("Short War", "Normal", "Veteran") and opens a
 * small popover anchored to it with one row per choice, each in words. A tap on a row picks it and closes the popover;
 * a tap elsewhere, Escape, back or Tab closes it with nothing changed. Rows are ≥ 52 px; the chip is ≥ 44 px tall.
 */
export function ChoiceChip<V extends string>(p: {
  /** The popover's title and the chip's aria name ("War length", "Difficulty"). */
  title: string;
  value: V;
  /** The current choice in words (the chip's text, and its aria name after the title). */
  display: string;
  /** The chip's visible text when the choice alone would not say what it picks ("Normal difficulty", R6 review). */
  chipText?: string;
  rows: readonly ChoiceRow<V>[];
  onPick(v: V): void;
  onLocked?(v: V, el: Element): void;
  testid: string;
}) {
  const { t, sound } = useUi();
  const portal = useContext(PortalContext);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<PopAt | null>(null);
  const wrap = useRef<HTMLSpanElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const chipEl = (): HTMLElement | null => wrap.current?.querySelector<HTMLElement>('button') ?? null;
  const close = (refocus: boolean): void => {
    setOpen(false);
    setAt(null);
    if (refocus) chipEl()?.focus?.();
  };
  // the chip's own button says it opens a menu and whether it is open (Button takes no aria-expanded)
  useLayoutEffect(() => {
    const b = chipEl();
    if (!b || typeof b.setAttribute !== 'function') return;
    b.setAttribute('aria-haspopup', 'menu');
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  useLayoutEffect(() => {
    if (!open) return undefined;
    const place = (): void => {
      const b = chipEl();
      if (!b || typeof window === 'undefined') return;
      const h = pop.current?.offsetHeight || p.rows.length * 56 + 48;
      setAt(placeChoicePopover(b.getBoundingClientRect(), h, window.innerWidth, window.innerHeight));
    };
    place();
    // once drawn, place again with its real height
    const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame(place) : 0;
    const win = typeof window !== 'undefined' ? window : null;
    win?.addEventListener('resize', place);
    return () => {
      if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
      win?.removeEventListener('resize', place);
    };
  }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    // focus goes to the current choice (keyboard and screen readers land where they are)
    const i = Math.max(0, p.rows.findIndex((r) => r.value === p.value));
    rowRefs.current[i]?.focus?.({ preventScroll: true });
    const down = (e: PointerEvent): void => {
      const tgt = e.target as Node | null;
      if (tgt && (pop.current?.contains(tgt) || wrap.current?.contains(tgt))) return;
      close(false);
    };
    document.addEventListener('pointerdown', down, true);
    const offBack = pushBackHandler(() => close(true));
    return () => {
      document.removeEventListener('pointerdown', down, true);
      offBack();
    };
  }, [open]);
  function onKey(e: KeyboardEvent, i: number) {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
      return;
    }
    if (e.key === 'Tab') {
      close(false);
      return;
    }
    const next = rovingNextIndex(e.key, i, p.rows.length, 'vertical');
    if (next === null) return;
    e.preventDefault();
    rowRefs.current[next]?.focus?.();
  }
  function pick(r: ChoiceRow<V>, el: Element) {
    if (r.locked) {
      p.onLocked?.(r.value, el);
      return;
    }
    sound?.('ui_toggle');
    if (r.value !== p.value) p.onPick(r.value);
    close(true);
  }
  const style = at ? { left: `${at.left}px`, top: `${at.top}px`, '--pop-arrow': `${at.arrow}px` } : { left: '-9999px', top: '0px' };
  const menu = open ? (
    <div ref={pop} class={`hub-pop is-${at?.side ?? 'left'}${at ? ' is-placed' : ''}`} role="menu" aria-label={p.title} data-testid={`${p.testid}-menu`} style={style}>
      <div class="hub-pop__title" data-tag="">
        {p.title}
      </div>
      <ul class="hub-pop__list">
        {p.rows.map((r, i) => {
          const on = r.value === p.value;
          return (
            <li key={r.value} class={`hub-pop__row${on ? ' is-on' : ''}${r.locked ? ' is-locked' : ''}`}>
              <button
                ref={(el) => {
                  rowRefs.current[i] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={on}
                aria-disabled={r.locked ? 'true' : undefined}
                class="hub-pop__opt"
                data-value={r.value}
                data-testid={`${p.testid}-${r.value}`}
                tabIndex={on ? 0 : -1}
                onClick={(e) => pick(r, e.currentTarget)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <span class="hub-pop__check" aria-hidden="true">
                  {on ? <CheckIcon size={18} /> : r.locked ? <LockIcon size={15} /> : null}
                </span>
                <span class="hub-pop__text">
                  <b class="hub-pop__name">{r.name}</b>
                  {r.detail ? <span class="hub-pop__detail">{r.detail}</span> : null}
                </span>
                {r.aside ? <span class="hub-pop__aside">{r.aside}</span> : null}
              </button>
              {r.info ? (
                <IconButton
                  icon={<InfoIcon size={22} />}
                  label={r.info.label}
                  kind="tertiary"
                  class="hub-pop__info"
                  testid={r.info.testid}
                  onClick={() => {
                    close(false);
                    r.info!.onOpen();
                  }}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  ) : null;
  return (
    <span class="hub-chip" ref={wrap}>
      <Button
        kind="secondary"
        size="s"
        class={`hub-chip__btn${open ? ' is-open' : ''}`}
        testid={p.testid}
        label={p.chipText ? t('ui.home.choiceChipText', { value: p.chipText }) : t('ui.home.choiceChip', { title: p.title, value: p.display })}
        sound={null}
        onClick={() => {
          sound?.('ui_toggle');
          if (open) close(false);
          else setOpen(true);
        }}
      >
        <span class="hub-chip__text" data-clip-check="">
          {p.chipText ?? p.display}
        </span>
        <span class="hub-chip__caret" aria-hidden="true">
          <CaretIcon size={16} />
        </span>
      </Button>
      {menu && portal.current ? createPortal(menu, portal.current) : menu}
    </span>
  );
}

/** The Last Base Standing info panel (S17): the rule in plain words, the rewards, the void rule. */
export function LastBaseInfo(p: { onClose(): void }) {
  const { t, content, save, locale } = useUi();
  // Ranked since 2026-10-03: the numbers come from the same rule meta pays (A15.8).
  const win = ladderWin(save.value, content, 'last');
  const loss = content.arenas.ladder.loss;
  const f = content.formats['last'];
  const steps = f?.escalation ?? [];
  const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')}`;
  const every = steps.length > 1 ? minutesText(steps[1]!.atMs - steps[0]!.atMs) : '2½';
  const crumble = steps.find((s) => s.crumbleBpPerSec > 0);
  return (
    <Modal title={t('ui.lastBase.title')} onClose={p.onClose} size="sm" testid="last-info" icon={<LastBaseIcon size={28} />}>
      <ul class="hub-lastInfo">
        <li>{t('ui.lastBase.what')}</li>
        <li>{t('ui.lastBase.siege', { from: clock(steps[0]?.atMs ?? 0), every })}</li>
        <li>{t('ui.lastBase.crumble', { crumble: clock(crumble?.atMs ?? 0), end: minutesText(f?.endByMs ?? 0) })}</li>
        <li>
          {t('ui.lastBase.rewards', {
            trophies: formatInt(win.trophies, locale),
            amber: formatInt(win.amber, locale),
            loss: formatInt(Math.abs(loss.trophies), locale),
            from: formatInt(loss.noLossBelowTrophies, locale),
          })}
        </li>
      </ul>
      <p class="hub-lastInfo__warn">{t('ui.lastBase.closing')}</p>
    </Modal>
  );
}

// ---------------------------------------------------------------------------------------------
// The plate in each AI mode
// ---------------------------------------------------------------------------------------------

export function MatchPlate(p: {
  mode: HomeMode;
  /** The onboarding match Battle starts while it is due (A8), else null. */
  training: 1 | 2 | null;
  format: FormatId;
  onFormat(f: FormatId): void;
  /** Opens the Skirmish setup (P7's Change). */
  onSkirmish(): void;
  aside?: boolean;
  /** Holds the first-seen caption (an unlock moment or a ceremony is on screen, U8). */
  quiet?: boolean;
  /** The saved-deck switch for the plate's foot (owner request 2026-10-07), once decks are open. */
  deck?: ComponentChildren;
}) {
  if (p.training) return <TrainingPlate training={p.training} aside={p.aside} />;
  switch (p.mode) {
    case 'quick':
      return <QuickPlate aside={p.aside} deck={p.deck} />;
    case 'daily':
      return <DailyPlate aside={p.aside} deck={p.deck} />;
    case 'skirmish':
      return <SkirmishPlate aside={p.aside} onChange={p.onSkirmish} deck={p.deck} />;
    case 'ladderAi':
      return <LadderPlate {...p} ai />;
    default:
      return <LadderPlate {...p} />;
  }
}

function TrainingPlate(p: { training: 1 | 2; aside?: boolean | undefined }) {
  const { t, content } = useUi();
  // Onboarding: the level's General (Old Grogg, then Pip), labelled AI like every bot (A7.1).
  const generalId = content.warPath.levels[content.warPath.order[p.training - 1]!]?.general ?? null;
  const g = generalId ? content.generals.list[generalId as keyof typeof content.generals.list] : undefined;
  const name = g ? t(g.nameKey) : '';
  return (
    <PlateFrame state="training" swapKey="training" aside={p.aside} ai portrait={<Portrait generalId={generalId} label={name} />} over={t('ui.hub.training')} name={name} />
  );
}

/** "+30" and the trophy: what a win pays in a length (A15.8). */
function WinChip(p: { trophies: number; testid?: string }) {
  const { t, locale } = useUi();
  const n = formatInt(p.trophies, locale);
  return (
    <span class="hub-plate__win" data-testid={p.testid} title={t('ui.hub.winTrophies', { n })} aria-label={t('ui.hub.winTrophies', { n })}>
      +{n}
      <TrophyIcon size={14} />
    </span>
  );
}

/**
 * The length chip (item 61): "Short War ▾" opens the four lengths as rows in words, each with its ages and minutes and
 * what a win pays (A9 #2's fallback, now always: the cracked-tower glyph is gone). Last Base Standing's rules open from
 * its row's info button. A locked length keeps its row with a padlock and says on tap which arena opens it (U12).
 */
function LengthChip(p: { format: FormatId; onFormat(f: FormatId): void; onInfo(): void }) {
  const { t, content, save, toasts, locale } = useUi();
  const s = save.value;
  const rows: ChoiceRow<FormatId>[] = lengthOptions(s, content).map((o) => {
    const last = untimed(content, o.format);
    const win = ladderWin(s, content, o.format);
    return {
      value: o.format,
      name: formatName(content, t, o.format),
      detail: o.open || !o.opensAt ? lengthLine(content, t, o.format) : t('ui.lock.arena', { n: o.opensAt.arena }),
      aside: o.open && win.trophies > 0 ? <WinChip trophies={win.trophies} /> : undefined,
      locked: !o.open,
      ...(last ? { info: { label: t('ui.hub.lastInfo'), onOpen: p.onInfo, testid: 'home-last-info' } } : {}),
    };
  });
  return (
    <ChoiceChip
      title={t('ui.home.lengthTitle')}
      value={p.format}
      display={formatName(content, t, p.format)}
      rows={rows}
      onPick={p.onFormat}
      onLocked={(f, el) => {
        const at = lengthOptions(s, content).find((o) => o.format === f)?.opensAt;
        if (!at) return;
        toasts.show(t('ui.hub.lengthLocked', { name: formatName(content, t, f), n: at.arena, trophies: formatInt(at.trophies, locale) }), {
          tone: 'info',
          icon: <LockIcon size={20} />,
          anchor: el,
        });
      }}
      testid="home-format"
    />
  );
}

/**
 * P2-P4, the Ladder. Ranked (owner decision 2026-10-07): before Battle the opponent is not known, so the plate shows the
 * neutral silhouette, "Opponent · ● Online" and "A player" (no General, no AI chip); Battle starts the simulated search
 * (`ranked.tsx`), which fills this plate with the radar and then the found player. Ladder · vs AI (`ai`, item 61): the
 * same Ladder with no search, so the plate shows the next AI General with the AI chip and tier, the General
 * `prepareMatch` will give (`previewOpponent`).
 *
 * Item 61: the plate holds the opponent row, the length chip, one line (the length and what a win pays) and the deck
 * switch.
 */
function LadderPlate(p: { format: FormatId; onFormat(f: FormatId): void; aside?: boolean | undefined; quiet?: boolean | undefined; deck?: ComponentChildren; ai?: boolean }) {
  const { t, content, save, services } = useUi();
  const s = save.value;
  const picker = unlocks(s, content).ladderFormats.length > 1;
  const last = untimed(content, p.format);
  const win = ladderWin(s, content, p.format);
  const [info, setInfo] = useState(false);
  // P4: the first time No clock is picked, one caption says what it means (MR-28), once.
  const [caption, setCaption] = useState(false);
  useEffect(() => {
    if (!last || p.quiet || s.flags[LAST_SEEN]) return;
    setCaption(true);
    const id = setTimeout(() => {
      setCaption(false);
      services.setUiFlags({ [LAST_SEEN]: true });
    }, 5000);
    return () => clearTimeout(id);
  }, [last, p.quiet]);
  const foe = useMemo(() => (p.ai ? services.previewOpponent(p.format) : null), [s, p.ai, p.format]);
  const foeName = foe ? opponentName(foe, content, t) : '';
  // What a win pays here (A15.8), in every length since 2026-10-03 (No clock is ranked too).
  const winChip = win.trophies > 0 ? <WinChip trophies={win.trophies} testid="home-format-win" /> : null;
  const choice = picker ? (
    <div class="hub-plate__choice">
      <LengthChip format={p.format} onFormat={p.onFormat} onInfo={() => setInfo(true)} />
    </div>
  ) : null;
  // One line of what the length means and what a win pays (the deck hint stands over it while it shows).
  const line = (
    <span class={`hub-plate__desc${winChip ? ' has-win' : ''}`} data-testid="home-format-desc">
      <span>{picker ? lengthLine(content, t, p.format) : `${formatName(content, t, p.format)} · ${lengthLine(content, t, p.format)}`}</span>
      {winChip}
    </span>
  );
  const extra = (
    <>
      {caption ? (
        <span class="hub-plate__caption wp-caption" role="note" data-testid="caption-last">
          {t('ui.hub.lastCaption', { end: minutesText(content.formats[p.format]?.endByMs ?? 0) })}
        </span>
      ) : null}
      {info ? <LastBaseInfo onClose={() => setInfo(false)} /> : null}
    </>
  );
  if (p.ai)
    return (
      <PlateFrame
        state={last ? 'ladderAi-last' : 'ladderAi'}
        swapKey="ladderAi"
        aside={p.aside}
        ai
        portrait={<Portrait generalId={foe?.generalId ?? null} label={foeName} />}
        over={
          <>
            {t('ui.hub.opponent')}
            {foe ? <TierPill tier={foe.tier} testid="home-opponent-tier" /> : null}
          </>
        }
        name={foeName}
        choice={choice}
        line={line}
        foot={p.deck}
        extra={extra}
      />
    );
  return (
    <PlateFrame
      state={last ? 'ladder-last' : picker ? 'ladder' : 'ladder-one'}
      swapKey="ladder"
      aside={p.aside}
      class="is-online is-ranked"
      portrait={<Silhouette />}
      over={
        <>
          {t('ui.hub.opponent')}
          <OnlineDot />
        </>
      }
      name={t('ui.online.unknown')}
      choice={choice}
      line={line}
      foot={p.deck}
      extra={extra}
    />
  );
}

/** P5: the Quick Battle General for the difficulty; the difficulty chip opens the five difficulties (item 61). */
function QuickPlate(p: { aside?: boolean | undefined; deck?: ComponentChildren }) {
  const { t, content, save, services, locale } = useUi();
  const d = lastDifficulty(save.value, content);
  const order = content.generals.difficulty.order;
  const gid = quickGeneralFor(content, d);
  const tier = content.generals.difficulty.tiers[d];
  const name = t(content.generals.list[gid].nameKey);
  const rows: ChoiceRow<Difficulty>[] = order.map((x) => ({
    value: x,
    name: t(DIFFICULTY_NAME_KEYS[x]),
    detail: t('ui.home.difficultyRow', { tier: tierLabel(content.generals.difficulty.tiers[x], t), general: t(content.generals.list[quickGeneralFor(content, x)].nameKey) }),
  }));
  return (
    <PlateFrame
      state="quick"
      swapKey="quick"
      aside={p.aside}
      ai
      portrait={<Portrait generalId={gid} label={name} />}
      over={
        <>
          {t('ui.hub.opponent')}
          <TierPill tier={tier} testid="home-opponent-tier" />
        </>
      }
      name={name}
      choice={
        <div class="hub-plate__choice">
          <ChoiceChip
            title={t('ui.home.difficultyTitle')}
            value={d}
            display={t(DIFFICULTY_NAME_KEYS[d])}
            chipText={t('ui.home.difficultyChip', { value: t(DIFFICULTY_NAME_KEYS[d]) })}
            rows={rows}
            onPick={(next) => services.setUiFlags(difficultyFlags(next, content))}
            testid="home-difficulty"
          />
        </div>
      }
      line={
        <span class="hub-plate__desc" data-testid="home-format-desc">
          {t('ui.hub.quickLine', { n: formatInt(content.arenas.ladder.skirmishWinAmber, locale) })}
        </span>
      }
      foot={p.deck}
    />
  );
}

/** P6: today's Daily Challenge; the difficulty chip opens Recruit, Veteran and Warlord (item 61). */
function DailyPlate(p: { aside?: boolean | undefined; deck?: ComponentChildren }) {
  const { t, content, save, services, locale } = useUi();
  const s = save.value;
  const d = dailyDifficulty(s, content);
  const ch = content.dailyModifiers.challenge;
  const modifier = services.dailyModifier();
  const done = s.daily.bank <= 0;
  // Bug hunt 2026-10-01 #22: the plate names today's AI General, as the VS screen does.
  const foe = useMemo(() => services.previewDaily?.(d) ?? null, [s, d]);
  // The leaderboard's Daily (Today's army, counted runs) opens with the Field and Fort slots; before that the card is
  // exactly the Daily's own (the Leaderboard screen says when runs open)
  const board = services.board?.runsOpen() ? services.board : null;
  const dayLine = done
    ? t('ui.hub.dailyDone', { n: formatInt(ch.winAmber, locale) })
    : t('ui.hub.dailyLine', { modifier: modifier ? t(modifierNameKey(modifier)) : '', format: t(formatNameKey(ch.format)) });
  const foeName = foe ? opponentName(foe, content, t) : null;
  const rows: ChoiceRow<DailyDifficulty>[] = DAILY_DIFFICULTIES.map((x) => ({ value: x, name: t(DAILY_KEY[x]!), detail: tierLabel(ch.difficulties[x], t) }));
  return (
    <PlateFrame
      state="daily"
      swapKey="daily"
      aside={p.aside}
      ai
      portrait={
        foe ? (
          <Portrait generalId={foe.generalId} label={foeName ?? ''} />
        ) : (
          <span class="hub-plate__glyph is-daily">
            <CalendarIcon size={30} />
          </span>
        )
      }
      over={
        <>
          {foeName ? t('ui.hub.opponent') : t('ui.ai.general')}
          <TierPill tier={ch.difficulties[d]} testid="home-opponent-tier" />
        </>
      }
      name={foeName ?? t('ui.mode.daily.title')}
      choice={
        <div class="hub-plate__choice">
          <ChoiceChip
            title={t('ui.home.difficultyTitle')}
            value={d}
            display={t(DAILY_KEY[d]!)}
            chipText={t('ui.home.difficultyChip', { value: t(DAILY_KEY[d]!) })}
            rows={rows}
            onPick={(v) => services.setUiFlags(dailyDifficultyFlags(v))}
            testid="home-daily-difficulty"
          />
        </div>
      }
      line={
        board ? (
          <BoardDailyLine board={board} difficulty={d} dayLine={dayLine} />
        ) : (
          <span class="hub-plate__desc" data-testid="home-format-desc">
            {dayLine}
          </span>
        )
      }
      foot={board ? <BoardArmy board={board} /> : p.deck}
    />
  );
}

/**
 * Queue item 41, with the leaderboard on: whether this Daily counts (the switch, on by default) or why it is
 * practice, in one line under the difficulty.
 */
function BoardDailyLine(p: { board: BoardUi; difficulty: DailyDifficulty; dayLine: string }) {
  const { t, locale, router } = useUi();
  const [joining, setJoining] = useState(false);
  const st = p.board.state.value;
  void p.board.runs.value;
  const c = p.board.chance(p.difficulty);
  // the board opens over Home (Back returns here), as from the Result
  const openBoard = () => router.go({ id: 'leaderboard', difficulty: p.difficulty });
  // the Join sheet opens right here and stays open through its last step (the line under it changes once joined);
  // a finished join lands on the board
  const sheet = joining ? (
    <JoinSheet
      board={p.board}
      onClose={() => {
        setJoining(false);
        if (p.board.state.peek().joined) openBoard();
      }}
    />
  ) : null;
  const counts = boardCounts.value;
  if (c.kind === 'counts')
    return (
      <div class="hub-board" data-testid="home-board-line">
        {sheet}
        <Toggle label={t('ui.board.runCounts')} checked={counts} onChange={(v) => (boardCounts.value = v)} testid="home-board-counts" />
        <span class="hub-board__note">{chanceLine(c, counts, t, { locale })?.text}</span>
      </div>
    );
  if (c.kind === 'practice' && (c.why === 'notJoined' || c.why === 'under13'))
    return (
      <div class="hub-board" data-testid="home-board-line">
        {/* the day's own line; the Join button is the invitation (it was said twice) */}
        <span class="hub-board__note is-calm">{p.dayLine}</span>
        {c.why === 'notJoined' ? (
          <Button kind="secondary" size="s" testid="home-board-join" onClick={() => setJoining(true)}>
            {t('ui.board.join')}
          </Button>
        ) : null}
        {sheet}
      </div>
    );
  const line = chanceLine(c, counts, t, { locale, ...(st.full ? { resetsAt: st.full.resetsAt } : {}) });
  return (
    <div class="hub-board" data-testid="home-board-line">
      <span class="hub-board__note is-calm">{line?.text}</span>
      {c.kind === 'done' ? (
        <Button kind="secondary" size="s" testid="home-board-open" onClick={openBoard}>
          {t('ui.board.see')}
        </Button>
      ) : null}
      {sheet}
    </div>
  );
}

/** Today's army, which every Daily leads while the leaderboard is on (design 4.2). */
function BoardArmy(p: { board: BoardUi }) {
  const { t, content } = useUi();
  const army = p.board.today().army;
  if (!army) return null;
  const name = generalName(content, army, t);
  return (
    <span class="hub-board__army" data-testid="home-board-army">
      <GeneralPortrait generalId={army} size={28} label={name} />
      {t('ui.board.army', { general: name })}
    </span>
  );
}

/** P7: the last Skirmish setup, with Change (opens the setup, S2d). */
function SkirmishPlate(p: { aside?: boolean | undefined; onChange(): void; deck?: ComponentChildren }) {
  const { t, content, save, locale } = useUi();
  const k = skirmishSetup(save.value, content);
  if (!k) return null;
  const echo = k.generalId === 'echo';
  const g = echo ? undefined : content.generals.list[k.generalId as keyof typeof content.generals.list];
  const name = echo ? t('ui.mode.skirmish.echo') : g ? t(g.nameKey) : '';
  const tier = content.generals.difficulty.tiers[k.difficulty];
  return (
    <PlateFrame
      state="skirmish"
      swapKey="skirmish"
      aside={p.aside}
      ai
      portrait={<Portrait generalId={echo ? null : k.generalId} label={name} />}
      over={
        <>
          {t('ui.vs.mode.skirmish')}
          <TierPill tier={tier} testid="home-opponent-tier" />
        </>
      }
      name={name}
      choice={
        <div class="hub-sum">
          <span class="hub-sum__text" data-clip-check="">
            {t('ui.hub.skirmishLine', { difficulty: t(DIFFICULTY_NAME_KEYS[k.difficulty]), format: formatName(content, t, k.format) })}
          </span>
          <Button kind="secondary" size="s" testid="home-skirmish-change" onClick={p.onChange}>
            {t('ui.hub.change')}
          </Button>
        </div>
      }
      line={
        <span class="hub-plate__desc" data-testid="home-format-desc">
          {k.standardLevels
            ? t('ui.hub.skirmishStd', { n: content.arenas.ladder.standardLevel })
            : t('ui.mode.skirmish.reward', { n: formatInt(content.arenas.ladder.skirmishWinAmber, locale) })}
        </span>
      }
      foot={p.deck}
    />
  );
}
