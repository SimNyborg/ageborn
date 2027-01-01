/**
 * The war ledger's model (queue item 58 change 6, part b; `docs/design-history/item58-strategic-depth.md` 3.3 change 6):
 * turns the match story the battle recorded (`src/app/matchStory.ts`, part a) into what the Result draws, from the
 * player's own seat. Pure, so it is unit-tested without a DOM.
 *
 * The card says little (review round 1, finding 2): one headline, one inked line over the lane (the army lead, "you
 * ahead" above it), the pennants, the turning point's coin and at most one short line (the age race). The sheet adds
 * the base line, the event that names the turning point, the numbers as sentences, the Siege crumble as a measured
 * fact, idle gold and what each economy pick returned.
 *
 * The line and the words agree (finding 3): the line is `armyShown`, which lies on the lane while neither army leads
 * by the lead rule, and "Your army led for ..." is the time the line spends on your side (`armyAheadMs`).
 *
 * Ruling (b) of `docs/feedback/match-story.md`: the ledger shows facts and the leader, never a cause or blame line.
 * The UI layer may not import `src/app`, so `LedgerStory` names the part of `MatchStory` the ledger reads; the app
 * passes the recorder's `MatchStory` as it is (it is assignable to this type).
 */
import type { AgeId, Side } from '@/contracts';

/** The part of the match story (`MatchStory`, `src/app/matchStory.ts`) the ledger reads. */
export interface LedgerStory {
  /** The seat the story was recorded from: the player. */
  readonly side: Side;
  readonly winner: Side | null;
  readonly durationMs: number;
  /** Per sample: side 0's army value minus side 1's (whole gold). */
  readonly armyLead: readonly number[];
  /** The same, 0 while neither army leads by the lead rule (what the ledger draws). Falls back to `armyLead`. */
  readonly armyShown?: readonly number[];
  /** How long each side's army led by that rule (ms). */
  readonly armyAheadMs?: readonly [number, number];
  /** Per sample: side 0's base HP minus side 1's (bp of max). */
  readonly baseGap: readonly number[];
  readonly sampleMs: number;
  /** When each sample was taken (ms). Without it the samples are taken to be `sampleMs` apart from `sampleMs`. */
  readonly frameMs?: readonly number[];
  readonly markers: readonly { readonly kind: string; readonly side: Side | null; readonly atMs: number }[];
  /** Each side's ages: the starting age at 0, then each evolve. */
  readonly ageSteps?: readonly [readonly { readonly atMs: number; readonly age: AgeId }[], readonly { readonly atMs: number; readonly age: AgeId }[]];
  /** Side 1's mean evolve time minus side 0's (ms); null when no age was raced by both. */
  readonly evolveGapMs: number | null;
  readonly tradeGold: readonly [number, number];
  readonly turningPoint: {
    readonly atMs: number;
    readonly leader: Side;
    readonly by: 'army' | 'base' | 'comeback';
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

/** The chart's own coordinates: x 0..1000 over the match, y 0..100 with the lane at 50 ("you ahead" above). */
export const VIEW_W = 1000;
export const VIEW_H = 100;
export const ZERO_Y = 50;
/** How far a line may swing from the lane (view units), leaving room for the stroke and the pennants. */
const SWING = 40;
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
  /** On the army line for an army-lead change, on the lane for a base turn (0..100 from the top). */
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

/** One of the player's ages as a band along the match. */
export interface LedgerAgeBand {
  age: AgeId;
  fromPct: number;
  toPct: number;
}

export interface LedgerView {
  durationMs: number;
  /** The army line (view units), and its points for tests. */
  army: string;
  armyPts: [number, number][];
  /** The base line (the sheet's second line). */
  base: string;
  /** The player's ages as pale bands behind the line. */
  ageBands: LedgerAgeBand[];
  /** Each side's last age (the bases' medallions at the lane's ends); null when unknown. */
  baseAges: { me: AgeId | null; foe: AgeId | null };
  pennants: LedgerPennant[];
  /** Where Siege began (0..100), or null. */
  siegePct: number | null;
  siegeMs: number | null;
  /** The crumble against each base, from where it began (0..100) to the end. */
  crumble: { who: Who; fromPct: number; startMs: number; sharePct: number }[];
  /** The draw (no winner) has no turning point. */
  coin: LedgerCoin | null;
  headKey: string;
  /** The card's one short line (the age race), or null when no age was raced by both. */
  noteKey: string | null;
  numbers: {
    /** The time each army led by the lead rule: the time the drawn line spends on each side. */
    armyAhead: { mineMs: number; theirsMs: number; totalMs: number };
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
  values.forEach((v, i) => pts.push([r1(xOf(times[i] ?? durationMs, durationMs)), r1(ZERO_Y - ((v * sign) / peak) * SWING)]));
  return pts;
}

function linePath(pts: readonly [number, number][]): string {
  return pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${f1(x)} ${f1(y)}`).join(' ');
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

/**
 * The time (ms) a drawn line spends above the lane (y < `ZERO_Y`), counting each stretch between samples by its end
 * sample, as the recorder counts `armyAheadMs`.
 */
export function timeAbove(pts: readonly [number, number][], durationMs: number): number {
  let ms = 0;
  for (let i = 1; i < pts.length; i++) if (pts[i]![1] < ZERO_Y) ms += ((pts[i]![0] - pts[i - 1]![0]) / VIEW_W) * durationMs;
  return Math.round(ms);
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

/** The player's ages as bands along the match (sorted, each to the next evolve or the end). */
export function ageBandsOf(steps: readonly { atMs: number; age: AgeId }[] | undefined, durationMs: number): LedgerAgeBand[] {
  if (!steps || steps.length === 0 || durationMs <= 0) return [];
  const s = [...steps].sort((a, b) => a.atMs - b.atMs);
  return s.map((x, i) => ({ age: x.age, fromPct: r1((Math.max(0, x.atMs) / durationMs) * 100), toPct: r1((Math.min(durationMs, s[i + 1]?.atMs ?? durationMs) / durationMs) * 100) })).filter((b) => b.toPct > b.fromPct);
}

export interface LedgerOptions {
  /** The least distance between two pennants on one rail (0..100 of the width). */
  pennantGapPct?: number;
}

export function ledgerView(story: LedgerStory, o: LedgerOptions = {}): LedgerView {
  const me = story.side;
  const foe = (1 - me) as Side;
  const sign = me === 0 ? 1 : -1;
  const dur = Math.max(1, story.durationMs);
  const times = sampleTimes(story);
  const shown = story.armyShown && story.armyShown.length === story.armyLead.length ? story.armyShown : story.armyLead;
  const armyPts = points(shown, times, dur, sign, ARMY_FLOOR);
  const basePts = points(story.baseGap, times, dur, sign, BASE_FLOOR_BP);
  const pct = (atMs: number): number => r1(xOf(atMs, dur) / (VIEW_W / 100));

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
    // an army-lead change sits on the army line; a base turn (a comeback, or no army change) on the lane
    const y = tp.by === 'army' ? yAt(armyPts, xOf(tp.atMs, dur)) : ZERO_Y;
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

  // the recorder's count; without it (older stories), read the time off the drawn line itself
  const mirrored = armyPts.map(([x, y]) => [x, 2 * ZERO_Y - y] as [number, number]);
  const mineMs = story.armyAheadMs ? story.armyAheadMs[me] : timeAbove(armyPts, dur);
  const theirsMs = story.armyAheadMs ? story.armyAheadMs[foe] : timeAbove(mirrored, dur);
  const ageRace = ageRaceOf(story.evolveGapMs, me);
  const steps = story.ageSteps;
  const last = (s: readonly { atMs: number; age: AgeId }[] | undefined): AgeId | null => (s && s.length ? [...s].sort((a, b) => a.atMs - b.atMs)[s.length - 1]!.age : null);

  return {
    durationMs: story.durationMs,
    army: linePath(armyPts),
    armyPts,
    base: linePath(basePts),
    ageBands: ageBandsOf(steps?.[me], story.durationMs),
    baseAges: { me: last(steps?.[me]), foe: last(steps?.[foe]) },
    pennants,
    siegePct: siegeMs === null ? null : pct(siegeMs),
    siegeMs,
    crumble,
    coin,
    headKey: headKeyOf(tp, me),
    noteKey: ageRace.kind === 'none' ? null : `${K}.note.${ageRace.kind}`,
    numbers: {
      armyAhead: { mineMs, theirsMs, totalMs: story.durationMs },
      ageRace,
      trade: { mine: story.tradeGold[me], theirs: story.tradeGold[foe] },
    },
    idle: { ms: story.idle.ms, peakGold: story.idle.peakGold },
    economy,
  };
}
