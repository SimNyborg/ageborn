/**
 * Gate G6, formations (DESIGN A18.17.14 and A18.17.5; docs/signatures/gates-1.md task 5). `sim-cli formations
 * --signatures <n>` writes the `formations` report the gate table reads.
 *
 * - **Per-card rows, links on and off (paired seeds).** Each member card of each formation the drop switches on
 *   (Shield Wall: Cover; Phalanx: Reach; Wedge: chargers; Pack: beasts and the summoners of beasts; the Legion's
 *   testudo) plays its per-card row twice on the same seeds, tier V Balanced on both sides at L7 in the card's
 *   one-age window: once on the drop's content and once with that formation off (`links.off.<kind>`; the testudo:
 *   `testudo.off`, the Legion as plain infantry). The formation's value to the card is the paired difference of the
 *   two rows (points); gate: +2 to +8 (point estimate; the 95% CI is reported). A member outside the baseline plays
 *   its A2.14 test plan against the baseline; a member in the baseline (the starter Heavies, the Reach Rares, the
 *   Footman) plays the baseline against the baseline with the card swapped for the first same-group card of its age
 *   that lacks the role (its swap-out row).
 * - **Named breakers (scenarios).** Each formation fights a neutral opponent and each of its named breakers present in
 *   the age (A18.17.5's counter column, chosen by fields: arcs, Shatter and call-ins against a Shield Wall; leapers,
 *   shovers and arcs against a Phalanx; braced troops and slows against a Wedge; ricochet and splash, cleave and dazes
 *   against a Pack; siege bolts, melee and slows against the testudo) in a lane scenario (equal gold, L1), with the
 *   formation on and off. The formation's value against an opponent is its score on minus off (points); a breaker
 *   passes when it cuts that value by at least 5 points from the neutral opponent's.
 */
import type { AgeId, CardId, CompiledContent, FormationKind, FormationRole, Loadout, UnitDef } from '../../src/contracts';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob } from '../lib/jobs';
import { baselinePlan, cardTest, clonePlan, unitsOfAge, type Plan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { meanDiff, type Estimate } from '../lib/stats';
import { isLongRange } from '../proxies';
import { crashCheck, fmtEstimate, fmtNum, infoCheck, markdownTable, rangeCheck, requireSamples, startReport, type Check, type Report } from '../report';
import { hasCover, isLeaper, isShatter, isShover, isSiegeRange, isTestudo, summonOf } from './roles';
import { runLane, SCENARIO_SEEDS, type LaneGroup, type LaneSetup } from './scenarios';
import { signatureAges } from './static';
import { contentVariant } from './variants';

export type FormationsMode = 'smoke' | 'full';

/** G6: a formation adds this many points to its cards (A18.17.14). */
export const G6_BAND = { lo: 2, hi: 8 } as const;
/** G6: a named breaker cuts the formation's value by at least this many points. */
export const BREAKER_CUT = 5;

/** The formation of each role (A18.17.5 memberships), and the testudo. */
const ROLE_FORMATION: Readonly<Partial<Record<FormationRole, FormationKind>>> = { cover: 'shieldWall', reach: 'phalanx', charger: 'wedge', beast: 'pack', line: 'firingLine' };

export interface FormationsOptions {
  mode: FormationsMode;
  /** Seeds per card; each is played on both sides with the formation on and off (4 matches a seed). */
  pairsPerCard: number;
  /** Formations to measure (null: every formation the drop switches on, and the testudo). */
  kinds: FormationKind[] | null;
  /** Ages to measure (null: the drop's ages). */
  ages: AgeId[] | null;
  tier: number;
  level: number;
  seed: number;
  workers: number;
  breakers: boolean;
  breakerSeeds: number;
  onProgress?: (done: number, total: number) => void;
}

export function formationsDefaults(mode: FormationsMode): Omit<FormationsOptions, 'workers' | 'onProgress'> {
  return { mode, pairsPerCard: mode === 'full' ? 1000 : 100, kinds: null, ages: null, tier: 5, level: 7, seed: 1, breakers: true, breakerSeeds: SCENARIO_SEEDS };
}

/** The formations a content switches on (its `links` entries), and the testudo when a card has it. */
export function activeFormations(content: CompiledContent): FormationKind[] {
  const l = content.economy.formation?.links;
  const kinds: FormationKind[] = [];
  if (l && l.linkLu > 0) for (const k of ['shieldWall', 'phalanx', 'wedge', 'pack', 'firingLine', 'square'] as const) if (l[k]) kinds.push(k);
  if (Object.values(content.units).some(isTestudo)) kinds.push('testudo');
  return kinds;
}

/** The variant that switches a formation off. */
export const offVariant = (kind: FormationKind): string => (kind === 'testudo' ? 'testudo.off' : `links.off.${kind}`);

/** Whether a card is a member of a formation (a summoner counts by its summon's role). */
export function memberOf(content: CompiledContent, u: UnitDef, kind: FormationKind): boolean {
  if (kind === 'testudo') return isTestudo(u);
  const role = u.formation ?? content.units[summonOf(u) ?? '']?.formation;
  if (kind === 'square') return role === 'line';
  return role !== undefined && ROLE_FORMATION[role] === kind;
}

export interface MemberTest {
  kind: FormationKind;
  card: CardId;
  age: AgeId;
  /** `card`: the card's A2.14 test plan vs the baseline; `swap`: the baseline vs the baseline with the card swapped out. */
  row: 'card' | 'swap';
  /** The swap-out row's stand-in (null for card rows). */
  standIn: CardId | null;
  plans: [Plan, Plan];
}

/** The per-card rows of a formation's members in the given ages (members without a stand-in are left out). */
export function memberTests(content: CompiledContent, kind: FormationKind, ages: readonly AgeId[]): MemberTest[] {
  const out: MemberTest[] = [];
  const base = baselinePlan(content);
  for (const age of ages) {
    const loadout = base[age] as Loadout;
    for (const u of unitsOfAge(content, age).filter((x) => x.rarity !== 'legendary' && memberOf(content, x, kind))) {
      if (!loadout.units.includes(u.id)) {
        out.push({ kind, card: u.id, age, row: 'card', standIn: null, plans: [cardTest(content, u.id).plan, base] });
        continue;
      }
      const standIn = unitsOfAge(content, age).find((x) => x.group === u.group && x.rarity !== 'legendary' && x.released !== false && !memberOf(content, x, kind) && !loadout.units.includes(x.id));
      if (!standIn) continue;
      const swapped = clonePlan(base);
      const l = swapped[age] as Loadout;
      l.units = l.units.map((c) => (c === u.id ? standIn.id : c));
      out.push({ kind, card: u.id, age, row: 'swap', standIn: standIn.id, plans: [base, swapped] });
    }
  }
  return out;
}

const tagOf = (t: MemberTest, on: boolean): string => `g6.${t.kind}.${t.card}.${on ? 'on' : 'off'}`;

export function formationJobs(content: CompiledContent, o: FormationsOptions, tests: readonly MemberTest[]): MatchJob[] {
  const jobs: MatchJob[] = [];
  const seat: MatchJob['seats'][number] = { kind: 'bot', generalId: BALANCED_GENERAL, tier: o.tier };
  for (const t of tests) {
    const format = `w1.${t.age}`;
    for (let k = 0; k < o.pairsPerCard; k += 1) {
      const seed = o.seed + k;
      for (const on of [true, false]) {
        const variant = on ? {} : { variant: offVariant(t.kind) };
        jobs.push({ id: jobs.length, tag: tagOf(t, on), seed, format, level: o.level, plans: [t.plans[0], t.plans[1]], seats: [seat, seat], subject: 0, ...variant });
        jobs.push({ id: jobs.length, tag: tagOf(t, on), seed, format, level: o.level, plans: [t.plans[1], t.plans[0]], seats: [seat, seat], subject: 1, ...variant });
      }
    }
  }
  return jobs;
}

/** Per seed, the mean score of the row's subject over its matches of that seed. */
function seedScores(rs: readonly JobResult[]): Map<number, number> {
  const by = new Map<number, number[]>();
  for (const r of rs) {
    if (r.subject === null) continue;
    const m = r.summary;
    by.set(m.seed, [...(by.get(m.seed) ?? []), m.winner === null ? 0.5 : m.winner === r.subject ? 1 : 0]);
  }
  return new Map([...by].map(([k, xs]) => [k, xs.reduce((a, b) => a + b, 0) / xs.length]));
}

/** The formation's value to a card: per seed played both ways, the row's score on minus off (points, 95% CI). */
export function formationValue(on: readonly JobResult[], off: readonly JobResult[]): Estimate {
  const a = seedScores(on);
  const b = seedScores(off);
  const diffs: number[] = [];
  for (const [seed, v] of [...a].sort((x, y) => x[0] - y[0])) {
    const w = b.get(seed);
    if (w !== undefined) diffs.push(v - w);
  }
  return meanDiff(diffs);
}

// ---------------------------------------------------------------------------------------------
// Breakers.

export interface BreakerScenario {
  kind: FormationKind;
  age: AgeId;
  /** The formation's groups (counted) and the side they play. */
  formation: LaneGroup[];
  side: 0 | 1;
  /** Uncounted groups beside the formation (a screen in front of a wall), and beside the opponent. */
  escort: LaneGroup[];
  oppEscort: LaneGroup[];
  /** Where the opponent's group starts (own-side p, whole lu). */
  oppP: number;
  /** The Hold flag per side (whole lu), or null for Charge. */
  hold: [number | null, number | null];
  seconds: number;
  /** The formation's counted gold: the opponent gets as many of its card as this buys. */
  gold: number;
  neutral: UnitDef;
  breakers: { what: string; card: UnitDef }[];
}

const first = (us: readonly UnitDef[], f: (u: UnitDef) => boolean): UnitDef | undefined => us.filter((u) => u.rarity !== 'legendary').find(f);
const slows = (u: UnitDef): boolean => u.attacks.some((a) => (a.onHit ?? []).some((s) => s.kind === 'slow')) || u.abilities.some((a) => a.kind === 'aura' && a.foe === true && a.status.kind === 'slow');
const bounces = (u: UnitDef): boolean => u.attacks.some((a) => a.chain !== undefined || (a.splashRadius ?? 0) > 0);
const cleaves = (u: UnitDef): boolean => u.attacks.some((a) => a.cleave !== undefined);
const dazes = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'timeStop');
const braced = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'brace');
const callsIn = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'callStrike');
const commonOf = (us: readonly UnitDef[], group: UnitDef['group']): UnitDef | undefined => us.find((u) => u.group === group && u.rarity === 'common' && !hasCover(u) && !u.abilities.some((a) => a.kind === 'raider'));

/**
 * The held set-up: side 1 holds at `flag` (the formation when it plays side 1, else its opponent), side 0 charges;
 * the opponent starts at p 520 against a held formation, at the flag when it holds itself; 60 s; no escorts.
 */
function held(side: 0 | 1, flag: number): Pick<BreakerScenario, 'escort' | 'oppEscort' | 'oppP' | 'hold' | 'seconds'> {
  return { escort: [], oppEscort: [], oppP: side === 1 ? 520 : flag, hold: [null, flag], seconds: 60 };
}

/** The breaker scenario of a formation in an age (null when the age lacks its members). */
export function breakerScenario(content: CompiledContent, kind: FormationKind, age: AgeId): BreakerScenario | null {
  const us = unitsOfAge(content, age);
  const cost = (gs: readonly LaneGroup[]): number => gs.reduce((a, g) => a + g.count * (content.units[g.card]?.cost ?? 0), 0);
  const list = (pairs: [string, UnitDef | undefined][]): { what: string; card: UnitDef }[] => pairs.filter((p): p is [string, UnitDef] => p[1] !== undefined).map(([what, card]) => ({ what, card }));
  const shooter = commonOf(us, 'ranged');
  const infantry = commonOf(us, 'infantry');
  const heavy = commonOf(us, 'heavy');
  switch (kind) {
    case 'shieldWall': {
      // G2's cover set-up: both sides on Charge behind a screen of 3 Infantry Commons, the wall's shooters 40 lu
      // behind it. Held at a flag, the wall's shooters stand out of range and the wall's bonus never shows (SIM M2:
      // on and off read the same 14.2% against straight shooters, 2026-12-15).
      const cover = first(us, (u) => memberOf(content, u, 'shieldWall'));
      if (!cover || !shooter || !infantry) return null;
      const formation = [{ card: cover.id, count: 3, p: 500 }, { card: shooter.id, count: 3, p: 460 }];
      return {
        kind,
        age,
        formation,
        side: 1,
        escort: [{ card: infantry.id, count: 3, p: 540 }],
        oppEscort: [{ card: infantry.id, count: 3, p: 560 }],
        oppP: 500,
        hold: [null, null],
        seconds: 90,
        gold: cost(formation),
        neutral: shooter,
        breakers: list([['arcs', first(us, isLongRange)], ['Shatter', first(us, isShatter)], ['call-in', first(us, callsIn)]]),
      };
    }
    case 'phalanx': {
      const front = first(us, isShover) ?? first(us, hasCover);
      const reach = first(us, (u) => memberOf(content, u, 'phalanx'));
      if (!front || !reach || !heavy) return null;
      const formation = [{ card: front.id, count: 2, p: 480 }, { card: reach.id, count: 2, p: 450 }];
      return { kind, age, formation, side: 1, ...held(1, 480), gold: cost(formation), neutral: heavy, breakers: list([['a leaper', first(us, isLeaper)], ['a shove', first(us, isShover)], ['arcs', first(us, isLongRange)]]) };
    }
    case 'wedge': {
      const charger = first(us, (u) => memberOf(content, u, 'wedge'));
      if (!charger || !infantry) return null;
      const formation = [{ card: charger.id, count: 3, p: 250 }];
      return { kind, age, formation, side: 0, ...held(0, 480), gold: cost(formation), neutral: infantry, breakers: list([['braced', first(us, braced)], ['a slow', first(us, slows)]]) };
    }
    case 'pack': {
      const beast = us.filter((u) => u.rarity !== 'legendary' && u.formation === 'beast').sort((a, b) => a.cost - b.cost)[0];
      if (!beast || !infantry) return null;
      const n = Math.max(2, Math.ceil(3 / (beast.squad?.count ?? 1)));
      const formation = [{ card: beast.id, count: n, p: 300 }];
      return { kind, age, formation, side: 0, ...held(0, 480), gold: cost(formation), neutral: infantry, breakers: list([['ricochet or splash', first(us, bounces)], ['cleave', first(us, cleaves)], ['a daze', first(us, dazes)]]) };
    }
    case 'testudo': {
      const legion = first(us, isTestudo) ?? us.find(isTestudo);
      if (!legion || !shooter || !heavy) return null;
      const formation = [{ card: legion.id, count: 1, p: 400 }];
      return {
        kind,
        age,
        formation,
        side: 0,
        ...held(0, 460),
        gold: cost(formation),
        neutral: shooter,
        breakers: list([['siege bolts', us.find((u) => isSiegeRange(u) && u.attacks[0]?.coverPass === true)], ['melee', heavy], ['a slow', first(us, slows)]]),
      };
    }
    default:
      return null;
  }
}

export interface BreakerResult {
  kind: FormationKind;
  age: AgeId;
  opponent: CardId;
  what: string;
  /** The formation's score on and off against this opponent (bp), and its value (points). */
  onBp: number;
  offBp: number;
  value: number;
  /** For a breaker: the neutral opponent's value minus this one's (points); null for the neutral row. */
  cut: number | null;
}

/** Plays a formation scenario against the neutral opponent and each breaker, formation on and off. */
export function runBreakers(content: CompiledContent, sc: BreakerScenario, seeds: number): BreakerResult[] {
  const off = contentVariant(content, offVariant(sc.kind));
  const play = (c: CompiledContent, opp: UnitDef): number => {
    const n = Math.max(1, Math.round(sc.gold / Math.max(1, opp.cost)));
    const mine = [...sc.formation, ...sc.escort];
    const theirs = [{ card: opp.id, count: n, p: sc.oppP }, ...sc.oppEscort];
    const countMine = sc.formation.map((_, i) => i);
    let sum = 0;
    for (let k = 0; k < seeds; k += 1) {
      const setup: LaneSetup = {
        groups: sc.side === 1 ? [theirs, mine] : [mine, theirs],
        hold: sc.hold,
        counted: sc.side === 1 ? [[0], countMine] : [countMine, [0]],
        seconds: sc.seconds,
        seed: 1 + k,
      };
      const r = runLane(c, setup);
      sum += sc.side === 1 ? 10_000 - r.scoreBp : r.scoreBp;
    }
    return sum / seeds;
  };
  const row = (opp: UnitDef, what: string): BreakerResult => {
    const onBp = play(content, opp);
    const offBp = play(off, opp);
    return { kind: sc.kind, age: sc.age, opponent: opp.id, what, onBp, offBp, value: (onBp - offBp) / 100, cut: null };
  };
  const neutral = row(sc.neutral, 'neutral');
  return [
    neutral,
    ...sc.breakers.map((b) => {
      const r = row(b.card, b.what);
      return { ...r, cut: neutral.value - r.value };
    }),
  ];
}

// ---------------------------------------------------------------------------------------------
// The run.

export interface MemberResult {
  kind: FormationKind;
  card: CardId;
  age: AgeId;
  row: MemberTest['row'];
  standIn: CardId | null;
  matches: number;
  value: Estimate;
}

export interface FormationsData {
  bots: { source: string; reason: string | null };
  members: MemberResult[];
  breakers: BreakerResult[];
  matches: number;
}

export async function runFormations(o: FormationsOptions, content: CompiledContent): Promise<Report<FormationsData>> {
  const ages = o.ages ?? signatureAges(content);
  const kinds = (o.kinds ?? activeFormations(content)).filter((k) => activeFormations(content).includes(k));
  const rep = startReport<FormationsData>('formations', 'Formations, links on and off (DESIGN A18.17.14 G6)', {
    mode: o.mode,
    pairsPerCard: o.pairsPerCard,
    matchesPerCard: o.pairsPerCard * 4,
    formations: kinds,
    ages,
    tier: o.tier,
    level: o.level,
    seed: o.seed,
    workers: o.workers,
    breakerSeeds: o.breakers ? o.breakerSeeds : 0,
    contentHash: content.hash,
  });
  const tests = kinds.flatMap((k) => memberTests(content, k, ages));
  const jobs = formationJobs(content, o, tests);
  const run = await runJobs(jobs, { workers: o.workers, ...(o.onProgress ? { onProgress: o.onProgress } : {}) });
  const played = playedResults(run.results);
  const byTag = new Map<string, JobResult[]>();
  for (const r of played) byTag.set(r.tag, [...(byTag.get(r.tag) ?? []), r]);
  const checks: Check[] = jobs.length > 0 ? [crashCheck('run.crashes', run.results)] : [];
  const members: MemberResult[] = [];
  for (const t of tests) {
    const on = byTag.get(tagOf(t, true)) ?? [];
    const off = byTag.get(tagOf(t, false)) ?? [];
    const value = formationValue(on, off);
    members.push({ kind: t.kind, card: t.card, age: t.age, row: t.row, standIn: t.standIn, matches: on.length + off.length, value });
    const label = `${t.kind}: its value to ${t.card} (${t.age}, ${t.row === 'card' ? 'card row' : `swap-out row vs ${t.standIn}`})`;
    checks.push(
      requireSamples(
        rangeCheck(`formation.${t.kind}.${t.card}`, label, value.value, G6_BAND.lo, G6_BAND.hi, { target: `+${G6_BAND.lo} to +${G6_BAND.hi} points`, show: () => fmtEstimate(value, 1, ' pts') }),
        value.n,
      ),
    );
  }
  for (const k of kinds) {
    const ms = members.filter((m) => m.kind === k && Number.isFinite(m.value.value));
    if (ms.length > 0) checks.push(infoCheck(`info.formation.${k}.mean`, `${k}: mean value over its ${ms.length} cards`, `${fmtNum(ms.reduce((a, m) => a + m.value.value, 0) / ms.length, 1)} points`));
  }
  const breakers: BreakerResult[] = [];
  if (o.breakers) {
    for (const k of kinds) {
      for (const age of ages) {
        const sc = breakerScenario(content, k, age);
        if (!sc) continue;
        const rs = runBreakers(content, sc, o.breakerSeeds);
        breakers.push(...rs);
        const neutral = rs[0] as BreakerResult;
        checks.push(infoCheck(`info.formation.${k}.${age}.neutral`, `${k} (${age}): its value against ${neutral.opponent} (neutral)`, `${fmtNum(neutral.value, 1)} points (on ${fmtNum(neutral.onBp / 100, 1)}%, off ${fmtNum(neutral.offBp / 100, 1)}%)`));
        for (const b of rs.slice(1)) {
          checks.push(
            rangeCheck(`formation.${k}.${age}.breaker.${b.opponent}`, `${k} (${age}): ${b.opponent} (${b.what}) cuts its value`, b.cut ?? Number.NaN, BREAKER_CUT, Number.POSITIVE_INFINITY, {
              target: `≥ ${BREAKER_CUT} points below the neutral ${fmtNum(neutral.value, 1)}`,
              show: (v) => `${fmtNum(v, 1)} points (value ${fmtNum(b.value, 1)})`,
            }),
          );
        }
      }
    }
  }
  const notes: string[] = [];
  if (run.botSource !== 'src/ai' && jobs.length > 0) notes.push(`Bots: the scripted Balanced proxy stood in for the AI (${run.botReason ?? 'src/ai unavailable'}). Results do not judge balance.`);
  return rep.finish(checks, { bots: { source: run.botSource, reason: run.botReason }, members, breakers, matches: run.results.length }, notes);
}

export function formationsSections(r: Report<FormationsData>): string[] {
  return [
    '## Per-card rows, formation on minus off',
    '',
    markdownTable(
      ['Formation', 'Card', 'Age', 'Row', 'Matches', 'Value [95% CI]', 'Target'],
      r.data.members.map((m) => [m.kind, m.card, m.age, m.row === 'card' ? 'card row' : `swap-out (${m.standIn})`, m.matches, fmtEstimate(m.value, 1, ' pts'), `+${G6_BAND.lo} to +${G6_BAND.hi}`]),
    ),
    '',
    '## Breakers (lane scenarios, formation on and off)',
    '',
    markdownTable(
      ['Formation', 'Age', 'Opponent', 'As', 'On', 'Off', 'Value', 'Cut', 'Target'],
      r.data.breakers.map((b) => [b.kind, b.age, b.opponent, b.what, `${fmtNum(b.onBp / 100, 1)}%`, `${fmtNum(b.offBp / 100, 1)}%`, fmtNum(b.value, 1), b.cut === null ? '-' : fmtNum(b.cut, 1), b.cut === null ? 'neutral' : `≥ ${BREAKER_CUT}`]),
    ),
    '',
    `Bots: ${r.data.bots.source}${r.data.bots.reason ? ` (${r.data.bots.reason})` : ''}. ${r.data.matches} matches.`,
  ];
}
