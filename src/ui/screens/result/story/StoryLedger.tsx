/**
 * The war's ledger on the Result (queue item 58 change 6, part b; behind MATCH_STORY_RELEASED): the recap's stats rows
 * give way to one page of the ledger, and a tap opens the whole ledger in the shared Sheet.
 *
 * - The card (`StoryRecap`, review round 1): the headline, one inked line over the lane between the two bases (your
 *   ink above the lane, theirs below), pale bands for your ages, the pennants, the turning point's coin and one short
 *   line (the age race). It plays when the recap is shown: the ink draws in from your base (transform only, under
 *   300 ms), each pennant pops up as the ink passes it, then the coin stamps onto its line.
 * - The ledger (`LedgerSheet`): the same page at the sheet's width with the base line, the Siege line and crumble,
 *   the axis, the turning point and its event, the numbers as sentences, idle gold and what each economy pick returned.
 *
 * Ruling (b) (`docs/feedback/match-story.md`): facts and the leader only, never a cause or a blame line.
 */
import { useMemo, useState } from 'preact/hooks';
import './story.css';
import type { AgeId } from '@/contracts';
import { MATCH_STORY_TUNING } from '@/content/matchStory';
import { Sheet } from '../../../components/Modal';
import { SvgPennant } from '../../../components/SvgPennant';
import { formatClock, formatInt } from '../../../components/format';
import { useId } from '../../../components/Controls';
import { useKit } from '../../../components/kit';
import { AgeGlyph, ChevronIcon, ScrollIcon } from '../../../components/icons';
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
/** An age band shows its glyph only when it is at least this wide (% of the match). */
const BAND_GLYPH = 12;
/** The Siege tag sits left of its line in the last part of the match, so it is never cut at the right edge. */
const SIEGE_FLIP = 80;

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
  return (
    <svg class="ledger-pennant__art" viewBox="0 0 22 26" aria-hidden="true">
      <g transform={p.who === 'foe' ? 'translate(0 26) scale(1 -1)' : undefined}>
        <path d="M3 1.5v23" stroke="#2b2418" stroke-width="2.2" stroke-linecap="round" />
        <SvgPennant x={3.6} y={2.2} w={16} h={11} notch={3.4} fill={p.color} stroke="#2b2418" strokeWidth={1.2} fold="rgba(0,0,0,.22)" phase={p.phase} />
        <g transform={p.who === 'foe' ? 'translate(0 15.6) scale(1 -1)' : undefined}>
          <PennantGlyph kind={p.kind} />
        </g>
      </g>
    </svg>
  );
}

/** A base at an end of the lane, as the minimap draws it: the age medallion inside a ring in the side's colour. */
function BaseCap(p: { who: Who; age: AgeId | null; color: string }) {
  return (
    <span class={`ledger-base ledger-base--${p.who}`} style={{ '--team': p.color }} data-testid={`ledger-base-${p.who}`}>
      <span class="ledger-base__core">{p.age ? <AgeGlyph age={p.age} size={14} /> : null}</span>
    </span>
  );
}

/** The stamped gold coin (the chart's turning point). */
function CoinFace() {
  return (
    <svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10.6" fill="#8c5a0c" />
      <circle cx="12" cy="11.4" r="10" fill="#f5c344" />
      <circle cx="12" cy="11.4" r="7.2" fill="none" stroke="#b77d16" stroke-width="1.4" stroke-dasharray="1.6 1.4" />
      <path d="m12 6.6 1.45 2.95 3.25.47-2.35 2.3.55 3.24L12 14.03l-2.9 1.53.55-3.24-2.35-2.3 3.25-.47z" fill="#b77d16" />
      <path d="M5.4 8.2a7.8 7.8 0 0 1 5-4.3" fill="none" stroke="#fff6cf" stroke-width="1.6" stroke-linecap="round" opacity=".85" />
    </svg>
  );
}

/** The ledger page's chart: your age bands, the lane between the bases, the ink, the pennants and the coin. */
export function LedgerChart(p: { view: LedgerView; colors: LedgerColors; size: 'card' | 'sheet'; play: boolean }) {
  const { t } = useKit();
  const id = useId('ledger');
  const v = p.view;
  const sheet = p.size === 'sheet';
  return (
    <span class={`ledger-chart ledger-chart--${p.size}${p.play ? ' is-playing' : ''}`} data-testid={`ledger-chart-${p.size}`} aria-hidden="true">
      <span class="ledger-chart__field">
        <span class="ledger-chart__lane" />
        <BaseCap who="me" age={v.baseAges.me} color={p.colors.me} />
        <BaseCap who="foe" age={v.baseAges.foe} color={p.colors.foe} />
        <span class="ledger-chart__plot">
          {v.ageBands.map((b, i) => (
            <span key={`${b.age}-${b.fromPct}`} class={`ledger-band${i % 2 ? ' is-odd' : ''}`} data-testid="ledger-band" style={{ left: `${b.fromPct}%`, width: `${b.toPct - b.fromPct}%` }}>
              {b.toPct - b.fromPct >= BAND_GLYPH ? <AgeGlyph age={b.age} size={sheet ? 16 : 12} /> : null}
            </span>
          ))}
          {sheet ? (
            <svg class="ledger-chart__under" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none">
              <defs>
                {(['me', 'foe'] as const).map((who) => (
                  <pattern key={who} id={`${id}-hatch-${who}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                    <rect width="4" height="12" fill={who === 'me' ? p.colors.me : p.colors.foe} opacity=".28" />
                  </pattern>
                ))}
              </defs>
              {v.crumble.map((c) => (
                <rect key={c.who} data-testid={`ledger-crumble-${c.who}`} x={c.fromPct * 10} width={VIEW_W - c.fromPct * 10} y={c.who === 'me' ? ZERO_Y : 0} height={ZERO_Y} fill={`url(#${id}-hatch-${c.who})`} />
              ))}
              {v.siegePct !== null ? <line class="ledger-chart__siege" data-testid="ledger-siege" x1={v.siegePct * 10} x2={v.siegePct * 10} y1="0" y2={VIEW_H} /> : null}
            </svg>
          ) : null}
          {/* the ink: revealed from your base by two counter-moving boxes (transform only) */}
          <span class="ledger-chart__ink">
            <span class="ledger-chart__inkIn">
              <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none">
                <defs>
                  <clipPath id={`${id}-up`}>
                    <rect x="0" y="-20" width={VIEW_W} height={ZERO_Y + 20} />
                  </clipPath>
                  <clipPath id={`${id}-down`}>
                    <rect x="0" y={ZERO_Y} width={VIEW_W} height={ZERO_Y + 20} />
                  </clipPath>
                </defs>
                {sheet ? <path class="ledger-chart__base" data-testid="ledger-base-line" d={v.base} /> : null}
                <path class="ledger-chart__bleed" d={v.army} />
                <path class="ledger-chart__army" data-testid="ledger-army" d={v.army} stroke={p.colors.me} clip-path={`url(#${id}-up)`} />
                <path class="ledger-chart__army" d={v.army} stroke={p.colors.foe} clip-path={`url(#${id}-down)`} />
              </svg>
            </span>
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
          {sheet && v.siegePct !== null ? (
            <span class={`ledger-chart__tag${v.siegePct > SIEGE_FLIP ? ' is-left' : ''}`} data-testid="ledger-siege-tag" style={{ left: `${v.siegePct}%`, '--ledger-at': v.siegePct / 100 }}>
              {t(`${K}.siege`)} {formatClock(v.siegeMs ?? 0)}
            </span>
          ) : null}
          {v.coin ? (
            <span class="ledger-coin" data-testid="ledger-coin" style={{ left: `${v.coin.xPct}%`, top: `${v.coin.yPct}%` }}>
              <i class="ledger-coin__ring" />
              <i class="ledger-coin__face">
                <CoinFace />
              </i>
            </span>
          ) : null}
        </span>
      </span>
      {sheet ? (
        <span class="ledger-chart__axis">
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

function headline(t: (k: string, p?: Record<string, string | number>) => string, v: LedgerView): string {
  return v.head.atMs !== null ? t(v.head.key, { time: formatClock(v.head.atMs) }) : t(v.head.key);
}

/**
 * The recap's page of the ledger: it stands where the stats rows were (the meter test, A15.13: rows replaced, no new
 * step) and opens the whole ledger on a tap. `play` starts its draw-in once the recap is on screen.
 */
export function StoryRecap(p: { story: LedgerStory; colors: LedgerColors; play: boolean }) {
  const { t, sound } = useKit();
  const v = useMemo(() => ledgerView(p.story, { pennantGapPct: 7 }), [p.story]);
  const [open, setOpen] = useState(false);
  const hint = useId('ledger-hint');
  const a = v.numbers.ageRace;
  const note = v.noteKey ? t(v.noteKey, a.kind === 'ahead' || a.kind === 'behind' ? { s: a.s } : {}) : null;
  return (
    <>
      <button
        type="button"
        class={`story-card${p.play ? ' is-playing' : ''}`}
        data-testid="story-card"
        aria-describedby={hint}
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
        <span class="story-card__head">
          <b class="story-card__title" data-testid="ledger-turn-head">
            {headline(t, v)}
          </b>
          <span class="story-card__more" aria-hidden="true">
            <ScrollIcon size={18} />
            <ChevronIcon size={14} />
          </span>
        </span>
        <LedgerChart view={v} colors={p.colors} size="card" play={p.play} />
        {note ? (
          <span class="story-card__note" data-testid="ledger-note">
            {note}
          </span>
        ) : null}
        <span class="story-card__hint" id={hint}>
          {t(`${K}.open`)}
        </span>
      </button>
      {open ? <LedgerSheet story={p.story} colors={p.colors} onClose={() => setOpen(false)} /> : null}
    </>
  );
}

/** The sheet's key: your ink and theirs for the army lead, a dashed line for the base lead. */
function Legend(p: { colors: LedgerColors }) {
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

/** The whole ledger, in the shared Sheet. */
export function LedgerSheet(p: { story: LedgerStory; colors: LedgerColors; onClose: () => void }) {
  const { t, locale } = useKit();
  const v = useMemo(() => ledgerView(p.story, { pennantGapPct: 4 }), [p.story]);
  const tune = MATCH_STORY_TUNING;
  const n = v.numbers;
  const a = n.ageRace;
  const fmtGold = (g: number) => formatInt(g, locale);
  const army = n.armyAhead;
  const armyLine =
    army.mineMs > 0
      ? t(`${K}.line.army.me`, { held: formatClock(army.mineMs), total: formatClock(army.totalMs) })
      : army.theirsMs > 0
        ? t(`${K}.line.army.foe`, { held: formatClock(army.theirsMs), total: formatClock(army.totalMs) })
        : t(`${K}.line.army.none`);
  return (
    <Sheet title={t(`${K}.title`)} onClose={p.onClose} testid="story-ledger" icon={<ScrollIcon size={24} />}>
      <section class="ledger-page">
        <Legend colors={p.colors} />
        <LedgerChart view={v} colors={p.colors} size="sheet" play />
      </section>
      <section class="ledger-sheet__facts">
        <div class="ledger-sheet__turn" data-testid="ledger-turn">
          <span class="ledger-sheet__label">{t(`${K}.turn`)}</span>
          <b class="ledger-sheet__head">{headline(t, v)}</b>
          {v.coin?.moment ? (
            <span class="ledger-sheet__moment" data-testid="ledger-turn-moment">
              {t(v.coin.moment.key, { time: formatClock(v.coin.moment.atMs) })}
            </span>
          ) : null}
        </div>
        <ul class="ledger-sheet__lines" data-testid="ledger-lines">
          {v.level ? <li data-testid="ledger-line-level">{t(`${K}.line.level.${v.level.who}`, { time: formatClock(v.level.atMs) })}</li> : null}
          <li data-testid="ledger-line-army">{armyLine}</li>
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
              <li key={`${e.who}-${e.id}`} class="ledger-econ__row" data-testid="ledger-econ-row" data-who={e.who}>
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
