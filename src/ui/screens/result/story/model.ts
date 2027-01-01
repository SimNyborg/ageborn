/**
 * The war ledger's card model (queue item 58 change 6, part b; `docs/design-history/item58-strategic-depth.md` 3.3
 * change 6): turns the match story the battle recorded (`src/app/matchStory.ts`, part a) into what the Result's
 * ledger card draws, from the player's own seat. Pure, so it is unit-tested without a DOM.
 *
 * - Two lines over time on one zero line, "you ahead" above it: the army value lead (trained troops on the lane) and
 *   the base health lead. Each is scaled to its own peak, so a small lead in a quiet match still reads.
 * - Pennants for both sides' evolves and Last Stands (yours on the top rail, theirs on the bottom rail), a line where
 *   Siege began, and a band from where the Siege crumble first took a base.
 * - The turning point (a stamped coin on the line it belongs to), its headline and the event that names it.
 * - Three numbers: the army lead held, the age race, gold from trades.
 * - Behind a tap: the crumble as a measured fact, idle gold and what each economy pick returned.
 *
 * Ruling (b) of `docs/feedback/match-story.md`: the ledger shows facts and the leader, never a cause or blame line.
 * The UI layer may not import `src/app`, so `LedgerStory` names the part of `MatchStory` the card reads; the app passes
 * the recorder's `MatchStory` as it is (it is assignable to this type).
 */
import type { Side } from '@/contracts';

/** The part of the match story (`MatchStory`, `src/app/matchStory.ts`) the ledger reads. */
export interface LedgerStory {
  /** The seat the story was recorded from: the player. */
  readonly side: Side;
  readonly winner: Side | null;
  readonly durationMs: number;
  /** Per sample: side 0's army value minus side 1's (whole gold). */
  readonly armyLead: readonly number[];
  /** Per sample: side 0's base HP minus side 1's (bp of max). */
  readonly baseGap: readonly number[];
  readonly sampleMs: number;
  /** When each sample was taken (ms). Without it the samples are taken to be `sampleMs` apart from `sampleMs`. */
  readonly frameMs?: readonly number[];
  readonly markers: readonly { readonly kind: string; readonly side: Side | null; readonly atMs: number }[];
  readonly armyLeadMs: readonly [number, number];
  /** Side 1's mean evolve time minus side 0's (ms); null when no age was raced by both. */
  readonly evolveGapMs: number | null;
  readonly tradeGold: readonly [number, number];
  readonly turningPoint: {
    readonly atMs: number;
    readonly leader: Side;
    readonly by: 'army' | 'base';
    readonly decisiveMs: number;
    readonly moment: LedgerMoment;
  } | null;
  readonly idle: { readonly ms: number; readonly peakGold: number };
  readonly economy: readonly { readonly id: string; readonly side: Side; readonly cost: number; readonly returned: number; readonly fromMs: number | null }[];
  readonly rope: readonly [LedgerRope | null, LedgerRope | null];
}

export type LedgerMoment =
  | { readonly kind: 'none' }
  | { readonly kind: 'lastStand' | 'rope' | 'fight' | 'power' | 'evolve' | 'wave'; readonly side: Side; readonly atMs: number };

export interface LedgerRope {
  readonly startMs: number;
  readonly damageBp: number;
  readonly shareBp: number;
}

/** Whose a thing is, from the player's seat. */
export type Who = 'me' | 'foe';

/** The chart's own coordinates: x 0..1000 over the match, y 0..100 with the zero line at 50 ("you ahead" above). */
export const VIEW_W = 1000;
export const VIEW_H = 100;
export const ZERO_Y = 50;
/** How far a line may swing from the zero line (view units), leaving room for the stroke. */
const SWING = 43;
/** The smallest peak a line is scaled to, so a near-even match does not look like a landslide. */
const ARMY_FLOOR = 200;
const BASE_FLOOR_BP = 2_000;

export interface LedgerPennant {
  kind: 'evolve' | 'lastStand';
  who: Who;
  atMs: number;
  /** Where it stands along the match (0..100), after nudging apart pennants that would overlap. */
  xPct: number;
}

export interface LedgerCoin {
  atMs: number;
  xPct: number;
  /** On the line it belongs to (0..100 from the top). */
  yPct: number;
  /** The headline: an i18n key with `{time}`. */
  headKey: string;
  /** The event that names it (an i18n key with `{time}`, and its time), or null. */
  moment: { key: string; atMs: number } | null;
  who: Who;
}

export interface LedgerEconomyRow {
  id: string;
  /** The i18n key of its name. */
  nameKey: string;
  who: Who;
  cost: number;
  returned: number;
  /** Bars on one scale (0..100): what it returned, and where its price sits. */
  returnedPct: number;
  costPct: number;
}

export type AgeRace = { kind: 'ahead' | 'behind'; s: number } | { kind: 'level' | 'none' };

export interface LedgerView {
  durationMs: number;
  army: { line: string; area: string };
  base: { line: string };
  /** Minute rules (0..100 along the match). */
  minutes: number[];
  pennants: LedgerPennant[];
  /** Where Siege began (0..100), or null. */
  siegePct: number | null;
  siegeMs: number | null;
  /** The crumble against each base, as a band from where it began (0..100) to the end. */
  crumble: { who: Who; fromPct: number; startMs: number; sharePct: number }[];
  /** The draw (no winner) has no turning point. */
  coin: LedgerCoin | null;
  headKey: string;
  numbers: {
    armyLead: { mineMs: number; totalMs: number };
    ageRace: AgeRace;
    trade: { mine: number; theirs: number };
  };
  idle: { ms: number; peakGold: number };
  economy: LedgerEconomyRow[];
}

const r1 = (x: number): number => Math.round(x * 10) / 10;
const f1 = (x: number): string => r1(x).toString();

function whoOf(me: Side, s: Side): Who {
  return s === me ? 'me' : 'foe';
}

/** The time of each sample (ms): `frameMs` when it matches, else `sampleMs` apart; the last sample is the end. */
export function sampleTimes(story: Pick<LedgerStory, 'armyLead' | 'frameMs' | 'sampleMs' | 'durationMs'>): number[] {
  const n = story.armyLead.length;
  const fm = story.frameMs;
  const out = fm && fm.length === n ? [...fm] : story.armyLead.map((_, i) => (i + 1) * story.sampleMs);
  for (let i = 0; i < out.length; i++) out[i] = Math.min(Math.max(0, out[i]!), story.durationMs);
  if (n > 0) out[n - 1] = story.durationMs;
  return out;
}

/** x in view units for a time in the match. */
export function xOf(atMs: number, durationMs: number): number {
  if (durationMs <= 0) return 0;
  return (Math.min(Math.max(0, atMs), durationMs) / durationMs) * VIEW_W;
}

/** One line's points (view units) from the player's seat: the match starts even at 0. */
function points(values: readonly number[], times: readonly number[], durationMs: number, sign: number, floor: number): [number, number][] {
  let peak = floor;
  for (const v of values) peak = Math.max(peak, Math.abs(v));
  const pts: [number, number][] = [[0, ZERO_Y]];
  values.forEach((v, i) => pts.push([xOf(times[i] ?? durationMs, durationMs), ZERO_Y - ((v * sign) / peak) * SWING]));
  return pts;
}

function linePath(pts: readonly [number, number][]): string {
  return pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${f1(x)} ${f1(y)}`).join(' ');
}

function areaPath(pts: readonly [number, number][]): string {
  if (pts.length === 0) return '';
  const last = pts[pts.length - 1]!;
  return `${linePath(pts)} L${f1(last[0])} ${ZERO_Y} L0 ${ZERO_Y}Z`;
}

/** The line's height (view units) at x, between its points. */
export function yAt(pts: readonly [number, number][], x: number): number {
  if (pts.length === 0) return ZERO_Y;
  let prev = pts[0]!;
  for (const p of pts) {
    if (p[0] >= x) {
      if (p[0] === prev[0]) return p[1];
      const k = (x - prev[0]) / (p[0] - prev[0]);
      return prev[1] + (p[1] - prev[1]) * k;
    }
    prev = p;
  }
  return prev[1];
}

/** Pennants on one rail pushed apart (left to right) so none sits closer than `gap` to the one before it. */
export function spread<T extends { xPct: number }>(items: T[], gap: number): T[] {
  const out = [...items].sort((a, b) => a.xPct - b.xPct).map((x) => ({ ...x }));
  for (let i = 1; i < out.length; i++) {
    const min = out[i - 1]!.xPct + gap;
    if (out[i]!.xPct < min) out[i]!.xPct = r1(min);
  }
  // a pennant pushed past the end pulls the rail back in from the right
  const over = out.length > 0 ? out[out.length - 1]!.xPct - 100 : 0;
  if (over > 0) {
    out[out.length - 1]!.xPct = 100;
    for (let i = out.length - 2; i >= 0; i--) out[i]!.xPct = r1(Math.min(out[i]!.xPct, out[i + 1]!.xPct - gap));
  }
  return out;
}

/** The i18n key of an economy pick's name: a War Council research pick, or the Mint. */
export function economyNameKey(id: string): string {
  return id === 'mint' ? 'fort.kind.mint' : `research.${id}.name`;
}

const K = 'stakes.story';

/** The headline of the turning point (`{time}`), or the draw's line. */
export function headKeyOf(tp: LedgerStory['turningPoint'], me: Side): string {
  if (!tp) return `${K}.tp.draw`;
  return `${K}.tp.${tp.by}.${whoOf(me, tp.leader)}`;
}

/** The event that names the turning point: its key (`{time}`) and time, or null for none. */
export function momentOf(m: LedgerMoment, me: Side): { key: string; atMs: number } | null {
  if (m.kind === 'none') return null;
  return { key: `${K}.moment.${m.kind}.${whoOf(me, m.side)}`, atMs: m.atMs };
}

export function ageRaceOf(evolveGapMs: number | null, me: Side): AgeRace {
  if (evolveGapMs === null) return { kind: 'none' };
  // the gap is side 1's mean evolve time minus side 0's: positive means side 0 evolved first
  const mine = me === 0 ? evolveGapMs : -evolveGapMs;
  const s = Math.round(Math.abs(mine) / 1000);
  if (s === 0) return { kind: 'level' };
  return { kind: mine > 0 ? 'ahead' : 'behind', s };
}

export interface LedgerOptions {
  /** The least distance between two pennants on one rail (0..100 of the width). */
  pennantGapPct?: number;
}

export function ledgerView(story: LedgerStory, o: LedgerOptions = {}): LedgerView {
  const me = story.side;
  const sign = me === 0 ? 1 : -1;
  const dur = Math.max(1, story.durationMs);
  const times = sampleTimes(story);
  const armyPts = points(story.armyLead, times, dur, sign, ARMY_FLOOR);
  const basePts = points(story.baseGap, times, dur, sign, BASE_FLOOR_BP);
  const pct = (atMs: number): number => r1(xOf(atMs, dur) / (VIEW_W / 100));

  const minutes: number[] = [];
  const whole = Math.floor((dur - 1) / 60_000);
  const step = Math.max(1, Math.ceil(whole / 12));
  for (let m = step; m <= whole; m += step) minutes.push(pct(m * 60_000));

  const gap = o.pennantGapPct ?? 5;
  const raw: LedgerPennant[] = [];
  let siegeMs: number | null = null;
  for (const m of story.markers) {
    if ((m.kind === 'evolve' || m.kind === 'lastStand') && m.side !== null) raw.push({ kind: m.kind, who: whoOf(me, m.side), atMs: m.atMs, xPct: pct(m.atMs) });
    else if (m.kind === 'siege' && siegeMs === null) siegeMs = m.atMs;
  }
  const pennants = [...spread(raw.filter((p) => p.who === 'me'), gap), ...spread(raw.filter((p) => p.who === 'foe'), gap)];

  const crumble: LedgerView['crumble'] = [];
  story.rope.forEach((r, s) => {
    if (r) crumble.push({ who: whoOf(me, s as Side), fromPct: pct(r.startMs), startMs: r.startMs, sharePct: Math.round(r.shareBp / 100) });
  });

  const tp = story.turningPoint;
  let coin: LedgerCoin | null = null;
  if (tp) {
    const x = xOf(tp.atMs, dur);
    const y = yAt(tp.by === 'army' ? armyPts : basePts, x);
    coin = { atMs: tp.atMs, xPct: pct(tp.atMs), yPct: r1(y), headKey: headKeyOf(tp, me), moment: momentOf(tp.moment, me), who: whoOf(me, tp.leader) };
  }

  const rows = story.economy.map((e) => ({ ...e, who: whoOf(me, e.side) }));
  rows.sort((a, b) => (a.who === b.who ? (a.fromMs ?? Infinity) - (b.fromMs ?? Infinity) : a.who === 'me' ? -1 : 1));
  let top = 1;
  for (const e of rows) top = Math.max(top, e.cost, e.returned);
  const economy = rows.map((e) => ({
    id: e.id,
    nameKey: economyNameKey(e.id),
    who: e.who,
    cost: e.cost,
    returned: e.returned,
    returnedPct: r1((e.returned / top) * 100),
    costPct: r1((e.cost / top) * 100),
  }));

  return {
    durationMs: story.durationMs,
    army: { line: linePath(armyPts), area: areaPath(armyPts) },
    base: { line: linePath(basePts) },
    minutes,
    pennants,
    siegePct: siegeMs === null ? null : pct(siegeMs),
    siegeMs,
    crumble,
    coin,
    headKey: headKeyOf(tp, me),
    numbers: {
      armyLead: { mineMs: story.armyLeadMs[me], totalMs: story.durationMs },
      ageRace: ageRaceOf(story.evolveGapMs, me),
      trade: { mine: story.tradeGold[me], theirs: story.tradeGold[(1 - me) as Side] },
    },
    idle: { ms: story.idle.ms, peakGold: story.idle.peakGold },
    economy,
  };
}
