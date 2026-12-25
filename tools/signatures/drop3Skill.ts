/**
 * Drop 3's SK rows (DESIGN A18.17.18 "SK (item 58)", PLAN-3 6.10), beside the skill board (`tools/skill.ts`, which
 * F2-GATES owns until F2 closes; the hooks request asks to put these rows on the board then).
 *
 * - **SK1** (200 a row) and **the two-rule-script row** (`steady_ctrbank` against `steady`, 800 paired) in `w2.modern`
 *   and `w1.future`, drop 3 against the reference content.
 * - **SK2** at smoke size at X3 (the board's round robin, run by the board on `--signatures 3`; listed here).
 * - **The SK3 levers** `dive_hold`, `emp_window`, `fuse_snipe`, `bait_cycle`, `split_wave`: each one habit on top of
 *   the reference script, as a driver that wraps the script's controller (the board's own levers are strategy flags in
 *   `tools/proxies.ts`; these read drop 3's observation fields, so they live here). Each runs three rows: the lever
 *   against its base (+3 to +12, reported until item 58's phase C), its **SK13 row** (the board's decision-5 method:
 *   the same lever deciding every 3 s, within 10 points of the fast one) and a **human-latency row** (deciding every
 *   1.2-2.5 s, plus 0.5-1.0 s of drag on a power cast; within 10 points of the fast one).
 *
 * Every pairing plays both seats on the same seed (A on side 0, then on side 1), the board's paired estimate.
 */
import type { BotController, Command, CompiledContent, FormatId, Observation, Side, SimEvent } from '../../src/contracts';
import { randRange, seedSfc32, type Sfc32State } from '../../src/core/rng';
import { createSim } from '../../src/sim';
import { HeadlessMatch } from '../lib/driver';
import { matchTickCap } from '../lib/jobs';
import { type Plan, sideConfig } from '../lib/plans';
import { type ProxyId, ScriptedPlayer, STRATEGIES, type Strategy } from '../proxies';
import { Drop3Tally, type Drop3Counts } from './drop3Events';

/** The five SK3 levers drop 3 adds. */
export const SK3_LEVERS = ['dive_hold', 'emp_window', 'fuse_snipe', 'bait_cycle', 'split_wave'] as const;
export type Sk3Lever = (typeof SK3_LEVERS)[number];

/** How a lever's seat decides: as fast as the script (0.5 s), the board's SK13 3 s, or a human's 1.2-2.5 s plus drag. */
export type Pace = 'fast' | 'sk13' | 'human';

/** The formats of drop 3's SK rows. */
export const SK3_FORMATS: readonly FormatId[] = ['w2.modern', 'w1.future'];

/** Section 4's sizes and targets for drop 3's rows. */
export const SK3_SIZES = { sk1: 200, script: 800, lever: 800, smoke: 40 } as const;
export const SK3_TARGETS = { lever: { min: 3, max: 12 }, paceWithin: 10, sk2: { noWorse: 0, aim: -5 } } as const;

const TICK_MS = 50;
const lu = (n: number): number => n * 1000;

/** A seat of a drop-3 SK row: a board script, optionally with a lever and a pace. */
export interface Seat3 {
  script: ProxyId;
  /** Overrides on the script (the held ball `dive_hold` compares against). */
  with?: Partial<Strategy>;
  lever?: Sk3Lever;
  pace?: Pace;
}

/** One drop-3 SK row: A against B, paired, in each of its formats. */
export interface SkRow3 {
  id: string;
  /** The board row it belongs to. */
  board: 'SK1' | 'SK2' | 'SK3' | 'SK13';
  a: Seat3;
  b: Seat3;
  matches: number;
  formats: readonly FormatId[];
  /** `lever`: +3 to +12; `pace`: within 10 points of `of`'s fast row; `report`: the value only. */
  judge: { kind: 'lever' } | { kind: 'pace'; of: string } | { kind: 'report' };
  /** Also played on the reference content (SK1 and the script row: drop 3 against the reference). */
  reference?: boolean;
}

/** `dive_hold`'s base: the reference script holding its ball at the flag (A18.4.2's 800). */
const HELD: Partial<Strategy> = { stance: 'flagBall', holdP: 800 };

/** The base each lever plays against (a lever is one habit on top of it). */
const LEVER_BASE: Readonly<Record<Sk3Lever, Seat3>> = {
  dive_hold: { script: 'steady_ctrbank', with: HELD },
  emp_window: { script: 'steady_ctrbank' },
  fuse_snipe: { script: 'steady_ctrbank' },
  bait_cycle: { script: 'steady_ctrbank' },
  split_wave: { script: 'steady_ctrbank' },
};

/** Drop 3's SK rows, in the board's order. */
export function drop3SkRows(o: { smoke?: boolean } = {}): SkRow3[] {
  const n = (x: number): number => (o.smoke === true ? SK3_SIZES.smoke : x);
  const rows: SkRow3[] = [];
  for (const p of ['steady_ctrbank', 'steady_wave', 'steady_counter'] as const) {
    rows.push({ id: `sk1.${p}`, board: 'SK1', a: { script: p }, b: { script: 'steady' }, matches: n(SK3_SIZES.sk1), formats: SK3_FORMATS, judge: { kind: 'report' }, reference: true });
  }
  rows.push({ id: 'sk1.script', board: 'SK1', a: { script: 'steady_ctrbank' }, b: { script: 'steady' }, matches: n(SK3_SIZES.script), formats: SK3_FORMATS, judge: { kind: 'report' }, reference: true });
  for (const lv of SK3_LEVERS) {
    const base = LEVER_BASE[lv];
    const id = `sk3.${lv}`;
    rows.push({ id, board: 'SK3', a: { ...base, lever: lv }, b: base, matches: n(SK3_SIZES.lever), formats: SK3_FORMATS, judge: { kind: 'lever' } });
    rows.push({ id: `${id}.sk13`, board: 'SK13', a: { ...base, lever: lv, pace: 'sk13' }, b: base, matches: n(SK3_SIZES.lever), formats: SK3_FORMATS, judge: { kind: 'pace', of: id } });
    rows.push({ id: `${id}.human`, board: 'SK13', a: { ...base, lever: lv, pace: 'human' }, b: base, matches: n(SK3_SIZES.lever), formats: SK3_FORMATS, judge: { kind: 'pace', of: id } });
  }
  return rows;
}

/** A row's verdict from its paired score (A's points, 0-100) and, for a pace row, its fast row's points. */
export function skVerdict(row: SkRow3, points: number, fastPoints?: number): boolean | null {
  if (row.judge.kind === 'report') return null;
  if (row.judge.kind === 'lever') return points - 50 >= SK3_TARGETS.lever.min && points - 50 <= SK3_TARGETS.lever.max;
  if (fastPoints === undefined) return null;
  return Math.abs(points - fastPoints) <= SK3_TARGETS.paceWithin;
}

// ---------------------------------------------------------------------------------------------
// The lever drivers. Each wraps the script's controller: it passes the script's commands and adds or replaces a few.

type Unit = Observation['units'][number];
const mine = (o: Observation): Unit[] => o.units.filter((u) => u.side === o.side);
const foes = (o: Observation): Unit[] => o.units.filter((u) => u.side !== o.side);
const stance = (o: Observation, mode: 'charge' | 'hold', holdP?: number): Command => ({ t: 'stance', side: o.side, mode, ...(holdP !== undefined ? { holdP } : {}) });

/** The base of every lever driver: the script's commands, with its stance commands dropped while the lever steers. */
abstract class LeverDriver implements BotController {
  readonly snapshotDelayTicks: number;
  /** How often the lever acted (for the tests and the event rows). */
  readonly acted = { times: 0 };
  constructor(protected readonly inner: BotController) {
    this.snapshotDelayTicks = inner.snapshotDelayTicks;
  }
  onTick(obs: Observation): Command[] {
    const base = this.inner.onTick(obs);
    return this.steer(obs, base);
  }
  protected abstract steer(obs: Observation, base: Command[]): Command[];
}

/**
 * `dive_hold`: a held ball that breaks its hold on the shadow. While a foe diver's locked point is over one of its own
 * troops it charges (the ball moves off the strip); once the strike has landed it holds again.
 */
export class DiveHoldDriver extends LeverDriver {
  private breaking = false;
  constructor(inner: BotController, private readonly holdP: number) {
    super(inner);
  }
  protected steer(obs: Observation, base: Command[]): Command[] {
    const own = mine(obs);
    const under = foes(obs).some((f) => f.diving !== undefined && f.diving.impactTick > obs.tick && own.some((u) => Math.abs(u.p - (f.diving?.p ?? 0)) <= lu((f.diving?.halfLu ?? 0) + 20)));
    if (under && !this.breaking) {
      this.breaking = true;
      this.acted.times += 1;
      return [...base.filter((c) => c.t !== 'stance'), stance(obs, 'charge')];
    }
    if (!under && this.breaking) {
      this.breaking = false;
      return [...base.filter((c) => c.t !== 'stance'), stance(obs, 'hold', this.holdP)];
    }
    return this.breaking ? base.filter((c) => c.t !== 'stance') : base;
  }
}

/** `emp_window`: charges while a foe hardlight wall is switched off (its own EMP's window), else the script's stance. */
export class EmpWindowDriver extends LeverDriver {
  private open = false;
  protected steer(obs: Observation, base: Command[]): Command[] {
    const off = foes(obs).some((f) => f.coverOff === true);
    if (off && !this.open) {
      this.open = true;
      this.acted.times += 1;
      return [...base.filter((c) => c.t !== 'stance'), stance(obs, 'charge')];
    }
    if (!off) this.open = false;
    return this.open ? base.filter((c) => c.t !== 'stance') : base;
  }
}

/**
 * `fuse_snipe`: a charge stuck on its own troop is answered with the Field power on the planter before the blast
 * (a dead or stunned planter's charge is a dud, A18.17.18), when the power is reloaded and the planter is visible.
 */
export class FuseSnipeDriver extends LeverDriver {
  private readonly tried = new Set<number>();
  protected steer(obs: Observation, base: Command[]): Command[] {
    const power = obs.me.powers.field;
    if (!power || power.ppm < 1_000_000 || obs.tick < obs.me.powerLockoutUntil) return base;
    for (const u of mine(obs)) {
      if (u.fuse === undefined || u.fuse.tick <= obs.tick || this.tried.has(u.fuse.by)) continue;
      const planter = obs.units.find((x) => x.id === u.fuse?.by);
      if (!planter) continue;
      this.tried.add(u.fuse.by);
      this.acted.times += 1;
      return [...base.filter((c) => c.t !== 'power'), { t: 'power', side: obs.side, slot: 'field', p: planter.p }];
    }
    return base;
  }
}

/**
 * `bait_cycle`: while a foe primed card shows its glint, it holds its wave and sends one cheap troop to spend the
 * cycle; once the glint is gone it goes back to the script (whose bank then goes in).
 */
export class BaitCycleDriver extends LeverDriver {
  private readonly baitedFor = new Set<number>();
  constructor(inner: BotController, private readonly content: CompiledContent) {
    super(inner);
  }
  protected steer(obs: Observation, base: Command[]): Command[] {
    const glint = foes(obs).filter((f) => f.primed === true);
    if (glint.length === 0) return base;
    const out: Command[] = base.filter((c) => c.t !== 'train' && c.t !== 'stance');
    if (obs.me.stance !== 'hold') out.push(stance(obs, 'hold', obs.me.holdP));
    const fresh = glint.find((g) => !this.baitedFor.has(g.id));
    if (fresh) {
      let slot = -1;
      let cost = Number.POSITIVE_INFINITY;
      obs.me.tray.forEach((c, i) => {
        const u = c ? this.content.units[c] : undefined;
        if (u && u.cost < cost && u.cost * 1000 <= obs.me.gold) {
          slot = i;
          cost = u.cost;
        }
      });
      if (slot >= 0) {
        this.baitedFor.add(fresh.id);
        this.acted.times += 1;
        out.push({ t: 'train', side: obs.side, slot: slot as 0 });
      }
    }
    return out;
  }
}

/**
 * `split_wave`: the script's banked wave (several trains in one decision) goes in two halves, the second 3 s after
 * the first, so one dive, fuse or pulse catches half of it.
 */
export class SplitWaveDriver extends LeverDriver {
  private held: { at: number; cmds: Command[] } | null = null;
  protected steer(obs: Observation, base: Command[]): Command[] {
    const out: Command[] = [];
    if (this.held && obs.tick >= this.held.at) {
      out.push(...this.held.cmds);
      this.held = null;
    }
    const trains = base.filter((c) => c.t === 'train');
    if (trains.length >= 4 && this.held === null) {
      const half = Math.ceil(trains.length / 2);
      this.held = { at: obs.tick + 60, cmds: trains.slice(half) };
      this.acted.times += 1;
      out.push(...base.filter((c) => c.t !== 'train'), ...trains.slice(0, half));
      return out;
    }
    out.push(...base);
    return out;
  }
}

/**
 * A human's pace: the wrapped controller sees an observation only every 1.2-2.5 s (drawn per decision), and a power
 * cast it issues goes out 0.5-1.0 s later (the drag of aiming it). Deterministic on its own seed stream.
 */
export class HumanPaceDriver implements BotController {
  readonly snapshotDelayTicks: number;
  private next = 0;
  private readonly rng: Sfc32State;
  private readonly casts: { at: number; cmd: Command }[] = [];
  constructor(
    private readonly inner: BotController,
    seed: string,
    private readonly gapTicks: readonly [number, number] = [24, 50],
    private readonly dragTicks: readonly [number, number] = [10, 20],
  ) {
    this.snapshotDelayTicks = inner.snapshotDelayTicks;
    this.rng = seedSfc32(`human:${seed}`);
  }
  onTick(obs: Observation): Command[] {
    const out: Command[] = [];
    while (this.casts.length > 0 && (this.casts[0]?.at ?? Infinity) <= obs.tick) out.push((this.casts.shift() as { cmd: Command }).cmd);
    if (obs.tick < this.next) return out;
    this.next = obs.tick + randRange(this.rng, this.gapTicks[0], this.gapTicks[1]);
    for (const c of this.inner.onTick(obs)) {
      if (c.t === 'power') this.casts.push({ at: obs.tick + randRange(this.rng, this.dragTicks[0], this.dragTicks[1]), cmd: c });
      else out.push(c);
    }
    return out;
  }
}

/** The controller of a seat. */
export function seatController(content: CompiledContent, s: Seat3, side: Side, seed: number, format: FormatId): BotController {
  const base = STRATEGIES[s.script];
  const strategy: Strategy = { ...base, ...(s.with ?? {}), ...(s.pace === 'sk13' ? { decisionTicks: 60 } : {}) };
  let c: BotController = new ScriptedPlayer(strategy, content, side, seed, format);
  switch (s.lever) {
    case 'dive_hold':
      c = new DiveHoldDriver(c, strategy.holdP ?? 800);
      break;
    case 'emp_window':
      c = new EmpWindowDriver(c);
      break;
    case 'fuse_snipe':
      c = new FuseSnipeDriver(c);
      break;
    case 'bait_cycle':
      c = new BaitCycleDriver(c, content);
      break;
    case 'split_wave':
      c = new SplitWaveDriver(c);
      break;
    default:
      break;
  }
  return s.pace === 'human' ? new HumanPaceDriver(c, `${s.script}:${s.lever ?? '-'}:${seed}:${side}`) : c;
}

/** One paired seed: A on side 0, then on side 1. */
export interface Pair3 {
  seed: number;
  format: FormatId;
  /** A's score over the two matches (0, 0.5 or 1 each), 0-2. */
  aScore: number;
  counts: Drop3Counts[];
  ticks: number[];
}

/** Plays one seed of a row both ways (A on side 0, then side 1) on `content`. */
export function playPair3(content: CompiledContent, a: Seat3, b: Seat3, seed: number, format: FormatId, level = 7): Pair3 {
  const res: Pair3 = { seed, format, aScore: 0, counts: [], ticks: [] };
  for (const aSide of [0, 1] as const) {
    const seats: [Seat3, Seat3] = aSide === 0 ? [a, b] : [b, a];
    const plans = seats.map((s) => (s.with?.plan ?? STRATEGIES[s.script].plan)(content)) as [Plan, Plan];
    const sim = createSim({
      seed,
      format,
      content,
      sides: [sideConfig(content, plans[0], { level, label: 'A', isBot: false }), sideConfig(content, plans[1], { level, label: 'B', isBot: false })],
    });
    const tally = new Drop3Tally(content);
    const outcome = new HeadlessMatch(sim, [
      { side: 0, controller: seatController(content, seats[0], 0, seed, format) },
      { side: 1, controller: seatController(content, seats[1], 1, seed, format) },
    ]).run({ maxTicks: matchTickCap(content, format), onEvents: (ev: readonly SimEvent[]) => tally.push(ev) });
    const w = outcome?.winner ?? null;
    res.aScore += w === null ? 0.5 : w === aSide ? 1 : 0;
    res.counts.push(tally.finish());
    res.ticks.push(sim.state.tick);
  }
  return res;
}

/** A row's paired points (A's win rate, 0-100) over its pairs. */
export const pairPoints = (pairs: readonly Pair3[]): number => (pairs.length > 0 ? (pairs.reduce((s, p) => s + p.aScore, 0) * 50) / pairs.length : Number.NaN);

/** Match time in seconds (for the reports). */
export const seconds = (ticks: number): number => (ticks * TICK_MS) / 1000;

/** The cards a lever needs on the foe's side to do anything (lesson 19: a lever row whose trigger never shows fails). */
export const LEVER_TRIGGER: Readonly<Record<Sk3Lever, keyof Drop3Counts>> = {
  dive_hold: 'diveLock',
  emp_window: 'hardlightOff',
  fuse_snipe: 'fuseStuck',
  bait_cycle: 'primedOn',
  split_wave: 'cycles',
};

