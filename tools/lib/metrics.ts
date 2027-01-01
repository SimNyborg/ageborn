/**
 * Per-match metrics for the balance tools, reduced from the `SimEvent` stream (DESIGN B3 events,
 * A2.14 metrics): evolve timings, kills by killer kind (turret share), damage and gold per card
 * (damage per gold), power casts and hits (coverage), rejected commands, and the outcome; plus the
 * A2.9.12 power metrics (gold paid for powers, card value killed by powers, one record per cast and
 * the casts of every age stay).
 *
 * The reducer is pure: the same events give the same summary, so worker threads can return compact
 * summaries instead of event logs. Units follow B3: damage in centi-HP, positions in milli-lu.
 */
import type { AgeId, CardId, CompiledContent, FormatId, FormationKind, KillerKind, MatchOutcome, Side, SimEvent } from '../../src/contracts';

export type KillKind = KillerKind | 'other';

/**
 * One cast (A2.9.12): [power, slot (0 Home, 1 Field), enemy card value it killed (for a buff: killed by
 * the units it buffed while the buff lasted, the A2.9.12 buff value), the enemy's on-lane army
 * value when it was cast, the card value of the enemies it touched, how many it touched, cost paid].
 * Card values are whole gold and leave summons out.
 */
export type CastRecord = [CardId, 0 | 1, number, number, number, number, number];

/** One age stay (A2.9.12): [age index in the window, seconds, casts, Field casts]. */
export type StayRecord = [number, number, number, number];

/** The A2.9.12 power metrics of one side. */
export interface PowerStats {
  /** Whole gold paid for casts (the effective cost). */
  gold: number;
  /** Enemy card value killed (summons excluded): by anything, and by this side's powers. */
  killValue: number;
  powerKillValue: number;
  casts: CastRecord[];
  stays: StayRecord[];
}

export interface SideStats {
  /** Tick of every `ascendStart` (the moment Evolve is pressed), in order. */
  evolveTicks: number[];
  /** Tick of every `ageUp`, keyed by the age reached. */
  ageUpTicks: Partial<Record<AgeId, number>>;
  /** Enemy units this side killed, by killer kind. */
  kills: Record<KillKind, number>;
  /** Own units lost (summons included). */
  lost: number;
  /** Units trained (non-summoned spawns) per card. */
  trained: Record<CardId, number>;
  /** Gold spent per card, whole gold, net of turret sell refunds. */
  spent: Record<CardId, number>;
  /** Damage dealt per card (centi-HP) to enemy units and the enemy base; powers and Last Stand included. */
  damage: Record<CardId, number>;
  /** Damage dealt to the enemy base (centi-HP). */
  baseDamage: number;
  /** Damage dealt to the enemy base per card (centi-HP; the signature raid report, A18.17.12). */
  baseDamageBy?: Record<CardId, number>;
  /** Per cast power: casts and distinct enemy units hit. */
  powers: Record<CardId, { casts: number; unitsHit: number }>;
  /** `commandRejected` events by reason. */
  rejected: Record<string, number>;
  /** Queue item 28's prototype: leads started (switches included) and strikes landed; absent when the side never led. */
  leads?: { starts: number; strikes: number };
  /** Economy level (Economy research picks done; the Treasury before A18.5.4). */
  treasury: number;
  /** War Council (A18.5): picks started, in order; gold spent net of cancel refunds (whole); picks done. */
  research: string[];
  researchGold: number;
  researchDone: number;
  /** Turret ranks bought and their gold, whole (queue item 12 prototype; absent off the switch and in older summaries). */
  ranks?: number;
  rankGold?: number;
  /** Rank III turret forks bought: [Heavy Shot, Tar Shot] (item 12 A.7 gate 5; absent when none). */
  rankBranches?: [number, number];
  /** Gold earned in the match (start gold, passive income and bounties), whole. */
  goldEarned: number;
  /** Stance changes (A18.4.2; the stance toggler proxy). */
  stanceChanges: number;
  lastStandFired: boolean;
  /** Most trained units alive at once (summons excluded). */
  maxUnitsAlive: number;
  /** A2.9.12 power metrics (absent in summaries from older tool builds). */
  power?: PowerStats;
  /**
   * Spotting shots this side's troops fired (`projectileFired.spotted`: a marked enemy beyond the shooter's own range,
   * signatures drop 2, A18.17.17); absent until the first one, so content without Spotting summarises as before.
   */
  spottedShots?: number;
  /**
   * Formations this side formed, by kind (`formed` events; G6's note on a swap-out row whose formation never formed,
   * PLAN-2 8.1 item 10); absent until the first, so content without formations summarises as before.
   */
  formed?: Partial<Record<FormationKind, number>>;
}

export interface MatchSummary {
  seed: number;
  format: FormatId;
  winner: Side | null;
  reason: MatchOutcome['reason'] | 'timeout';
  ticks: number;
  finalBell: boolean;
  baseHpBp: [number, number];
  /** Final state hash (determinism checks). */
  hash: number;
  sides: [SideStats, SideStats];
  /** Tick of the first unit-on-unit hit (A17.14 "first clash"), null if none. */
  firstClashTick: number | null;
  /**
   * Once-a-second samples of the contact point, the midpoint of the two ground fronts (A17.14): seconds
   * with a contact point (both sides have ground units) and those whose contact lies between the two
   * turret covers (p 480 to L − 480).
   */
  contact: { samples: number; middle: number };
  /**
   * Once-a-second samples for the skill board (item 58; jobs with `timeline`): per second four numbers, side 0's and
   * side 1's base HP (bp), then side 0's and side 1's army value (card value of trained units alive, whole gold).
   */
  timeline?: number[];
  /**
   * Item 58 change 3's trace (bot seats with the `trace` AI rule): per side, the threatened-gate decisions by the first
   * reason the Home power did not go out (`src/ai/rules.ts` HomeTraceEntry), and sums for the gold and ROI causes.
   */
  homeTrace?: [HomeTraceSummary | null, HomeTraceSummary | null];
  /**
   * Item 15 4.8's bait train (bot seats with the `first-cut-bait` rule): per side, the episodes opened and how they
   * ended; absent when no bot opened one.
   */
  cutBait?: [CutBaitSummary | null, CutBaitSummary | null];
}

/**
 * A bot's bait episodes in one match and how they ended (`src/ai` `CutBaitTally`): a remembered cut seen drawn, none
 * ready, the 3 s wait, cut short (an urgent, siege, all-in or age-uncertain decision), or still open when the match
 * ended. The five add up to `episodes`.
 */
export interface CutBaitSummary {
  episodes: number;
  drawn: number;
  none: number;
  wait: number;
  cut: number;
  open: number;
}

/** A bot's bait tally (any controller that exposes `cutTally`), or null when it opened no episode. */
export function summarizeCutBait(ctrl: unknown): CutBaitSummary | null {
  const t = (ctrl as { cutTally?: Omit<CutBaitSummary, 'open'> }).cutTally;
  if (!t || t.episodes === 0) return null;
  const open = t.episodes - t.drawn - t.none - t.wait - t.cut;
  return { episodes: t.episodes, drawn: t.drawn, none: t.none, wait: t.wait, cut: t.cut, open };
}

/** A match's Home-power trace for one bot (see `MatchSummary.homeTrace`). */
export interface HomeTraceSummary {
  causes: Record<string, number>;
  /** `gold` entries: the gold held and the power's cost summed (whole gold). */
  goldHeld: number;
  goldCost: number;
  /** `roiBar` entries: the cast's ROI and the bar summed (bp). */
  roiSum: number;
  barSum: number;
  /**
   * Eligible moments: runs of decisions in which the Home power was loaded, affordable and had a target (no other cause
   * between them, at most 5 s apart), and how many of those runs ended in a cast.
   */
  episodes: number;
  episodesCast: number;
}

/** The causes under which the Home power was loaded, affordable and had a target (`src/ai/rules.ts`). */
export const HOME_ELIGIBLE: ReadonlySet<string> = new Set(['roiBar', 'discipline', 'outscored', 'mistake', 'opening', 'cast']);
const EPISODE_GAP_TICKS = 100;

/** Folds a bot's `homeTrace` entries (any controller that exposes them) into a summary; null without a trace. */
export function summarizeHomeTrace(ctrl: unknown): HomeTraceSummary | null {
  const entries = (ctrl as { homeTrace?: readonly { tick: number; cause: string; gold: number; cost: number; roiBp: number; barBp: number }[] }).homeTrace;
  // Every utility bot exposes the list; it stays empty without the rule (or with no threatened moment), and then the
  // summary carries nothing.
  if (!Array.isArray(entries) || entries.length === 0) return null;
  const out: HomeTraceSummary = { causes: {}, goldHeld: 0, goldCost: 0, roiSum: 0, barSum: 0, episodes: 0, episodesCast: 0 };
  let open = false;
  let cast = false;
  let last = -1_000_000;
  const close = (): void => {
    if (open) {
      out.episodes += 1;
      if (cast) out.episodesCast += 1;
    }
    open = false;
    cast = false;
  };
  for (const e of entries) {
    if (HOME_ELIGIBLE.has(e.cause)) {
      if (open && e.tick - last > EPISODE_GAP_TICKS) close();
      open = true;
      if (e.cause === 'cast') {
        cast = true;
        close();
      }
    } else close();
    last = e.tick;
    out.causes[e.cause] = (out.causes[e.cause] ?? 0) + 1;
    if (e.cause === 'gold') {
      out.goldHeld += e.gold;
      out.goldCost += e.cost;
    } else if (e.cause === 'roiBar') {
      out.roiSum += e.roiBp;
      out.barSum += e.barBp;
    }
  }
  close();
  return out;
}

/** A ground unit as the contact sampler needs it (a subset of the sim's `UnitState`). */
export interface LaneUnit {
  side: Side;
  x: number;
  hp: number;
  air: boolean;
}

function emptySide(): SideStats {
  return {
    evolveTicks: [],
    ageUpTicks: {},
    kills: { unit: 0, turret: 0, power: 0, lastStand: 0, ability: 0, decay: 0, other: 0 },
    lost: 0,
    trained: {},
    spent: {},
    damage: {},
    baseDamage: 0,
    powers: {},
    rejected: {},
    treasury: 0,
    research: [],
    researchGold: 0,
    researchDone: 0,
    goldEarned: 0,
    stanceChanges: 0,
    lastStandFired: false,
    maxUnitsAlive: 0,
    power: { gold: 0, killValue: 0, powerKillValue: 0, casts: [], stays: [] },
    baseDamageBy: {},
  };
}

function add(rec: Record<string, number>, key: string, n: number): void {
  rec[key] = (rec[key] ?? 0) + n;
}

const other = (s: Side): Side => (s === 0 ? 1 : 0);

/** Folds events into per-side stats. Feed every tick's events in order, then call `summary`. */
export class MatchTally {
  readonly sides: [SideStats, SideStats] = [emptySide(), emptySide()];
  private readonly unitSide = new Map<number, Side>();
  private readonly unitCard = new Map<number, CardId>();
  private readonly trainedIds = new Set<number>();
  private readonly alive: [number, number] = [0, 0];
  private readonly castInfo = new Map<number, { side: Side; power: CardId; hit: Set<number>; rec: CastRecord }>();
  /** Card value of each side's trained units alive now (A2.9.12 army value at a cast). */
  private readonly armyValue: [number, number] = [0, 0];
  /** The cast whose power hit a unit last (a power kill is credited to it). */
  private readonly lastCastOn = new Map<number, number>();
  /** A buff that landed this tick (its `powerImpact`), and the units it buffed until when (A2.9.12). */
  private buffLanding: { castId: number; side: Side; tick: number } | null = null;
  private readonly buffed = new Map<number, { castId: number; until: number }>();
  /** The open age stay per side: [age index, start tick, casts, Field casts]. */
  private readonly stay: [[number, number, number, number], [number, number, number, number]] = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  private readonly mounts: [(CardId | null)[], (CardId | null)[]] = [[null, null, null, null], [null, null, null, null]];
  private readonly refundBp: number;
  private firstClash: number | null = null;
  private readonly contact = { samples: 0, middle: 0 };
  private timeline: number[] | null = null;

  constructor(private readonly content: CompiledContent) {
    this.refundBp = content.economy.sellRefundBp;
    for (const s of this.sides) s.goldEarned = content.economy.startGold;
  }

  /** The card value of a unit for the power metrics: trained units only (summons are worth 0). */
  private cardValue(id: number): number {
    if (!this.trainedIds.has(id)) return 0;
    const card = this.unitCard.get(id);
    return card ? (this.content.units[card]?.cost ?? 0) : 0;
  }

  private closeStay(side: Side, tick: number): void {
    const st = this.stay[side];
    this.sides[side].power?.stays.push([st[0], (tick - st[1]) / 20, st[2], st[3]]);
  }

  private turretCost(card: CardId | null | undefined): number {
    return card ? (this.content.turrets[card]?.cost ?? 0) : 0;
  }

  push(events: readonly SimEvent[]): void {
    for (const e of events) this.one(e);
  }

  private one(e: SimEvent): void {
    switch (e.e) {
      case 'leadStarted':
      case 'struck': {
        const s = this.sides[e.side];
        const l = (s.leads ??= { starts: 0, strikes: 0 });
        if (e.e === 'leadStarted') l.starts += 1;
        else l.strikes += 1;
        break;
      }
      case 'formed': {
        const f = (this.sides[e.side].formed ??= {});
        f[e.kind] = (f[e.kind] ?? 0) + 1;
        break;
      }
      case 'projectileFired': {
        // a turret's shot has no unit side and is never a Spotting shot
        const side = e.spotted === true ? this.unitSide.get(e.from) : undefined;
        if (side !== undefined) this.sides[side].spottedShots = (this.sides[side].spottedShots ?? 0) + 1;
        break;
      }
      case 'unitSpawned': {
        this.unitSide.set(e.id, e.side);
        this.unitCard.set(e.id, e.card);
        if (!e.summoned) {
          this.trainedIds.add(e.id);
          const s = this.sides[e.side];
          add(s.trained, e.card, 1);
          add(s.spent, e.card, this.content.units[e.card]?.cost ?? 0);
          this.armyValue[e.side] += this.content.units[e.card]?.cost ?? 0;
          this.alive[e.side] += 1;
          if (this.alive[e.side] > s.maxUnitsAlive) s.maxUnitsAlive = this.alive[e.side];
        }
        break;
      }
      case 'died': {
        this.sides[e.side].lost += 1;
        const value = this.cardValue(e.id);
        if (e.killerSide !== null && e.killerSide !== e.side) {
          const ps = this.sides[e.killerSide].power;
          if (ps) {
            ps.killValue += value;
            if (e.killerKind === 'power') {
              ps.powerKillValue += value;
              const cid = this.lastCastOn.get(e.id);
              const c = cid === undefined ? undefined : this.castInfo.get(cid);
              if (c) c.rec[2] += value;
            }
          }
        }
        this.lastCastOn.delete(e.id);
        // A kill by a buffed unit while its buff lasts counts for the buff's cast.
        if (e.killerId !== null && e.killerSide !== null && e.killerSide !== e.side) {
          const b = this.buffed.get(e.killerId);
          const c = b && e.tick <= b.until ? this.castInfo.get(b.castId) : undefined;
          if (c) c.rec[2] += value;
        }
        this.buffed.delete(e.id);
        if (this.trainedIds.delete(e.id)) {
          this.alive[e.side] = Math.max(0, this.alive[e.side] - 1);
          this.armyValue[e.side] = Math.max(0, this.armyValue[e.side] - value);
        }
        if (e.killerSide !== null) {
          const kind: KillKind = e.killerKind ?? 'other';
          this.sides[e.killerSide].kills[kind] += 1;
        }
        break;
      }
      case 'hit': {
        const targetSide = this.unitSide.get(e.targetId);
        if (targetSide === undefined) break;
        if (this.firstClash === null && e.sourceKind === 'unit' && e.castId === null) this.firstClash = e.tick;
        const by = this.sides[other(targetSide)];
        add(by.damage, e.sourceCard, e.damage);
        if (e.castId !== null) {
          const c = this.castInfo.get(e.castId);
          if (c && c.side !== targetSide) {
            if (!c.hit.has(e.targetId)) {
              c.rec[4] += this.cardValue(e.targetId);
              c.rec[5] += 1;
            }
            c.hit.add(e.targetId);
            if (e.sourceKind === 'power') this.lastCastOn.set(e.targetId, e.castId);
          }
        }
        break;
      }
      case 'baseDamaged': {
        if (e.sourceId === null) break; // Siege decay
        const by = this.sides[other(e.side)];
        by.baseDamage += e.damage;
        const card = this.unitCard.get(e.sourceId);
        if (card) {
          add(by.damage, card, e.damage);
          if (by.baseDamageBy) add(by.baseDamageBy, card, e.damage);
        }
        break;
      }
      case 'ascendStart':
        this.sides[e.side].evolveTicks.push(e.tick);
        break;
      case 'ageUp': {
        this.sides[e.side].ageUpTicks[e.age] = e.tick;
        this.closeStay(e.side, e.tick);
        const st = this.stay[e.side];
        st[0] += 1;
        st[1] = e.tick;
        st[2] = 0;
        st[3] = 0;
        break;
      }
      case 'turretBuildStart': {
        this.mounts[e.side][e.mount] = e.card;
        add(this.sides[e.side].spent, e.card, this.turretCost(e.card));
        break;
      }
      case 'turretReplaced': {
        const old = this.mounts[e.side][e.mount];
        const credit = Math.trunc((this.turretCost(old) * this.refundBp) / 10000);
        this.mounts[e.side][e.mount] = e.card;
        add(this.sides[e.side].spent, e.card, Math.max(0, this.turretCost(e.card) - credit));
        break;
      }
      case 'turretSold': {
        const old = this.mounts[e.side][e.mount] ?? e.card;
        this.mounts[e.side][e.mount] = null;
        add(this.sides[e.side].spent, old, -Math.trunc((this.turretCost(old) * this.refundBp) / 10000));
        break;
      }
      case 'powerTelegraph': {
        const slot: 0 | 1 = e.slot === 'field' ? 1 : 0;
        const cast: CastRecord = [e.power, slot, 0, this.armyValue[other(e.side)], 0, 0, e.cost];
        this.castInfo.set(e.castId, { side: e.side, power: e.power, hit: new Set(), rec: cast });
        const rec = (this.sides[e.side].powers[e.power] ??= { casts: 0, unitsHit: 0 });
        rec.casts += 1;
        const ps = this.sides[e.side].power;
        if (ps) {
          ps.gold += e.cost;
          ps.casts.push(cast);
        }
        const st = this.stay[e.side];
        st[2] += 1;
        if (slot === 1) st[3] += 1;
        break;
      }
      case 'powerImpact': {
        const fam = this.content.powers[e.power]?.effect.kind;
        if (fam === 'buffAll') this.buffLanding = { castId: e.castId, side: e.side, tick: e.tick };
        break;
      }
      case 'statusApplied': {
        const b = this.buffLanding;
        if (b && b.tick === e.tick && this.unitSide.get(e.id) === b.side) {
          const until = e.tick + Math.ceil(e.ms / 50);
          const prev = this.buffed.get(e.id);
          if (!prev || prev.castId !== b.castId || prev.until < until) this.buffed.set(e.id, { castId: b.castId, until });
        }
        break;
      }
      case 'treasuryUp':
        this.sides[e.side].treasury = e.level;
        break;
      case 'researchStarted': {
        const s = this.sides[e.side];
        s.research.push(e.pick);
        s.researchGold += e.cost / 1000;
        break;
      }
      case 'researchCancelled': {
        const s = this.sides[e.side];
        s.researchGold -= e.refund / 1000;
        s.research = s.research.filter((p, i, a) => !(p === e.pick && i === a.lastIndexOf(e.pick)));
        break;
      }
      case 'researchDone':
        this.sides[e.side].researchDone += 1;
        break;
      case 'turretRanked': {
        const s = this.sides[e.side];
        s.ranks = (s.ranks ?? 0) + 1;
        s.rankGold = (s.rankGold ?? 0) + e.cost / 1000;
        if (e.rank === 3 && (e.branch === 0 || e.branch === 1)) {
          const b: [number, number] = s.rankBranches ?? [0, 0];
          b[e.branch] += 1;
          s.rankBranches = b;
        }
        break;
      }
      case 'goldEarned':
        this.sides[e.side].goldEarned += e.amount / 1000;
        break;
      case 'stanceChanged':
        this.sides[e.side].stanceChanges += 1;
        break;
      case 'lastStandFire':
        this.sides[e.side].lastStandFired = true;
        break;
      case 'commandRejected':
        add(this.sides[e.side].rejected, e.reason, 1);
        break;
      default:
        break;
    }
  }

  /**
   * One contact sample (call once a second): the midpoint of the two ground fronts, in lane mlu from side
   * 0's gate, counts as "middle" between the turret covers (`coverMlu` from each gate).
   */
  sampleContact(units: readonly LaneUnit[], laneMlu: number, coverMlu: number): void {
    let f0 = -1;
    let f1 = -1;
    for (const u of units) {
      if (u.air || u.hp <= 0) continue;
      if (u.side === 0) f0 = Math.max(f0, u.x);
      else f1 = Math.max(f1, laneMlu - u.x);
    }
    if (f0 < 0 || f1 < 0) return;
    const c = (f0 + laneMlu - f1) / 2;
    this.contact.samples += 1;
    if (c >= coverMlu && c <= laneMlu - coverMlu) this.contact.middle += 1;
  }

  /** One timeline sample (call once a second; the skill board): both bases (bp) and both armies' value (whole gold). */
  sampleTimeline(base0Bp: number, base1Bp: number): void {
    (this.timeline ??= []).push(base0Bp, base1Bp, this.armyValue[0], this.armyValue[1]);
  }

  /** The summary; `outcome` null means the match hit the tick limit. */
  summary(o: { seed: number; format: FormatId; outcome: MatchOutcome | null; ticks: number; hash: number }): MatchSummary {
    for (const c of this.castInfo.values()) {
      const rec = this.sides[c.side].powers[c.power];
      if (rec) rec.unitsHit += c.hit.size;
    }
    this.castInfo.clear();
    for (const side of [0, 1] as const) this.closeStay(side, o.ticks);
    const out = o.outcome;
    return {
      seed: o.seed,
      format: o.format,
      winner: out ? out.winner : null,
      reason: out ? out.reason : 'timeout',
      ticks: o.ticks,
      finalBell: out?.reason === 'finalBell',
      baseHpBp: out ? [out.baseHpBp[0], out.baseHpBp[1]] : [10000, 10000],
      hash: o.hash,
      sides: this.sides,
      firstClashTick: this.firstClash,
      contact: { ...this.contact },
      ...(this.timeline ? { timeline: this.timeline } : {}),
    };
  }
}

/** Score of a side in one match: win 1, draw 0.5, loss 0. */
export function scoreOf(m: Pick<MatchSummary, 'winner'>, side: Side): number {
  if (m.winner === null) return 0.5;
  return m.winner === side ? 1 : 0;
}

/** Total kills by kind over both sides. */
export function totalKills(m: MatchSummary): Record<KillKind, number> {
  const out = emptySide().kills;
  for (const s of m.sides) for (const k of Object.keys(out) as KillKind[]) out[k] += s.kills[k];
  return out;
}
