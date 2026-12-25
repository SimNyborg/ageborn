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
 * - **Forced rows.** A row identical on and off in every seed (0.0 [0.0, 0.0]: the bots never link the card's
 *   members, or the links never change a result) is played again with the subject the scripted Balanced proxy
 *   training the card in threes (`forcedJobs`); the forced row judges and the bots' row is reported (A18.17.14,
 *   2026-12-21).
 * - **Named breakers (scenarios).** Each formation fights a neutral opponent and each of its named breakers present in
 *   the age (A18.17.5's counter column, chosen by fields: arcs, Shatter and call-ins against a Shield Wall; leapers,
 *   shovers and arcs against a Phalanx; braced troops and slows against a Wedge; ricochet and splash, cleave and dazes
 *   against a Pack; siege bolts, melee and slows against the testudo; drop 2: artillery, lobs, chargers in the open and
 *   leapers against a Firing Line; artillery, lobs, splash and straight shooters against a Square, each beside a
 *   charger that makes the Square form) in a lane scenario (equal gold, L1), with the
 *   formation on and off. The formation's value against an opponent is its score on minus off (points); a breaker
 *   passes when it takes that value to ≤ 0, or cuts it by at least 5 points from the neutral opponent's (A18.17.14,
 *   2026-12-21: a breaker cannot cut more than the formation is worth).
 */
import type { AgeId, CardId, CompiledContent, FormationKind, FormationRole, Loadout, UnitDef } from '../../src/contracts';
import { BALANCED_GENERAL, playedResults, type JobResult, type MatchJob } from '../lib/jobs';
import { baselinePlan, cardTest, clonePlan, unitsOfAge, type Plan } from '../lib/plans';
import { runJobs } from '../lib/runner';
import { meanDiff, type Estimate } from '../lib/stats';
import { isLongRange } from '../proxies';
import { crashCheck, fmtEstimate, fmtNum, infoCheck, markdownTable, rangeCheck, requireSamples, startReport, type Check, type Report } from '../report';
import { hasCover, isArc, isCallIn, isLeaper, isLine, isMomentum, isShatter, isShooter, isShover, isSiegeRange, isSlow, isTestudo, signatureAges, summonOf } from './roles';
import { isLobOrArtillery, runLane, SCENARIO_SEEDS, type LaneGroup, type LaneSetup } from './scenarios';
import { signatureDrop } from '../lib/signatures';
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
  /** Play a forced row (the card trained in threes) for every row the bots never exercise (A18.17.14, 2026-12-21). */
  forced: boolean;
  /**
   * Formations whose rows always get a forced row, which judges them (PLAN-2 8.1 item 10: the bots field one charger
   * card per age, so a swap-out row cannot show a Wedge). Drop 2 on: the Wedge; drop 1 keeps its rows as they were.
   */
  forceKinds?: FormationKind[];
  onProgress?: (done: number, total: number) => void;
}

export function formationsDefaults(mode: FormationsMode): Omit<FormationsOptions, 'workers' | 'onProgress'> {
  return { mode, pairsPerCard: mode === 'full' ? 1000 : 100, kinds: null, ages: null, tier: 5, level: 7, seed: 1, breakers: true, breakerSeeds: SCENARIO_SEEDS, forced: true, forceKinds: forceKindsFor(signatureDrop()) };
}

/** The formations a drop's G6 always plays forced rows for (see `FormationsOptions.forceKinds`). */
export function forceKindsFor(drop: number): FormationKind[] {
  return drop >= 2 ? ['wedge'] : [];
}

/** A forced row's group: the card trained this many at a time. */
export const FORCED_GROUP = 3;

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
  /**
   * The forced row's front and plans when they differ (PLAN-2 8.1 item 10): the Phalanx's members link behind the age's
   * Cover troop, so its forced row trains {@link FORCED_FRONT} of it before each group, the subject's plan fielding it.
   */
  lead?: { card: CardId; n: number };
  forcedPlans?: [Plan, Plan];
}

/** The front a Phalanx forced row trains before each group of its member (two Cover troops). */
export const FORCED_FRONT = 2;

/** The age's Cover troop (the Shield Wall's member) a Phalanx forms behind, or undefined. */
function phalanxFront(content: CompiledContent, age: AgeId): UnitDef | undefined {
  return unitsOfAge(content, age).find((x) => x.formation === 'cover' && x.rarity !== 'legendary' && x.released !== false);
}

/** `plan` with `front` in its age's loadout: in place of the first unit of the front's group (not `keep`). */
function withFront(plan: Plan, age: AgeId, front: UnitDef, keep: CardId, content: CompiledContent): Plan {
  const out = clonePlan(plan);
  const l = out[age] as Loadout;
  if (l.units.includes(front.id)) return out;
  const i = l.units.findIndex((c) => c !== null && c !== keep && content.units[c]?.group === front.group);
  if (i >= 0) l.units[i] = front.id;
  return out;
}

/** The per-card rows of a formation's members in the given ages (members without a stand-in are left out). */
export function memberTests(content: CompiledContent, kind: FormationKind, ages: readonly AgeId[]): MemberTest[] {
  const out: MemberTest[] = [];
  const base = baselinePlan(content);
  for (const age of ages) {
    const loadout = base[age] as Loadout;
    for (const u of unitsOfAge(content, age).filter((x) => x.rarity !== 'legendary' && memberOf(content, x, kind))) {
      const front = kind === 'phalanx' ? phalanxFront(content, age) : undefined;
      const lead = front ? { lead: { card: front.id, n: FORCED_FRONT } } : {};
      if (!loadout.units.includes(u.id)) {
        const plans: [Plan, Plan] = [cardTest(content, u.id).plan, base];
        const forcedPlans: [Plan, Plan] | null = front ? [withFront(plans[0], age, front, u.id, content), base] : null;
        out.push({ kind, card: u.id, age, row: 'card', standIn: null, plans, ...lead, ...(forcedPlans ? { forcedPlans } : {}) });
        continue;
      }
      const standIn = unitsOfAge(content, age).find((x) => x.group === u.group && x.rarity !== 'legendary' && x.released !== false && !memberOf(content, x, kind) && !loadout.units.includes(x.id));
      if (!standIn) continue;
      const swapped = clonePlan(base);
      const l = swapped[age] as Loadout;
      l.units = l.units.map((c) => (c === u.id ? standIn.id : c));
      out.push({ kind, card: u.id, age, row: 'swap', standIn: standIn.id, plans: [base, swapped], ...lead, ...(front ? { forcedPlans: [withFront(base, age, front, u.id, content), swapped] as [Plan, Plan] } : {}) });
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

const forcedTagOf = (t: MemberTest, on: boolean): string => `g6.${t.kind}.${t.card}.forced.${on ? 'on' : 'off'}`;

/**
 * G6's forced rows (A18.17.14, 2026-12-21): where the bots never link a card's members, the row's subject is the
 * scripted Balanced proxy training the card in threes ({@link FORCED_GROUP}, `SeatSpec.group`) against tier V on
 * the same plans and seeds, formation on and off.
 */
export function forcedJobs(o: FormationsOptions, tests: readonly MemberTest[]): MatchJob[] {
  const jobs: MatchJob[] = [];
  const bot: MatchJob['seats'][number] = { kind: 'bot', generalId: BALANCED_GENERAL, tier: o.tier };
  for (const t of tests) {
    const forced: MatchJob['seats'][number] = { kind: 'proxy', proxy: 'balanced', group: { card: t.card, n: FORCED_GROUP, ...(t.lead ? { lead: t.lead } : {}) } };
    const format = `w1.${t.age}`;
    const plans = t.forcedPlans ?? t.plans;
    for (let k = 0; k < o.pairsPerCard; k += 1) {
      const seed = o.seed + k;
      for (const on of [true, false]) {
        const variant = on ? {} : { variant: offVariant(t.kind) };
        jobs.push({ id: jobs.length, tag: forcedTagOf(t, on), seed, format, level: o.level, plans: [plans[0], plans[1]], seats: [forced, bot], subject: 0, ...variant });
        jobs.push({ id: jobs.length, tag: forcedTagOf(t, on), seed, format, level: o.level, plans: [plans[1], plans[0]], seats: [bot, forced], subject: 1, ...variant });
      }
    }
  }
  return jobs;
}

/**
 * Whether the formation changed the row at all: some seed scores differently on and off. False when on and off
 * are identical in every seed (A18.17.14: the bots never link the card's members, or the links never change a
 * result), which reads 0.0 [0.0, 0.0] and calls for a forced row.
 */
export function exercised(on: readonly JobResult[], off: readonly JobResult[]): boolean {
  const b = seedScores(off);
  for (const [seed, v] of seedScores(on)) {
    const w = b.get(seed);
    if (w !== undefined && w !== v) return true;
  }
  return false;
}

/** Formations of `kind` the row's subject formed, a match (0 without matches). */
export function formedPer(rs: readonly JobResult[], kind: FormationKind): number {
  const xs = rs.filter((r) => r.subject !== null);
  if (xs.length === 0) return 0;
  return xs.reduce((a, r) => a + (r.summary.sides[r.subject as 0 | 1].formed?.[kind] ?? 0), 0) / xs.length;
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
  /** The variant that switches the protection off (default: the formation's {@link offVariant}). */
  off?: string;
}

const first = (us: readonly UnitDef[], f: (u: UnitDef) => boolean): UnitDef | undefined => us.filter((u) => u.rarity !== 'legendary').find(f);
const bounces = (u: UnitDef): boolean => u.attacks.some((a) => a.chain !== undefined || (a.splashRadius ?? 0) > 0);
const cleaves = (u: UnitDef): boolean => u.attacks.some((a) => a.cleave !== undefined);
const dazes = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'timeStop');
const braced = (u: UnitDef): boolean => u.abilities.some((a) => a.kind === 'brace');
const commonOf = (us: readonly UnitDef[], group: UnitDef['group']): UnitDef | undefined => us.find((u) => u.group === group && u.rarity === 'common' && !hasCover(u) && !u.abilities.some((a) => a.kind === 'raider'));

/**
 * The held set-up: side 1 holds at `flag` (the formation when it plays side 1, else its opponent), side 0 charges;
 * the opponent starts at p 520 against a held formation, at the flag when it holds itself; 60 s; no escorts.
 */
function held(side: 0 | 1, flag: number): Pick<BreakerScenario, 'escort' | 'oppEscort' | 'oppP' | 'hold' | 'seconds'> {
  return { escort: [], oppEscort: [], oppP: side === 1 ? 520 : flag, hold: [null, flag], seconds: 60 };
}

const groupCost = (content: CompiledContent, gs: readonly LaneGroup[]): number => gs.reduce((a, g) => a + g.count * (content.units[g.card]?.cost ?? 0), 0);

/**
 * G2's cover set-up around a Cover card: three of it with three of the age's straight Ranged Common 40 lu behind,
 * both sides on Charge behind a screen of three Infantry Commons; the neutral opponent is that straight shooter.
 * Held at a flag, the wall's shooters stand out of range and the wall's bonus never shows (SIM M2: on and off read
 * the same 14.2% against straight shooters, 2026-12-15).
 */
function wallScenario(content: CompiledContent, kind: FormationKind, age: AgeId, cover: UnitDef, off?: string): BreakerScenario | null {
  const us = unitsOfAge(content, age);
  const shooter = commonOf(us, 'ranged');
  const infantry = commonOf(us, 'infantry');
  if (!shooter || !infantry) return null;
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
    gold: groupCost(content, formation),
    neutral: shooter,
    breakers: [],
    ...(off ? { off } : {}),
  };
}

/** The testudo's set-up: one Legion card attacks; the opponent holds at 460; the neutral one is the Ranged Common. */
function shellScenario(content: CompiledContent, age: AgeId, legion: UnitDef): BreakerScenario | null {
  const shooter = commonOf(unitsOfAge(content, age), 'ranged');
  if (!shooter) return null;
  const formation = [{ card: legion.id, count: 1, p: 400 }];
  return { kind: 'testudo', age, formation, side: 0, ...held(0, 460), gold: groupCost(content, formation), neutral: shooter, breakers: [] };
}

/** The breaker scenario of a formation in an age (null when the age lacks its members). */
export function breakerScenario(content: CompiledContent, kind: FormationKind, age: AgeId): BreakerScenario | null {
  const us = unitsOfAge(content, age);
  const cost = (gs: readonly LaneGroup[]): number => groupCost(content, gs);
  const list = (pairs: [string, UnitDef | undefined][]): { what: string; card: UnitDef }[] => pairs.filter((p): p is [string, UnitDef] => p[1] !== undefined).map(([what, card]) => ({ what, card }));
  const infantry = commonOf(us, 'infantry');
  const heavy = commonOf(us, 'heavy');
  switch (kind) {
    case 'shieldWall': {
      const cover = first(us, (u) => memberOf(content, u, 'shieldWall'));
      const sc = cover ? wallScenario(content, kind, age, cover) : null;
      return sc && { ...sc, breakers: list([['arcs', first(us, isLongRange)], ['Shatter', first(us, isShatter)], ['call-in', first(us, isCallIn)]]) };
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
      return { kind, age, formation, side: 0, ...held(0, 480), gold: cost(formation), neutral: infantry, breakers: list([['braced', first(us, braced)], ['a slow', first(us, isSlow)]]) };
    }
    case 'pack': {
      const beast = us.filter((u) => u.rarity !== 'legendary' && u.formation === 'beast').sort((a, b) => a.cost - b.cost)[0];
      if (!beast || !infantry) return null;
      const n = Math.max(2, Math.ceil(3 / (beast.squad?.count ?? 1)));
      const formation = [{ card: beast.id, count: n, p: 300 }];
      return { kind, age, formation, side: 0, ...held(0, 480), gold: cost(formation), neutral: infantry, breakers: list([['ricochet or splash', first(us, bounces)], ['cleave', first(us, cleaves)], ['a daze', first(us, dazes)]]) };
    }
    case 'firingLine':
    case 'square': {
      // Drop 2 (A18.17.5, A18.17.17): three of the age's line card hold at 450 behind two Infantry Commons; the
      // opponent attacks behind the same screen with the line's gold. The Square needs a charge to form, so its
      // opponents come beside a charger at full run-up (uncounted): the neutral one is an Infantry Common.
      const line = first(us, isLine);
      if (!line || !infantry) return null;
      const formation = [{ card: line.id, count: 3, p: 450 }];
      const artillery = first(us, (u) => isLobOrArtillery(u) && (u.attacks[0]?.minRange ?? 0) > 0);
      const lob = first(us, (u) => isArc(u) && (u.attacks[0]?.minRange ?? 0) === 0);
      const shooter = first(us, (u) => isShooter(u) && !isLine(u) && !isArc(u) && !isSiegeRange(u));
      const charger = first(us, isMomentum);
      const base = { kind, age, formation, side: 1 as const, escort: [{ card: infantry.id, count: 2, p: 500 }], oppP: 400, hold: [null, 450] as [null, number], seconds: 60, gold: cost(formation) };
      if (kind === 'firingLine') {
        return { ...base, oppEscort: [{ card: infantry.id, count: 2, p: 480 }], neutral: shooter ?? infantry, breakers: list([['artillery', artillery], ['a lob', lob], ['a charger in the open', charger], ['a leaper', first(us, isLeaper)]]) };
      }
      if (!charger) return null;
      return { ...base, oppEscort: [{ card: charger.id, count: 1, p: 250, charged: true }], neutral: infantry, breakers: list([['artillery', artillery], ['a lob', lob], ['splash', first(us, (u) => bounces(u) && !isLine(u) && !isArc(u))], ['a shooter', shooter]]) };
    }
    case 'testudo': {
      const legion = first(us, isTestudo) ?? us.find(isTestudo);
      const sc = legion && heavy ? shellScenario(content, age, legion) : null;
      return sc && { ...sc, breakers: list([['siege bolts', us.find((u) => isSiegeRange(u) && u.attacks[0]?.coverPass === true)], ['melee', heavy], ['a slow', first(us, isSlow)]]) };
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

/** A breaker passes when it takes the formation's value to ≤ 0, or cuts it by ≥ 5 points (A18.17.14, 2026-12-21). */
export function breakerPasses(b: BreakerResult): boolean {
  return b.value <= 0 || (b.cut !== null && b.cut >= BREAKER_CUT);
}

/** Plays a formation scenario against the neutral opponent and each breaker, formation on and off. */
export function runBreakers(content: CompiledContent, sc: BreakerScenario, seeds: number): BreakerResult[] {
  const off = contentVariant(content, sc.off ?? offVariant(sc.kind));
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

/** G2's reading of a named breaker of Cover, the Shield Wall or the testudo: G6's cut on the threat's own scenario. */
export interface BreakerCut {
  /** The variant that took the protection away: `cover.off.<card>` or `testudo.off`. */
  off: string;
  neutral: BreakerResult;
  breaker: BreakerResult;
  pass: boolean;
}

/**
 * A breaker of Cover, the Shield Wall or the testudo (arcs, lobs, Shatter, call-ins, siege bolts) passes G2 by G6's
 * cut (A18.17.14's readings, 2026-12-21): in the threat's scenario (a wall of the Cover card with shooters behind it,
 * or the Legion's shell) the protection's value against the breaker falls to ≤ 0, or ≥ 5 points below its value
 * against the age's straight shooter. Null when the threat has neither Cover nor the testudo.
 */
export function breakerCut(content: CompiledContent, threat: UnitDef, counter: UnitDef, seeds: number = SCENARIO_SEEDS): BreakerCut | null {
  const sc = isTestudo(threat) ? shellScenario(content, threat.age, threat) : hasCover(threat) ? wallScenario(content, 'shieldWall', threat.age, threat, `cover.off.${threat.id}`) : null;
  if (!sc) return null;
  const [neutral, breaker] = runBreakers(content, { ...sc, breakers: [{ what: 'named counter', card: counter }] }, seeds) as [BreakerResult, BreakerResult];
  return { off: sc.off ?? offVariant(sc.kind), neutral, breaker, pass: breakerPasses(breaker) };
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
  /** False when on and off scored identically in every seed (the bots never linked the card's members). */
  exercised: boolean;
  /** The forced row (the card in threes), played when the bots' row was not exercised; it judges then. */
  forced: { matches: number; value: Estimate; exercised: boolean } | null;
  /** Formations of its kind the row's subject formed a match, formation on (bots' row; forced row when played). */
  formedPerMatch?: { bots: number; forced?: number };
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
    forcedGroup: o.forced ? FORCED_GROUP : 0,
    contentHash: content.hash,
  });
  const tests = kinds.flatMap((k) => memberTests(content, k, ages));
  const jobs = formationJobs(content, o, tests);
  const progress = o.onProgress ? { onProgress: o.onProgress } : {};
  const run = await runJobs(jobs, { workers: o.workers, ...progress });
  const byTag = new Map<string, JobResult[]>();
  const file = (rs: readonly JobResult[]): void => {
    for (const r of playedResults(rs)) byTag.set(r.tag, [...(byTag.get(r.tag) ?? []), r]);
  };
  file(run.results);
  const checks: Check[] = jobs.length > 0 ? [crashCheck('run.crashes', run.results)] : [];
  // Rows the bots never exercise get a forced row (the card in threes), which judges them.
  const force = new Set(o.forceKinds ?? []);
  const idle = tests.filter((t) => force.has(t.kind) || !exercised(byTag.get(tagOf(t, true)) ?? [], byTag.get(tagOf(t, false)) ?? []));
  const fjobs = o.forced ? forcedJobs(o, idle) : [];
  if (fjobs.length > 0) {
    const frun = await runJobs(fjobs, { workers: o.workers, ...progress });
    file(frun.results);
    checks.push(crashCheck('run.crashes.forced', frun.results));
  }
  const members: MemberResult[] = [];
  for (const t of tests) {
    const on = byTag.get(tagOf(t, true)) ?? [];
    const off = byTag.get(tagOf(t, false)) ?? [];
    const value = formationValue(on, off);
    const used = exercised(on, off);
    const fon = byTag.get(forcedTagOf(t, true)) ?? [];
    const foff = byTag.get(forcedTagOf(t, false)) ?? [];
    const forced = (force.has(t.kind) || !used) && fon.length + foff.length > 0 ? { matches: fon.length + foff.length, value: formationValue(fon, foff), exercised: exercised(fon, foff) } : null;
    const formedPerMatch = { bots: formedPer(on, t.kind), ...(forced ? { forced: formedPer(fon, t.kind) } : {}) };
    members.push({ kind: t.kind, card: t.card, age: t.age, row: t.row, standIn: t.standIn, matches: on.length + off.length, value, exercised: used, forced, formedPerMatch });
    const label = `${t.kind}: its value to ${t.card} (${t.age}, ${t.row === 'card' ? 'card row' : `swap-out row vs ${t.standIn}`})`;
    // PLAN-2 8.1 item 10: a row whose subject never formed its formation reads nothing of it
    const neverFormed = (n: number): string | undefined => (n === 0 ? `the ${t.kind} never formed in this row (formation on)` : undefined);
    const notes = (...xs: (string | undefined)[]): { note: string } | Record<string, never> => {
      const n = xs.filter((x): x is string => x !== undefined).join('; ');
      return n ? { note: n } : {};
    };
    const front = t.lead ? ` behind ${t.lead.n} × ${t.lead.card}` : '';
    const band = { target: `+${G6_BAND.lo} to +${G6_BAND.hi} points` };
    if (forced) {
      checks.push(
        requireSamples(
          rangeCheck(`formation.${t.kind}.${t.card}`, `${label}, forced row (the card in threes${front})`, forced.value.value, G6_BAND.lo, G6_BAND.hi, {
            ...band,
            show: () => fmtEstimate(forced.value, 1, ' pts'),
            ...notes(forced.exercised ? undefined : 'not exercised in threes either: on and off identical in every seed', neverFormed(formedPerMatch.forced ?? 0)),
          }),
          forced.value.n,
        ),
      );
      checks.push(
        infoCheck(
          `info.formation.${t.kind}.${t.card}.bots`,
          `${label}, the bots' row`,
          fmtEstimate(value, 1, ' pts'),
          [used ? 'reported: this formation is judged by its forced row (PLAN-2 8.1 item 10)' : 'not exercised: on and off identical in every seed', neverFormed(formedPerMatch.bots)].filter((x) => x).join('; '),
        ),
      );
    } else {
      checks.push(
        requireSamples(
          rangeCheck(`formation.${t.kind}.${t.card}`, label, value.value, G6_BAND.lo, G6_BAND.hi, {
            ...band,
            show: () => fmtEstimate(value, 1, ' pts'),
            ...notes(used ? undefined : 'not exercised: on and off identical in every seed', neverFormed(formedPerMatch.bots)),
          }),
          value.n,
        ),
      );
    }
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
          checks.push({
            id: `formation.${k}.${age}.breaker.${b.opponent}`,
            metric: `${k} (${age}): ${b.opponent} (${b.what}) breaks it`,
            target: `its value ≤ 0, or ≥ ${BREAKER_CUT} points below the neutral ${fmtNum(neutral.value, 1)}`,
            value: `value ${fmtNum(b.value, 1)}, cut ${fmtNum(b.cut ?? Number.NaN, 1)}`,
            verdict: breakerPasses(b) ? 'pass' : 'fail',
          });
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
      ['Formation', 'Card', 'Age', 'Row', 'Matches', 'Value [95% CI]', `Forced row (×${FORCED_GROUP})`, 'Target'],
      r.data.members.map((m) => [
        m.kind,
        m.card,
        m.age,
        m.row === 'card' ? 'card row' : `swap-out (${m.standIn})`,
        m.matches,
        `${fmtEstimate(m.value, 1, ' pts')}${m.exercised ? '' : ' (not exercised)'}`,
        m.forced ? `${fmtEstimate(m.forced.value, 1, ' pts')}${m.forced.exercised ? '' : ' (not exercised)'}` : '-',
        `+${G6_BAND.lo} to +${G6_BAND.hi}`,
      ]),
    ),
    '',
    '## Breakers (lane scenarios, formation on and off)',
    '',
    markdownTable(
      ['Formation', 'Age', 'Opponent', 'As', 'On', 'Off', 'Value', 'Cut', 'Target'],
      r.data.breakers.map((b) => [b.kind, b.age, b.opponent, b.what, `${fmtNum(b.onBp / 100, 1)}%`, `${fmtNum(b.offBp / 100, 1)}%`, fmtNum(b.value, 1), b.cut === null ? '-' : fmtNum(b.cut, 1), b.cut === null ? 'neutral' : `value ≤ 0 or cut ≥ ${BREAKER_CUT}`]),
    ),
    '',
    `Bots: ${r.data.bots.source}${r.data.bots.reason ? ` (${r.data.bots.reason})` : ''}. ${r.data.matches} matches.`,
  ];
}
