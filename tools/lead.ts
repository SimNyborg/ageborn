/**
 * Queue item 28's prototype go/no-go (`docs/design-history/item28-unit-control.md` 6.17): `npx tsx tools/sim-cli.ts lead`.
 *
 * Every match here allows leading for both sides (`MatchConfig.lead`), so the tier VII bot leads too (its 6.8 driver),
 * except where a row says otherwise. Rows, at smoke size by default (each proxy row plays the same seeds, on both
 * sides, against the same tier VII bot, so rows compare on paired seeds):
 *
 * - `value`: `lead.value` is the Balanced script with its lead habit against the same script without it, head to head
 *   on paired seeds (score − 50, gate +2 to +8): an even baseline, where the tier VII bot beats both scripts so often
 *   that a difference there reads against a floor. Beside it, both scripts against tier VII (`balanced`,
 *   `lead_balanced`, paired), and `balanced.off`, the Balanced script in a match without leading at all (today).
 * - `spam`, `kite`, `charger`, `saver`: the lead exploit proxies (`tools/leadHabits.ts`) against `lead_balanced`
 *   (+3, +2, +2, +2) and, for `lead_spam`, 55% against tier VII. The saver's Final Bell share and median length are
 *   judged against `lead_balanced` on the same seeds (≤ +2 points, ±20 s): the design names "the mirror's"; the
 *   paired proxy row is the closer reading of "saves stall matches" (the mirror's numbers are reported beside it).
 * - `attention`: the sensible habit looking once a second and every 3 s (reported).
 * - `valuelead`: tier VII leading against tier VII that does not (50-60%).
 * - `mirror`: the tier VII mirror with leading on and off on the same seeds (each seed twice with the bots' streams
 *   swapped, as the balance mirror): first-mover 47-53% with leading on, the Final Bell share and medians beside off.
 * - `duels`: the class triangle in every age at equal gold and L7 on the real sim (Heavy beats Infantry ≥ 65,
 *   Anti-heavy beats Heavy ≥ 60, Infantry beats Anti-heavy ≥ 60), plain and with the expected loser led by the
 *   sensible habit with no delay (the best script): leading never turns a counter.
 * - `bench`: B3, a headless Full War with both sides leading (tier VII mirror), best of 3 in this thread, ≤ 850 ms.
 */
import type { AgeId, CardId, CompiledContent, FormatId, MatchConfig, ReplayDoc, Side } from '../src/contracts';
import { cardBook } from '../src/ai/book';
import { content as gameContent } from '../src/content';
import { LEAD_TUNING } from '../src/content/lead';
import { duelCounts } from '../src/content/counters/duel';
import { BP, LANE_MLU, MILLI } from '../src/core';
import { buildReplay, createSim } from '../src/sim';
import { devSpawn, simCtx } from '../src/sim/debug';
import { exploitTag, proxyResult, type ProxyResult } from './exploits';
import { LeadHabit, type LeadHabitKind } from './leadHabits';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob } from './lib/jobs';
import { HeadlessMatch } from './lib/driver';
import { agesOf, baselinePlan, sideConfig, unitsOfAge } from './lib/plans';
import { timeReplay } from './signatures/bench';
import { runJobs } from './lib/runner';
import { mean, meanDiff, median, proportion, type Estimate } from './lib/stats';
import { createProxy, STRATEGIES, type ProxyId } from './proxies';
import { fmtClock, fmtEstimate, fmtNum, fmtPct, markdownTable, maxCheck, rangeCheck, requireSamples, type Check, type Report } from './report';

export type LeadRow = 'value' | 'spam' | 'kite' | 'charger' | 'saver' | 'attention' | 'valuelead' | 'mirror' | 'duels' | 'bench';
export const LEAD_ROWS: readonly LeadRow[] = ['value', 'spam', 'kite', 'charger', 'saver', 'attention', 'valuelead', 'mirror', 'duels', 'bench'];

export interface LeadOptions {
  mode: 'smoke' | 'full';
  /** Matches per row and format (half the seeds, each played on both sides). */
  matches: number;
  formats: FormatId[];
  tier: number;
  level: number;
  seed: number;
  rows: LeadRow[];
  workers: number;
  onProgress?: (done: number, total: number) => void;
}

export function leadDefaults(mode: 'smoke' | 'full'): Omit<LeadOptions, 'workers' | 'onProgress'> {
  return { mode, matches: mode === 'full' ? 400 : 100, formats: ['short', 'standard'], tier: 7, level: 7, seed: 1, rows: [...LEAD_ROWS] };
}

/** The gates (6.17), points. */
export const LEAD_TARGETS = {
  value: { lo: 2, hi: 8 },
  spamOver: 3,
  spamVsBot: 55,
  kiteOver: 2,
  chargerOver: 2,
  saverOver: 2,
  saverBellOver: 2,
  saverMedianSec: 20,
  valueLead: { lo: 50, hi: 60 },
  firstMover: { lo: 47, hi: 53 },
  triangle: { heavyInfantry: 65, antiHeavyHeavy: 60, infantryAntiHeavy: 60 },
  benchMs: 850,
} as const;

const ROW_PROXIES: Record<'value' | 'spam' | 'kite' | 'charger' | 'saver' | 'attention', ProxyId[]> = {
  value: ['balanced', 'lead_balanced'],
  spam: ['lead_spam'],
  kite: ['lead_kite'],
  charger: ['lead_charger'],
  saver: ['lead_saver'],
  attention: ['lead_balanced_1s', 'lead_balanced_3s'],
};

const OFF = 'balanced.off';

export interface MirrorRow {
  format: FormatId;
  lead: boolean;
  matches: number;
  firstMover: Estimate;
  bellPct: number;
  medianSec: number;
}

export interface DuelRow {
  age: AgeId;
  pair: string;
  a: CardId;
  b: CardId;
  counts: [number, number];
  /** a's score against b in percent: plain, and with b (the expected loser) led. */
  plain: number;
  led: number;
  target: number;
  /** Strikes the led side landed over both runs. */
  strikes: number;
}

export interface LeadData {
  proxies: ProxyResult[];
  /** Paired differences against `balanced` (points), per proxy and format. */
  deltas: { proxy: ProxyId; format: FormatId; vsBalanced: Estimate; vsLeadBalanced: Estimate }[];
  /** Each lead proxy's score against balanced, head to head (percent); lead.value reads lead_balanced's − 50. */
  h2h: { proxy: ProxyId; format: FormatId; score: Estimate; vsLeadBalanced: Estimate }[];
  valueLead: { format: FormatId; score: Estimate }[];
  mirror: MirrorRow[];
  duels: DuelRow[];
  /**
   * B3: the stress Full War (gold shower, both sides at the pop cap) recorded with both sides leading all the time
   * (`lead_spam`) and without (`balanced`), each replay timed (median of 5 after a warm-up) in this thread.
   */
  bench: { leadMs: number; offMs: number; leadTicks: number; offTicks: number; leads: number; strikes: number } | null;
  /** Lead commands the proxies sent per match, by proxy (a sanity signal: a habit that never fires measures nothing). */
  leadUse: Record<string, { starts: number; strikes: number }>;
}

const bot = (tier: number, extra: Partial<{ seedSide: Side; noLead: boolean }> = {}): MatchJob['seats'][number] => ({ kind: 'bot', generalId: BALANCED_GENERAL, tier, ...extra });

/** Builds the match jobs of the chosen rows, in a stable order. */
export function leadJobs(content: CompiledContent, o: LeadOptions): MatchJob[] {
  const jobs: MatchJob[] = [];
  const half = Math.ceil(o.matches / 2);
  const botPlan = baselinePlan(content);
  const push = (tag: string, format: FormatId, seats: MatchJob['seats'], plans: MatchJob['plans'], subject: Side | null, seed: number, lead: boolean): void => {
    jobs.push({ id: jobs.length, tag, seed, format, level: o.level, plans, seats, subject, lead });
  };
  const proxyRow = (tag: string, id: ProxyId, format: FormatId, lead: boolean): void => {
    const plan = STRATEGIES[id].plan(content);
    for (let k = 0; k < half; k += 1) {
      push(tag, format, [{ kind: 'proxy', proxy: id }, bot(o.tier)], [plan, botPlan], 0, o.seed + k, lead);
      push(tag, format, [bot(o.tier), { kind: 'proxy', proxy: id }], [botPlan, plan], 1, o.seed + k, lead);
    }
  };
  // Head to head against the Balanced script without leading (lead.value's frame, and a second reading of each row).
  const h2hRow = (id: ProxyId, format: FormatId): void => {
    const plan = STRATEGIES[id].plan(content);
    const base = STRATEGIES.balanced.plan(content);
    for (let k = 0; k < half; k += 1) {
      push(`h2h.${id}.${format}`, format, [{ kind: 'proxy', proxy: id }, { kind: 'proxy', proxy: 'balanced' }], [plan, base], 0, o.seed + k, true);
      push(`h2h.${id}.${format}`, format, [{ kind: 'proxy', proxy: 'balanced' }, { kind: 'proxy', proxy: id }], [base, plan], 1, o.seed + k, true);
    }
  };
  for (const format of o.formats) {
    for (const row of ['value', 'spam', 'kite', 'charger', 'saver', 'attention'] as const) {
      if (!o.rows.includes(row)) continue;
      for (const id of ROW_PROXIES[row]) {
        proxyRow(exploitTag(id, format), id, format, true);
        if (id !== 'balanced') h2hRow(id, format);
      }
      if (row === 'value') {
        proxyRow(`${OFF}.${format}`, 'balanced', format, false);
      }
    }
    // The other rows judge against lead_balanced on the same seeds: play it when value is not chosen.
    if (!o.rows.includes('value') && o.rows.some((r) => r === 'spam' || r === 'kite' || r === 'charger' || r === 'saver' || r === 'attention')) {
      proxyRow(exploitTag('lead_balanced', format), 'lead_balanced', format, true);
      proxyRow(exploitTag('balanced', format), 'balanced', format, true);
      h2hRow('lead_balanced', format);
    }
    if (o.rows.includes('valuelead')) {
      for (let k = 0; k < half; k += 1) {
        push(`valuelead.${format}`, format, [bot(o.tier), bot(o.tier, { noLead: true })], [botPlan, botPlan], 0, o.seed + k, true);
        push(`valuelead.${format}`, format, [bot(o.tier, { noLead: true }), bot(o.tier)], [botPlan, botPlan], 1, o.seed + k, true);
      }
    }
    if (o.rows.includes('mirror')) {
      for (const lead of [true, false]) {
        for (let k = 0; k < o.matches; k += 1) {
          const seats: MatchJob['seats'] = k % 2 === 0 ? [bot(o.tier), bot(o.tier)] : [bot(o.tier, { seedSide: 1 }), bot(o.tier, { seedSide: 0 })];
          push(`mirror.${lead ? 'on' : 'off'}.${format}`, format, seats, [botPlan, botPlan], null, o.seed + Math.trunc(k / 2), lead);
        }
      }
    }
  }
  return jobs;
}

/** A match's score for its subject: win 1, draw 0.5, loss 0. */
function score(r: JobResult): number {
  const w = r.summary.winner;
  if (w === null) return 0.5;
  return w === r.subject ? 1 : 0;
}

/** Paired differences, by (seed, subject side), of `a` against `b` (both played on the same seeds and sides). */
function paired(a: readonly JobResult[], b: readonly JobResult[]): Estimate {
  const key = (r: JobResult): string => `${r.summary.seed}:${r.subject}`;
  const bs = new Map(b.map((r) => [key(r), score(r)]));
  const diffs: number[] = [];
  for (const r of a) {
    const s = bs.get(key(r));
    if (s !== undefined) diffs.push(score(r) - s);
  }
  return meanDiff(diffs);
}

function finalAgeOf(content: CompiledContent, format: FormatId): AgeId {
  const ages = content.formats[format]?.ages ?? [];
  return (ages[ages.length - 1] ?? 'stone') as AgeId;
}

// ---------------------------------------------------------------------------------------------
// Duels: the class triangle, plain and with the expected loser led.

const DUEL_START_LU = (LANE_MLU / 2 - 150 * MILLI) / MILLI;
const DUEL_TICKS = 1800;

function emptySide(label: string): import('../src/contracts').SideConfig {
  const empty = { units: [null, null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null } };
  return { label, isBot: true, loadouts: { stone: empty }, levels: {}, skins: {} } as never;
}

/**
 * `na` × `a` on side 0 against `nb` × `b` on side 1 at level `level`, both sides allowed to lead, `ledSide` led by the
 * sensible habit with no delay (or nobody, null). HP left of each side as bp of its HP fielded, and the strikes landed.
 */
export function leadDuel(
  content: CompiledContent,
  a: CardId,
  b: CardId,
  na: number,
  nb: number,
  level: number,
  ledSide: Side | null,
  habitKind: LeadHabitKind = 'balanced',
): { hpLeftBp: [number, number]; strikes: number } {
  const sim = createSim({
    seed: 1,
    format: 'full',
    content,
    sides: [emptySide('A'), emptySide('B')],
    training: { noClock: true, manualLastStand: [false, false], stanceEnabled: [false, false] },
    lead: { ...LEAD_TUNING },
  });
  const ctx = simCtx(sim);
  ctx.s.sides[0].lastStand = 'used';
  ctx.s.sides[1].lastStand = 'used';
  const fielded: [number, number] = [0, 0];
  const ids = new Set<number>();
  const groups: [CardId, number][] = [
    [a, na],
    [b, nb],
  ];
  for (const side of [0, 1] as const) {
    const [card, n] = groups[side] as [CardId, number];
    const members = n * (ctx.rules.units[card]?.squad ?? 1);
    for (let i = 0; i < members; i += 1) {
      const u = devSpawn(sim, side, card, { p: DUEL_START_LU, level });
      ids.add(u.id);
      fielded[side] += u.maxHp;
    }
  }
  const habit = ledSide === null ? null : new LeadHabit(habitKind, content, ledSide, 1, 0);
  let strikes = 0;
  let seq = 0;
  const left: [number, number] = [fielded[0], fielded[1]];
  while (ctx.s.tick < DUEL_TICKS && !ctx.s.outcome) {
    const cmds = habit && ledSide !== null ? habit.step(sim.observe(ledSide)) : [];
    const timed = cmds.map((c) => ({ ...c, tick: ctx.s.tick + 1, seq: (seq += 1) }));
    for (const e of sim.step(timed)) if (e.e === 'struck') strikes += 1;
    left[0] = 0;
    left[1] = 0;
    for (const u of ctx.s.units) if (u.hp > 0 && ids.has(u.id)) left[u.side] += u.hp;
    if (left[0] === 0 || left[1] === 0) break;
  }
  const bp = (s: Side): number => (fielded[s] > 0 ? Math.trunc((left[s] * BP) / fielded[s]) : 0);
  return { hpLeftBp: [bp(0), bp(1)], strikes };
}

/**
 * a's score against b (percent) at equal gold, both orientations as the counter matrix scores a pair. With `ledB`,
 * b is led by each of the scripts that can help a lone group (the sensible habit: strikes and saves; the spam habit:
 * its best troop forward, Strike on every reload), and the one that does b the most good counts (the best script).
 */
function duelScore(content: CompiledContent, a: CardId, b: CardId, level: number, ledB: boolean): { pct: number; counts: [number, number]; strikes: number } {
  const ua = content.units[a];
  const ub = content.units[b];
  if (!ua || !ub) throw new Error(`lead duels: unknown unit ${ua ? b : a}`);
  const [na, nb] = duelCounts(ua.cost, ub.cost);
  const play = (kind: LeadHabitKind | null): { pct: number; strikes: number } => {
    const first = leadDuel(content, a, b, na, nb, level, kind ? 1 : null, kind ?? 'balanced');
    const second = leadDuel(content, b, a, nb, na, level, kind ? 0 : null, kind ?? 'balanced');
    const hpA = (first.hpLeftBp[0] + second.hpLeftBp[1]) / 2;
    const hpB = (first.hpLeftBp[1] + second.hpLeftBp[0]) / 2;
    return { pct: Math.max(0, Math.min(BP, BP / 2 + (hpA - hpB) / 2)) / 100, strikes: first.strikes + second.strikes };
  };
  if (!ledB) return { ...play(null), counts: [na, nb] };
  const runs = (['balanced', 'spam'] as const).map((k) => play(k));
  const best = runs.reduce((x, y) => (y.pct < x.pct ? y : x));
  return { ...best, counts: [na, nb] };
}

/** The baseline War Plan's card of a role group in an age, else the age's cheapest card of that group. */
function groupCard(content: CompiledContent, age: AgeId, group: string): CardId | null {
  const book = cardBook(content);
  const base = baselinePlan(content)[age];
  const inBase = (base?.units ?? []).find((id) => id !== null && book.units[id]?.group === group);
  if (inBase) return inBase;
  const all = unitsOfAge(content, age).filter((u) => book.units[u.id]?.group === group && !book.units[u.id]?.hidden);
  all.sort((x, y) => x.cost - y.cost);
  return all[0]?.id ?? null;
}

export function leadDuels(content: CompiledContent, level: number): DuelRow[] {
  const rows: DuelRow[] = [];
  const T = LEAD_TARGETS.triangle;
  for (const age of agesOf(content)) {
    const inf = groupCard(content, age, 'infantry');
    const heavy = groupCard(content, age, 'heavy');
    const anti = groupCard(content, age, 'antiArmor');
    const pairs: [string, CardId | null, CardId | null, number][] = [
      ['Heavy vs Infantry', heavy, inf, T.heavyInfantry],
      ['Anti-heavy vs Heavy', anti, heavy, T.antiHeavyHeavy],
      ['Infantry vs Anti-heavy', inf, anti, T.infantryAntiHeavy],
    ];
    for (const [pair, a, b, target] of pairs) {
      if (!a || !b) continue;
      const plain = duelScore(content, a, b, level, false);
      const led = duelScore(content, a, b, level, true);
      rows.push({ age, pair, a, b, counts: plain.counts, plain: plain.pct, led: led.pct, target, strikes: led.strikes });
    }
  }
  return rows;
}

// ---------------------------------------------------------------------------------------------
// B3.

/** Records the stress Full War of the signatures bench (`tools/signatures/bench.ts`) with `proxy` on both sides. */
function recordStress(content: CompiledContent, seed: number, proxy: ProxyId, lead: boolean): { doc: ReplayDoc; leads: number; strikes: number } {
  const plan = STRATEGIES[proxy].plan(content);
  const cfg: MatchConfig = {
    seed,
    format: 'full',
    content,
    sides: [sideConfig(content, plan, { level: 7, label: 'Bench A', isBot: false }), sideConfig(content, plan, { level: 7, label: 'Bench B', isBot: false })],
    training: { script: Array.from({ length: 380 }, (_, i) => ({ tick: 1 + i * 30, side: (i % 2) as Side, grantGold: 400 })) },
    ...(lead ? { lead: { ...LEAD_TUNING } } : {}),
  };
  const sim = createSim(cfg);
  const m = new HeadlessMatch(sim, [
    { side: 0, controller: createProxy(proxy, content, 0, seed, 'full') },
    { side: 1, controller: createProxy(proxy, content, 1, seed, 'full') },
  ]);
  let leads = 0;
  let strikes = 0;
  m.run({
    onEvents: (es) => {
      for (const e of es) {
        if (e.e === 'leadStarted') leads += 1;
        if (e.e === 'struck') strikes += 1;
      }
    },
  });
  return { doc: buildReplay(sim), leads, strikes };
}

export function leadBench(content: CompiledContent, seed: number): NonNullable<LeadData['bench']> {
  const on = recordStress(content, seed, 'lead_spam', true);
  const off = recordStress(content, seed, 'balanced', false);
  const tOn = timeReplay(on.doc, content, 5);
  const tOff = timeReplay(off.doc, content, 5);
  return { leadMs: median(tOn.ms), offMs: median(tOff.ms), leadTicks: tOn.ticks, offTicks: tOff.ticks, leads: on.leads, strikes: on.strikes };
}

// ---------------------------------------------------------------------------------------------
// The run.

export async function runLead(o: LeadOptions, content: CompiledContent = gameContent): Promise<Report<LeadData>> {
  const started = performance.now();
  const jobs = leadJobs(content, o);
  const run = await runJobs(jobs, { workers: o.workers, ...(o.onProgress ? { onProgress: o.onProgress } : {}) });
  const results = playedResults(run.results);
  const byTag = new Map<string, JobResult[]>();
  for (const r of results) byTag.set(r.tag, [...(byTag.get(r.tag) ?? []), r]);
  const tag = (t: string): JobResult[] => byTag.get(t) ?? [];

  const proxies: ProxyResult[] = [];
  const deltas: LeadData['deltas'] = [];
  const leadUse: LeadData['leadUse'] = {};
  const proxyIds = Object.values(ROW_PROXIES).flat();
  for (const format of o.formats) {
    for (const id of proxyIds) {
      const rs = tag(exploitTag(id, format));
      if (rs.length === 0) continue;
      proxies.push(proxyResult(id, rs, finalAgeOf(content, format), format, content));
      deltas.push({ proxy: id, format, vsBalanced: paired(rs, tag(exploitTag('balanced', format))), vsLeadBalanced: paired(rs, tag(exploitTag('lead_balanced', format))) });
    }
    const off = tag(`${OFF}.${format}`);
    if (off.length > 0) proxies.push({ ...proxyResult('balanced', off, finalAgeOf(content, format), format, content), title: 'Balanced, in a match without leading (today)' });
  }
  // Per match, for the proxy's own matches.
  for (const id of new Set(proxyIds)) {
    const n = o.formats.reduce((s, f) => s + tag(exploitTag(id as ProxyId, f)).length, 0);
    const raw = o.formats.flatMap((f) => tag(exploitTag(id as ProxyId, f)));
    const starts = raw.reduce((s, r) => s + (r.summary.sides[r.subject as Side].leads?.starts ?? 0), 0);
    const strikes = raw.reduce((s, r) => s + (r.summary.sides[r.subject as Side].leads?.strikes ?? 0), 0);
    leadUse[id] = { starts: n ? starts / n : 0, strikes: n ? strikes / n : 0 };
  }

  const h2h: LeadData['h2h'] = [];
  for (const format of o.formats) {
    for (const id of new Set(proxyIds)) {
      const rs = tag(`h2h.${id}.${format}`);
      if (rs.length === 0) continue;
      h2h.push({ proxy: id, format, score: proportion(rs.reduce((s, r) => s + score(r), 0), rs.length), vsLeadBalanced: paired(rs, tag(`h2h.lead_balanced.${format}`)) });
    }
  }
  const valueLead = o.formats
    .map((format) => {
      const rs = tag(`valuelead.${format}`);
      return { format, score: proportion(rs.reduce((s, r) => s + score(r), 0), rs.length) };
    })
    .filter((v) => v.score.n > 0);

  const mirror: MirrorRow[] = [];
  for (const format of o.formats) {
    for (const lead of [true, false]) {
      const rs = tag(`mirror.${lead ? 'on' : 'off'}.${format}`);
      if (rs.length === 0) continue;
      const side0 = rs.reduce((s, r) => s + (r.summary.winner === null ? 0.5 : r.summary.winner === 0 ? 1 : 0), 0);
      mirror.push({
        format,
        lead,
        matches: rs.length,
        firstMover: proportion(side0, rs.length),
        bellPct: (rs.filter((r) => r.summary.finalBell).length * 100) / rs.length,
        medianSec: median(rs.map((r) => r.summary.ticks / 20)),
      });
    }
  }

  const duels = o.rows.includes('duels') ? leadDuels(content, o.level) : [];

  const bench = o.rows.includes('bench') ? leadBench(content, o.seed) : null;

  const data: LeadData = { proxies, deltas, h2h, valueLead, mirror, duels, bench, leadUse };
  return {
    tool: 'lead',
    title: 'Lead a troop: the P0 go/no-go (queue item 28, 6.17)',
    createdAt: new Date().toISOString(),
    durationMs: performance.now() - started,
    params: { mode: o.mode, matches: o.matches, formats: o.formats, tier: o.tier, level: o.level, seed: o.seed, rows: o.rows, bots: run.botSource, tuning: LEAD_TUNING },
    checks: leadChecks(data, o),
    notes: [
      'Every match allows leading for both sides, so the tier VII bot leads too, except balanced.off (no leading at all) and the valuelead row\'s non-leading seat.',
      'Proxy rows play the same seeds on both sides against the same bot, so their differences are paired.',
    ],
    data,
  };
}

export function leadChecks(d: LeadData, o: Pick<LeadOptions, 'formats'>): Check[] {
  const T = LEAD_TARGETS;
  const checks: Check[] = [];
  const pts = (v: number): string => `${v >= 0 ? '+' : ''}${v.toFixed(1)} pts`;
  const pr = (id: ProxyId, f: FormatId): ProxyResult | undefined => d.proxies.find((p) => p.proxy === id && p.format === f && !p.title.includes('without leading'));
  const delta = (id: ProxyId, f: FormatId) => d.deltas.find((x) => x.proxy === id && x.format === f);
  for (const f of o.formats) {
    const v = d.h2h.find((x) => x.proxy === 'lead_balanced' && x.format === f);
    if (v) checks.push(requireSamples(rangeCheck(`lead.value.${f}`, `lead.value: lead_balanced vs balanced head to head, ${f} (score − 50)`, v.score.value - 50, T.value.lo, T.value.hi, { target: `+${T.value.lo} to +${T.value.hi} pts`, show: (x) => `${pts(x)} (${fmtEstimate(v.score, 1, '%')})` }), v.score.n));
    const over = (id: ProxyId, max: number, label: string): void => {
      const x = delta(id, f);
      if (!x) return;
      checks.push(requireSamples(maxCheck(`${id}.${f}.overLeadBalanced`, `${label} − lead_balanced, ${f} (paired)`, x.vsLeadBalanced.value, max, { target: `≤ +${max} pts`, show: (y) => `${pts(y)} [${x.vsLeadBalanced.lo.toFixed(1)}, ${x.vsLeadBalanced.hi.toFixed(1)}]` }), x.vsLeadBalanced.n));
    };
    over('lead_spam', T.spamOver, 'lead_spam');
    const spam = pr('lead_spam', f);
    if (spam) checks.push(requireSamples(maxCheck(`lead_spam.${f}.vsBot`, `lead_spam vs tier VII, ${f}`, spam.winRate.value, T.spamVsBot, { target: `≤ ${T.spamVsBot}%`, show: () => fmtEstimate(spam.winRate, 1, '%') }), spam.matches));
    over('lead_kite', T.kiteOver, 'lead_kite');
    over('lead_charger', T.chargerOver, 'lead_charger');
    over('lead_saver', T.saverOver, 'lead_saver');
    const saver = pr('lead_saver', f);
    const lb = pr('lead_balanced', f);
    if (saver && lb) {
      checks.push(maxCheck(`lead_saver.${f}.bell`, `lead_saver Final Bell share − lead_balanced's, ${f}`, saver.bellPct - lb.bellPct, T.saverBellOver, { target: `≤ +${T.saverBellOver} pts`, show: (y) => `${pts(y)} (${fmtPct(saver.bellPct)} vs ${fmtPct(lb.bellPct)})` }));
      checks.push(rangeCheck(`lead_saver.${f}.median`, `lead_saver median length − lead_balanced's, ${f}`, saver.medianLengthSec - lb.medianLengthSec, -T.saverMedianSec, T.saverMedianSec, { target: `within ±${T.saverMedianSec} s`, show: (y) => `${y >= 0 ? '+' : ''}${y.toFixed(0)} s (${fmtClock(saver.medianLengthSec)} vs ${fmtClock(lb.medianLengthSec)})` }));
    }
  }
  for (const v of d.valueLead) checks.push(requireSamples(rangeCheck(`value.lead.${v.format}`, `tier VII leading vs tier VII not leading, ${v.format}`, v.score.value, T.valueLead.lo, T.valueLead.hi, { target: `${T.valueLead.lo}-${T.valueLead.hi}%`, show: () => fmtEstimate(v.score, 1, '%') }), v.score.n));
  for (const m of d.mirror.filter((x) => x.lead)) checks.push(requireSamples(rangeCheck(`mirror.${m.format}.firstMover`, `first-mover (side 0) in the tier VII mirror with leading, ${m.format}`, m.firstMover.value, T.firstMover.lo, T.firstMover.hi, { target: `${T.firstMover.lo}-${T.firstMover.hi}%`, show: () => fmtEstimate(m.firstMover, 1, '%') }), m.matches));
  for (const r of d.duels) checks.push(rangeCheck(`duel.${r.age}.${r.a}.${r.b}`, `${r.pair} (${r.age}: ${r.a} vs ${r.b}) with ${r.b} led`, r.led, r.target, 100, { target: `≥ ${r.target}`, show: (y) => `${y.toFixed(1)} (plain ${r.plain.toFixed(1)})` }));
  if (d.bench) checks.push(maxCheck('bench.fullWar', 'B3: the stress Full War replayed, both sides leading all the time (median of 5)', d.bench.leadMs, T.benchMs, { target: `≤ ${T.benchMs} ms`, show: (y) => `${y.toFixed(0)} ms (without leading: ${d.bench?.offMs.toFixed(0)} ms)` }));
  return checks;
}

export function leadSections(r: Report<LeadData>): string[] {
  const d = r.data;
  const out: string[] = [];
  if (d.proxies.length > 0) {
    out.push('## Proxy rows vs tier VII (both sides may lead)');
    out.push(
      markdownTable(
        ['Proxy', 'Format', 'Matches', 'Win %', 'vs balanced', 'vs lead_balanced', 'Bell %', 'Median', 'Leads / match (both formats)', 'Strikes / match (both formats)'],
        d.proxies.map((p) => {
          const x = d.deltas.find((y) => y.proxy === p.proxy && y.format === p.format && !p.title.includes('without leading'));
          const use = p.title.includes('without leading') ? undefined : d.leadUse[p.proxy];
          return [
            p.title.includes('without leading') ? `${p.proxy} (no leading)` : p.proxy,
            p.format,
            p.matches,
            fmtEstimate(p.winRate, 1),
            x ? fmtEstimate(x.vsBalanced, 1) : '-',
            x ? fmtEstimate(x.vsLeadBalanced, 1) : '-',
            fmtPct(p.bellPct),
            fmtClock(p.medianLengthSec),
            use ? fmtNum(use.starts) : '-',
            use ? fmtNum(use.strikes) : '-',
          ];
        }),
      ),
    );
  }
  if (d.h2h.length > 0) {
    out.push('## Head to head against the Balanced script without leading (lead.value reads lead_balanced)');
    out.push(markdownTable(['Proxy', 'Format', 'Matches', 'Score', 'vs lead_balanced (paired)'], d.h2h.map((v) => [v.proxy, v.format, v.score.n, fmtEstimate(v.score, 1, '%'), v.proxy === 'lead_balanced' ? '-' : fmtEstimate(v.vsLeadBalanced, 1)])));
  }
  if (d.valueLead.length > 0) {
    out.push('## value.lead: tier VII leading vs not');
    out.push(markdownTable(['Format', 'Matches', 'Leading side score'], d.valueLead.map((v) => [v.format, v.score.n, fmtEstimate(v.score, 1, '%')])));
  }
  if (d.mirror.length > 0) {
    out.push('## Tier VII mirror, leading on and off (same seeds)');
    out.push(markdownTable(['Format', 'Leading', 'Matches', 'First-mover', 'Final Bell', 'Median'], d.mirror.map((m) => [m.format, m.lead ? 'on' : 'off', m.matches, fmtEstimate(m.firstMover, 1, '%'), fmtPct(m.bellPct), fmtClock(m.medianSec)])));
  }
  if (d.duels.length > 0) {
    out.push('## Class triangle duels (L7, equal gold), the expected loser led');
    out.push(markdownTable(['Age', 'Pair', 'Cards', 'Counts', 'Plain', 'Loser led', 'Gate', 'Strikes'], d.duels.map((x) => [x.age, x.pair, `${x.a} vs ${x.b}`, `${x.counts[0]} v ${x.counts[1]}`, x.plain.toFixed(1), x.led.toFixed(1), `≥ ${x.target}`, x.strikes])));
    out.push(`Mean shift from leading the loser: ${fmtNum(mean(d.duels.map((x) => x.led - x.plain)))} points.`);
  }
  if (d.bench) {
    const b = d.bench;
    out.push(`## B3\n\nThe signatures bench's stress Full War (gold shower, both sides at the pop cap), replayed in this thread (median of 5): ${b.leadMs.toFixed(0)} ms for ${b.leadTicks} ticks with both sides leading all the time (\`lead_spam\`: ${b.leads} leads, ${b.strikes} strikes), ${b.offMs.toFixed(0)} ms for ${b.offTicks} ticks without leading (\`balanced\`). Per 1,000 ticks: ${((b.leadMs * 1000) / b.leadTicks).toFixed(1)} ms against ${((b.offMs * 1000) / b.offTicks).toFixed(1)} ms.`);
  }
  return out;
}
