/**
 * Fort match jobs for `tools/forts.ts` (DESIGN A16.14.9): one headless match with a Fort card of a given
 * kind per side and age, seats that are tier bots (optionally with the AI's forced-placement rule or
 * locked to Hold) or scripted proxies (optionally with the turtle fort hook), and per-side fort numbers:
 * placements, forts destroyed and decayed, levies, bounty given away, kill and damage shares.
 *
 * Jobs are plain data so they cross worker threads (`fortWorker.ts`). Bots are always labelled AI.
 */
import type { AgeId, BotController, CardId, CompiledContent, FormatId, FortKind, MatchConfig, Side, SimEvent } from '../../src/contracts';
import { botProfile, createBot } from '../../src/ai';
import { createSim } from '../../src/sim';
import { createProxy, FortTurtleDriver, HoldDriver, MintDriver, STRATEGIES, type MintDriverOptions, type ProxyId } from '../proxies';
import { contentVariant } from '../signatures/variants';
import { HeadlessMatch } from './driver';
import { baselinePlan, clonePlan, sideConfig, type Plan } from './plans';

/** A fort kind for a side, or none (an empty Fort slot). */
export type FortChoice = FortKind | 'none';

export type FortSeat =
  | { kind: 'bot'; tier: number; generalId: string; rules?: string[]; hold?: boolean }
  | { kind: 'proxy'; proxy: ProxyId; turtle?: boolean; mint?: MintSeat };

/**
 * The Mint proxies' placement (queue item 42, design 5.5; `MintDriver`): `rush` places from 0:20 while no enemy ground
 * unit is within 600 lu of the gate, saving for it, on the most rearward safe Home pad; `pad0` re-places on pad 0
 * (p 160) whenever the rules allow.
 */
export type MintSeat = 'rush' | 'pad0';
export const MINT_SEATS: Record<MintSeat, MintDriverOptions> = {
  rush: { fromTick: 400, clearLu: 600, pad: 'rear', save: true },
  pad0: { fromTick: 0, clearLu: null, pad: 0, save: false },
};

export interface FortJob {
  id: number;
  tag: string;
  seed: number;
  format: FormatId;
  level: number;
  seats: [FortSeat, FortSeat];
  forts: [FortChoice, FortChoice];
  /** The side that plays the tested row (null for mirrors). */
  subject: Side | null;
  /** A content variant every side plays (`tools/signatures/variants.ts`; `forts --variant`, a diagnosis run). */
  variant?: string;
}

export interface FortSideStats {
  placed: number;
  gold: number;
  destroyed: number;
  decayed: number;
  levies: number;
  bountyGiven: number;
  /** Enemy units killed: all, and by forts, towers, traps and levies. */
  kills: number;
  fortKills: number;
  /** The Mint (queue item 42; zero without `--mint`): gold paid out (milli), payouts, Mints that closed empty, Mints that paid back their cost. */
  mintGold: number;
  mintPayouts: number;
  mintEmptied: number;
  mintPaidBack: number;
  /**
   * Who built the Mint (queue item 42, phase 4): Mints placed while the side was ahead (its base 5+ points healthier than
   * the foe's, or within 5 points with the larger army by cost), and of those how many paid back; the rest were placed
   * level or behind.
   */
  mintAhead: number;
  mintAheadPaid: number;
  mintBehind: number;
  mintBehindPaid: number;
  /**
   * Snowball and income rows (queue item 42 phase 4, design 5.5): the tick of the side's 3rd evolve, or the window's
   * last one when it has fewer (Short War: the 2nd), null if it never made it; the gold it earned in the match (milli: passive income, bounties and Mint payouts; the start gold apart),
   * and its base HP % when Overdrive began (null if the match ended before).
   */
  evolve3Tick: number | null;
  goldEarned: number;
  hpPctAtOverdrive: number | null;
}

export interface FortResult {
  id: number;
  tag: string;
  seed: number;
  subject: Side | null;
  winner: Side | null;
  bell: boolean;
  ticks: number;
  sides: [FortSideStats, FortSideStats];
  ms: number;
  error?: string;
}

/** The Fort card of `kind` in an age, or null. */
export function fortCardOf(content: CompiledContent, age: AgeId, kind: FortKind): CardId | null {
  return Object.values(content.forts ?? {}).find((f) => f.age === age && f.fortKind === kind)?.id ?? null;
}

/** `base` with every age's Fort slot set to that age's card of `kind` (or empty). */
export function planWithForts(content: CompiledContent, base: Plan, kind: FortChoice): Plan {
  const p = clonePlan(base);
  for (const age of Object.keys(p) as AgeId[]) {
    const l = p[age];
    if (l) l.fort = kind === 'none' ? null : fortCardOf(content, age, kind);
  }
  return p;
}

const emptyStats = (): FortSideStats => ({ placed: 0, gold: 0, destroyed: 0, decayed: 0, levies: 0, bountyGiven: 0, kills: 0, fortKills: 0, mintGold: 0, mintPayouts: 0, mintEmptied: 0, mintPaidBack: 0, mintAhead: 0, mintAheadPaid: 0, mintBehind: 0, mintBehindPaid: 0, evolve3Tick: null, goldEarned: 0, hpPctAtOverdrive: null });

function seatLabel(s: FortSeat): string {
  return s.kind === 'bot' ? `AI ${s.generalId} T${s.tier}` : `Proxy ${s.proxy}${s.mint ? ' + Mint' : ''}`;
}

function controllerFor(content: CompiledContent, job: FortJob, side: Side): BotController {
  const s = job.seats[side];
  if (s.kind === 'proxy') {
    const p = createProxy(s.proxy, content, side, job.seed, job.format);
    if (s.mint) return new MintDriver(p, MINT_SEATS[s.mint]);
    return s.turtle ? new FortTurtleDriver(p) : p;
  }
  const prof = botProfile(content, { generalId: s.generalId, tier: s.tier });
  const bot = createBot({ ...prof, openings: [...prof.openings, ...(s.rules ?? [])] }, side, job.seed, content);
  return s.hold ? new HoldDriver(bot) : bot;
}

/** Plays one fort job to the end. */
export function playFortJob(job: FortJob, content: CompiledContent): FortResult {
  const t0 = performance.now();
  const base = baselinePlan(content);
  const planOf = (s: FortSeat): Plan => (s.kind === 'proxy' ? STRATEGIES[s.proxy].plan(content) : base);
  const plans = [0, 1].map((i) => planWithForts(content, planOf(job.seats[i] as FortSeat), job.forts[i] as FortChoice));
  const cfg: MatchConfig = {
    seed: job.seed,
    format: job.format,
    content,
    sides: [
      sideConfig(content, plans[0] as Plan, { level: job.level, label: seatLabel(job.seats[0]), isBot: true }),
      sideConfig(content, plans[1] as Plan, { level: job.level, label: seatLabel(job.seats[1]), isBot: true }),
    ],
  };
  const sim = createSim(cfg);
  const match = new HeadlessMatch(sim, [
    { side: 0, controller: controllerFor(content, job, 0) },
    { side: 1, controller: controllerFor(content, job, 1) },
  ]);
  const st: [FortSideStats, FortSideStats] = [emptyStats(), emptyStats()];
  const forts = new Map<number, Side>();
  const fortish = (card: CardId | null): boolean => !!card && (!!content.forts[card] || content.units[card]?.levy === true);
  // The Mint: one fort per side stands at a time, so a side's payouts belong to its last placed fort.
  type MintRun = { cost: number; paid: number; ahead: boolean };
  const mintOf: [MintRun | null, MintRun | null] = [null, null];
  const armyCost = (side: Side): number => {
    let c = 0;
    for (const u of sim.state.units) if (u.side === side && !u.fort && !u.summoned && u.hp > 0) c += content.units[u.card]?.cost ?? 0;
    return c;
  };
  const aheadAt = (side: Side): boolean => {
    const me = sim.state.sides[side];
    const foe = sim.state.sides[(1 - side) as Side];
    const d = Math.trunc((me.baseHp * 100) / me.baseMaxHp) - Math.trunc((foe.baseHp * 100) / foe.baseMaxHp);
    if (d >= 5) return true;
    if (d <= -5) return false;
    return armyCost(side) > armyCost((1 - side) as Side);
  };
  const evolves: [number, number] = [0, 0];
  // The 3rd evolve (design 5.5), or the window's last one when it has fewer (Short War: 3 ages, 2 evolves).
  const evolveMark = Math.max(1, Math.min(3, (content.formats[job.format]?.ages.length ?? 4) - 1));
  const hpPct = (side: Side): number => Math.trunc((sim.state.sides[side].baseHp * 100) / sim.state.sides[side].baseMaxHp);
  match.run({
    onEvents: (ev: readonly SimEvent[]) => {
      for (const e of ev) {
        if (e.e === 'goldEarned') st[e.side].goldEarned += e.amount;
        else if (e.e === 'ageUp') {
          evolves[e.side] += 1;
          if (evolves[e.side] === evolveMark) st[e.side].evolve3Tick = sim.state.tick;
        } else if (e.e === 'phaseChanged' && e.phase === 'overdrive') {
          st[0].hpPctAtOverdrive = hpPct(0);
          st[1].hpPctAtOverdrive = hpPct(1);
        }
        if (e.e === 'fortPlaced') {
          forts.set(e.id, e.side);
          st[e.side].placed += 1;
          st[e.side].gold += e.cost;
          const ahead = content.forts[e.card]?.mint ? aheadAt(e.side) : false;
          mintOf[e.side] = content.forts[e.card]?.mint ? { cost: e.cost * 1000, paid: 0, ahead } : null;
          if (content.forts[e.card]?.mint) st[e.side][ahead ? 'mintAhead' : 'mintBehind'] += 1;
        } else if (e.e === 'goldEarned' && e.reason === 'mint') {
          const m = mintOf[e.side];
          st[e.side].mintGold += e.amount;
          st[e.side].mintPayouts += 1;
          if (m) {
            if (m.paid < m.cost && m.paid + e.amount >= m.cost) {
              st[e.side].mintPaidBack += 1;
              st[e.side][m.ahead ? 'mintAheadPaid' : 'mintBehindPaid'] += 1;
            }
            m.paid += e.amount;
          }
        } else if (e.e === 'fortEmptied') {
          const s = forts.get(e.id);
          if (s !== undefined) st[s].mintEmptied += 1;
        } else if (e.e === 'unitSpawned') {
          if (e.from !== undefined && forts.has(e.from)) st[e.side].levies += 1;
        } else if (e.e === 'fortDecayed') {
          const s = forts.get(e.id);
          if (s !== undefined) st[s].decayed += 1;
        } else if (e.e === 'died') {
          const s = forts.get(e.id);
          if (s !== undefined) {
            if (e.killerKind !== 'decay') st[s].destroyed += 1;
            st[s].bountyGiven += e.bountyGold;
            continue;
          }
          if (e.killerSide === null || e.killerSide === e.side) continue;
          st[e.killerSide].kills += 1;
          if (fortish(e.killerCard)) st[e.killerSide].fortKills += 1;
        }
      }
    },
  });
  const o = sim.state.outcome;
  return { id: job.id, tag: job.tag, seed: job.seed, subject: job.subject, winner: o ? o.winner : null, bell: o?.reason === 'finalBell', ticks: sim.state.tick, sides: st, ms: performance.now() - t0 };
}

/** `playFortJob` that reports a thrown match as an error result instead of failing the batch. */
export function playFortJobSafe(job: FortJob, content: CompiledContent): FortResult {
  try {
    return playFortJob(job, job.variant ? contentVariant(content, job.variant) : content);
  } catch (e) {
    return { id: job.id, tag: job.tag, seed: job.seed, subject: job.subject, winner: null, bell: false, ticks: 0, sides: [emptyStats(), emptyStats()], ms: 0, error: e instanceof Error ? (e.stack ?? e.message) : String(e) };
  }
}
