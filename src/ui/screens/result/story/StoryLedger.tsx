/**
 * The war ledger on the Result (queue item 58 change 6, part b; behind MATCH_STORY_RELEASED): the recap's stats rows
 * give way to one ledger card, and a tap on it opens the whole ledger in the shared Sheet.
 *
 * - The card (`StoryRecap`): the two lines over time with the pennants, the turning point's coin and its line, and
 *   the three numbers. It plays when the recap is shown: the ink draws in from the left (transform only, under
 *   300 ms), each pennant pops up as the ink passes it, then the coin stamps onto its line.
 * - The ledger (`LedgerSheet`): the same chart at the sheet's width with its axis, legend and Siege tag, the turning
 *   point and the three numbers as sentences, the Siege crumble as a measured fact, idle gold and what each economy
 *   pick returned.
 *
 * Ruling (b) (`docs/feedback/match-story.md`): facts and the leader only, never a cause or a blame line.
 */
import { useMemo, useState } from 'preact/hooks';
import './story.css';
import { MATCH_STORY_TUNING } from '@/content/matchStory';
import { Sheet } from '../../../components/Modal';
import { SvgPennant } from '../../../components/SvgPennant';
import { formatClock, formatInt } from '../../../components/format';
import { useId } from '../../../components/Controls';
import { useKit } from '../../../components/kit';
import { ChevronIcon, ScrollIcon } from '../../../components/icons';
import { ledgerView, VIEW_H, VIEW_W, ZERO_Y, type LedgerStory, type LedgerView, type Who } from './model';

/** The two team colours (the HUD's: yours and theirs). */
export interface LedgerColors {
  me: string;
  foe: string;
}

const K = 'stakes.story';
/** The sheet's axis: the turning point's time keeps this far (% of the width) from the ends, and hides an end label within `AXIS_CLEAR`. */
const AXIS_EDGE = 4;
const AXIS_CLEAR = 10;

type T = (k: string, p?: Record<string, string | number>) => string;

/** A pennant's glyph: an evolve is an up chevron, a Last Stand a burst. */
function PennantGlyph(p: { kind: 'evolve' | 'lastStand' }) {
  return p.kind === 'evolve' ? (
    <path d="M8.4 9.6 11 6.9l2.6 2.7" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" />
  ) : (
    <path d="m11 5.2.9 2 2.1-.6-.9 2 1.6 1.3-2.1.3.2 2.1-1.8-1.2-1.8 1.2.2-2.1-2.1-.3 1.6-1.3-.9-2 2.1.6z" fill="#fff" />
  );
}

/** One pennant on its pole, as the lane flies them: yours from the top rail, theirs from the bottom rail. */
function Pennant(p: { kind: 'evolve' | 'lastStand'; who: Who; color: string; phase: number }) {
  // pole at x 3, cloth 16 x 11 from the top; theirs hangs from the bottom rail (the same drawing, mirrored)
  return (
    <svg class="ledger-pennant__art" viewBox="0 0 22 26" aria-hidden="true">
      <g transform={p.who === 'foe' ? 'translate(0 26) scale(1 -1)' : undefined}>
        <path d="M3 1.5v23" stroke="#2b2418" stroke-width="2.4" stroke-linecap="round" />
        <path d="M3 1.5v23" stroke="#c9b48a" stroke-width="1.1" stroke-linecap="round" />
        <SvgPennant x={3.6} y={2.2} w={16} h={11} notch={3.4} fill={p.color} stroke="#14110c" strokeWidth={1.2} fold="rgba(0,0,0,.22)" phase={p.phase} />
        <g transform={p.who === 'foe' ? 'translate(0 15.6) scale(1 -1)' : undefined}>
          <PennantGlyph kind={p.kind} />
        </g>
      </g>
    </svg>
  );
}

/** The two lines over time, the pennants, the Siege line, the crumble bands and the turning point's coin. */
export function LedgerChart(p: { view: LedgerView; colors: LedgerColors; size: 'card' | 'sheet'; play: boolean }) {
  const { t } = useKit();
  const id = useId('ledger');
  const v = p.view;
  const hatch = (who: Who) => `${id}-hatch-${who}`;
  return (
    <span class={`ledger-chart ledger-chart--${p.size}${p.play ? ' is-playing' : ''}`} data-testid={`ledger-chart-${p.size}`} aria-hidden="true">
      <span class="ledger-chart__plot">
        <svg class="ledger-chart__paper" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none">
          <defs>
            {(['me', 'foe'] as const).map((who) => (
              <pattern key={who} id={hatch(who)} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="14" height="14" fill={who === 'me' ? p.colors.me : p.colors.foe} opacity=".1" />
                <rect width="5" height="14" fill={who === 'me' ? p.colors.me : p.colors.foe} opacity=".3" />
              </pattern>
            ))}
          </defs>
          {/* the ledger's ruled lines and minute rules */}
          {[12.5, 25, 37.5, 62.5, 75, 87.5].map((y) => (
            <line key={y} class="ledger-chart__rule" x1="0" x2={VIEW_W} y1={y} y2={y} />
          ))}
          {v.minutes.map((x) => (
            <line key={x} class="ledger-chart__minute" x1={x * 10} x2={x * 10} y1="0" y2={VIEW_H} />
          ))}
          {v.crumble.map((c) => (
            <rect key={c.who} data-testid={`ledger-crumble-${c.who}`} x={c.fromPct * 10} width={VIEW_W - c.fromPct * 10} y={c.who === 'me' ? ZERO_Y : 0} height={ZERO_Y} fill={`url(#${hatch(c.who)})`} />
          ))}
          {v.siegePct !== null ? <line class="ledger-chart__siege" data-testid="ledger-siege" x1={v.siegePct * 10} x2={v.siegePct * 10} y1="0" y2={VIEW_H} /> : null}
          <line class="ledger-chart__zero" x1="0" x2={VIEW_W} y1={ZERO_Y} y2={ZERO_Y} />
        </svg>
        {/* the ink: revealed left to right by two counter-moving boxes (transform only) */}
        <span class="ledger-chart__ink">
          <span class="ledger-chart__inkIn">
            <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none">
              <defs>
                <clipPath id={`${id}-up`}>
                  <rect x="0" y="0" width={VIEW_W} height={ZERO_Y} />
                </clipPath>
                <clipPath id={`${id}-down`}>
                  <rect x="0" y={ZERO_Y} width={VIEW_W} height={ZERO_Y} />
                </clipPath>
              </defs>
              <path class="ledger-chart__area" d={v.army.area} fill={p.colors.me} clip-path={`url(#${id}-up)`} />
              <path class="ledger-chart__area" d={v.army.area} fill={p.colors.foe} clip-path={`url(#${id}-down)`} />
              <path class="ledger-chart__base" data-testid="ledger-base" d={v.base.line} />
              <path class="ledger-chart__army" data-testid="ledger-army" d={v.army.line} stroke={p.colors.me} clip-path={`url(#${id}-up)`} />
              <path class="ledger-chart__army" d={v.army.line} stroke={p.colors.foe} clip-path={`url(#${id}-down)`} />
            </svg>
          </span>
        </span>
        <span class="ledger-chart__side ledger-chart__side--me">
          <i style={{ background: p.colors.me }} />
          {t(`${K}.you`)}
        </span>
        <span class="ledger-chart__side ledger-chart__side--foe">
          <i style={{ background: p.colors.foe }} />
          {t(`${K}.them`)}
        </span>
        {v.pennants.map((m, i) => (
          <span
            key={`${m.who}-${m.kind}-${m.atMs}`}
            class={`ledger-pennant ledger-pennant--${m.who}`}
            data-testid="ledger-pennant"
            data-kind={m.kind}
            data-who={m.who}
            style={{ left: `${m.xPct}%`, '--ledger-at': m.xPct / 100 }}
          >
            <Pennant kind={m.kind} who={m.who} color={m.who === 'me' ? p.colors.me : p.colors.foe} phase={(i * 0.37) % 1} />
          </span>
        ))}
        {v.siegePct !== null && p.size === 'sheet' ? (
          <span class="ledger-chart__tag ledger-chart__tag--siege" style={{ left: `${v.siegePct}%`, '--ledger-at': v.siegePct / 100 }}>
            {t(`${K}.siege`)} {formatClock(v.siegeMs ?? 0)}
          </span>
        ) : null}
        {v.coin ? (
          <span class={`ledger-coin ledger-coin--${v.coin.who}`} data-testid="ledger-coin" style={{ left: `${v.coin.xPct}%`, top: `${v.coin.yPct}%` }}>
            <i class="ledger-coin__ring" />
            <i class="ledger-coin__face">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10.6" fill="#8c5a0c" />
                <circle cx="12" cy="11.4" r="10" fill="#f5c344" />
                <circle cx="12" cy="11.4" r="7.2" fill="none" stroke="#b77d16" stroke-width="1.4" stroke-dasharray="1.6 1.4" />
                <path d="m12 6.6 1.45 2.95 3.25.47-2.35 2.3.55 3.24L12 14.03l-2.9 1.53.55-3.24-2.35-2.3 3.25-.47z" fill="#b77d16" />
                <path d="M5.4 8.2a7.8 7.8 0 0 1 5-4.3" fill="none" stroke="#fff6cf" stroke-width="1.6" stroke-linecap="round" opacity=".85" />
              </svg>
            </i>
          </span>
        ) : null}
      </span>
      {p.size === 'sheet' ? (
        <span class="ledger-chart__axis">
          {/* the turning point's time stands under its coin; an end label it would cover steps aside */}
          <span class={v.coin && v.coin.xPct < AXIS_CLEAR ? 'is-hidden' : undefined}>{formatClock(0)}</span>
          {v.coin ? (
            <span class="ledger-chart__axisTurn" data-testid="ledger-axis-turn" style={{ left: `${Math.min(100 - AXIS_EDGE, Math.max(AXIS_EDGE, v.coin.xPct))}%` }}>
              {formatClock(v.coin.atMs)}
            </span>
          ) : null}
          <span class={v.coin && v.coin.xPct > 100 - AXIS_CLEAR ? 'is-hidden' : undefined}>{formatClock(v.durationMs)}</span>
        </span>
      ) : null}
    </span>
  );
}

/** The two lines' key: a two-tone area for the army lead, a dashed light line for the base lead. */
export function Legend(p: { colors: LedgerColors }) {
  const { t } = useKit();
  return (
    <span class="ledger-legend">
      <span class="ledger-legend__item">
        <i class="ledger-legend__army" style={{ '--me': p.colors.me, '--foe': p.colors.foe }} />
        {t(`${K}.army`)}
      </span>
      <span class="ledger-legend__item">
        <i class="ledger-legend__base" />
        {t(`${K}.base`)}
      </span>
    </span>
  );
}

function ageValue(t: T, v: LedgerView): string {
  const a = v.numbers.ageRace;
  return a.kind === 'ahead' || a.kind === 'behind' ? t(`${K}.num.${a.kind}`, { s: a.s }) : t(`${K}.num.${a.kind}`);
}

/** The turning point: the coin, its headline and the event that names it. */
function TurnLine(p: { view: LedgerView; size: 'card' | 'sheet' }) {
  const { t } = useKit();
  const c = p.view.coin;
  return (
    <span class={`ledger-turn ledger-turn--${p.size}${c ? '' : ' is-draw'}`} data-testid="ledger-turn">
      <span class="ledger-turn__label">{t(`${K}.turn`)}</span>
      <b class="ledger-turn__head" data-testid="ledger-turn-head">
        {c ? t(c.headKey, { time: formatClock(c.atMs) }) : t(p.view.headKey)}
      </b>
      {c?.moment ? (
        <span class="ledger-turn__moment" data-testid="ledger-turn-moment">
          {t(c.moment.key, { time: formatClock(c.moment.atMs) })}
        </span>
      ) : null}
    </span>
  );
}

/** The three numbers. */
function Numbers(p: { view: LedgerView }) {
  const { t, locale } = useKit();
  const n = p.view.numbers;
  const cells = [
    { id: 'armyLead', label: t(`${K}.num.armyLead`), value: formatClock(n.armyLead.mineMs), sub: t(`${K}.num.of`, { total: formatClock(n.armyLead.totalMs) }) },
    { id: 'ageRace', label: t(`${K}.num.ageRace`), value: ageValue(t, p.view), sub: '' },
    { id: 'trade', label: t(`${K}.num.trade`), value: `+${formatInt(n.trade.mine, locale)}`, sub: t(`${K}.num.vs`, { theirs: `+${formatInt(n.trade.theirs, locale)}` }) },
  ];
  return (
    <span class="ledger-nums" data-testid="ledger-numbers">
      {cells.map((c) => (
        <span key={c.id} class="ledger-nums__cell" data-testid={`ledger-num-${c.id}`}>
          <span class="ledger-nums__label">{c.label}</span>
          <span class="ledger-nums__value">
            <b>{c.value}</b>
            {c.sub ? <small>{c.sub}</small> : null}
          </span>
        </span>
      ))}
    </span>
  );
}

/**
 * The recap's war ledger card: it stands where the stats rows were (the meter test, A15.13: rows replaced, no new
 * step) and opens the whole ledger on a tap. `play` starts its draw-in once the recap is on screen.
 */
export function StoryRecap(p: { story: LedgerStory; colors: LedgerColors; play: boolean }) {
  const { t, sound } = useKit();
  const card = useMemo(() => ledgerView(p.story, { pennantGapPct: 7 }), [p.story]);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        class={`story-card${p.play ? ' is-playing' : ''}`}
        data-testid="story-card"
        aria-label={t(`${K}.open`)}
        aria-haspopup="dialog"
        onClick={(e) => {
          e.stopPropagation();
          sound?.('ui_click');
          setOpen(true);
        }}
        onAnimationStart={(e) => {
          // the coin's landing is heard (reduce motion fades it in, and keeps the sound)
          if ((e.target as Element | null)?.classList?.contains('ledger-coin__face')) sound?.('ui_stamp', { pitchBp: 9_000 });
        }}
      >
        <LedgerChart view={card} colors={p.colors} size="card" play={p.play} />
        <span class="story-card__row">
          <TurnLine view={card} size="card" />
          {/* what a tap does: the ledger opens */}
          <span class="story-card__more" aria-hidden="true">
            <ScrollIcon size={18} />
            <ChevronIcon size={14} />
          </span>
        </span>
        <Numbers view={card} />
      </button>
      {open ? <LedgerSheet story={p.story} colors={p.colors} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

/** The whole ledger, in the shared Sheet. */
export function LedgerSheet(p: { story: LedgerStory; colors: LedgerColors; onClose: () => void }) {
  const { t, locale } = useKit();
  const v = useMemo(() => ledgerView(p.story, { pennantGapPct: 4 }), [p.story]);
  const tune = MATCH_STORY_TUNING;
  const n = v.numbers;
  const a = n.ageRace;
  const fmtGold = (g: number) => formatInt(g, locale);
  return (
    <Sheet title={t(`${K}.title`)} onClose={p.onClose} testid="story-ledger" icon={<ScrollIcon size={24} />}>
      <section class="ledger-sheet__chart">
        <Legend colors={p.colors} />
        <LedgerChart view={v} colors={p.colors} size="sheet" play />
      </section>
      <section class="ledger-sheet__facts">
        <TurnLine view={v} size="sheet" />
        <ul class="ledger-sheet__lines" data-testid="ledger-lines">
          <li>{t(`${K}.line.armyLead`, { held: formatClock(n.armyLead.mineMs), total: formatClock(n.armyLead.totalMs) })}</li>
          <li>{a.kind === 'ahead' || a.kind === 'behind' ? t(`${K}.line.${a.kind}`, { s: a.s }) : t(`${K}.line.${a.kind}`)}</li>
          <li>{t(`${K}.line.trade`, { mine: fmtGold(n.trade.mine), theirs: fmtGold(n.trade.theirs) })}</li>
          {v.crumble.map((c) => (
            <li key={c.who} data-testid={`ledger-crumble-line-${c.who}`}>
              {t(`${K}.crumble.${c.who}`, { time: formatClock(c.startMs), share: c.sharePct })}
            </li>
          ))}
        </ul>
      </section>
      <section class="ledger-sheet__more" data-testid="ledger-idle">
        <h3 class="ledger-sheet__h">{t(`${K}.idle.title`)}</h3>
        <p class="ledger-sheet__p">
          {v.idle.ms > 0
            ? t(`${K}.idle.some`, { time: formatClock(v.idle.ms), gold: fmtGold(tune.idleGold), peak: fmtGold(v.idle.peakGold) })
            : t(`${K}.idle.none`, { gold: fmtGold(tune.idleGold), hold: Math.round(tune.idleHoldMs / 1000) })}
        </p>
      </section>
      <section class="ledger-sheet__more" data-testid="ledger-economy">
        <h3 class="ledger-sheet__h">{t(`${K}.economy.title`)}</h3>
        {v.economy.length === 0 ? (
          <p class="ledger-sheet__p">{t(`${K}.economy.none`)}</p>
        ) : (
          <ul class="ledger-econ">
            {v.economy.map((e) => (
              <li key={`${e.who}-${e.id}`} class={`ledger-econ__row ledger-econ__row--${e.who}`} data-testid="ledger-econ-row" data-who={e.who}>
                <span class="ledger-econ__who" style={{ background: e.who === 'me' ? p.colors.me : p.colors.foe }}>
                  {t(e.who === 'me' ? `${K}.you` : `${K}.them`)}
                </span>
                <span class="ledger-econ__name">{t(e.nameKey)}</span>
                <span class="ledger-econ__bar" aria-hidden="true">
                  <i class={`ledger-econ__fill${e.returned >= e.cost ? ' is-paid' : ''}`} style={{ '--ledger-w': e.returnedPct / 100 }} />
                  <i class="ledger-econ__cost" style={{ left: `${e.costPct}%` }} />
                </span>
                <span class="ledger-econ__text">{t(`${K}.economy.row`, { cost: fmtGold(e.cost), returned: fmtGold(e.returned) })}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Sheet>
  );
}
