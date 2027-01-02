/**
 * The match story (queue item 58 change 6, part a; `docs/design-history/item58-strategic-depth.md` 3.3 change 6): the
 * war ledger the Result will show, so a player can see why the match went as it did.
 *
 * `MatchStoryRecorder` follows one match from one side's seat. Once a second it samples the **public** state through
 * `sim.observe(side)` (`sampleFrame`: both armies' value on the lane, both bases' HP as the bars show it, and the seat's
 * own gold and flag), and every tick it reads the existing events (kills with card, killer and bounty, `goldEarned`,
 * evolves, Last Stand, Siege and the rope, research and Mint payouts). `finish` turns that into a `MatchStory`:
 *
 * - two lines over time: the army value lead and the base HP gap, with markers for both sides' evolves, Last Stand,
 *   Siege and the rope;
 * - the turning point: the last army-lead change at or before the decisive base lead, with the event that best
 *   explains it ("Their Last Stand at 3:17");
 * - three numbers: how long each side held the army lead, the age race (mean evolve gap), gold from trades;
 * - behind a tap: idle gold (gold above 400 held while the whole army stood behind its own flag for 20 s or more) and
 *   what each economy pick returned (Granary, Market, Forage, Bounty Hunters, a Mint);
 * - the rope as a measured fact per side: when it began and its share of the base damage that side took
 *   (`DefeatCauseTracker`'s count, so the Result's numbers agree).
 *
 * The story names no cause and carries no blame line. SK14's second half showed that no rule over the facts the
 * Result has names the counterfactual cause of a loss in 80% of cases (about 70%), so the lead ruled for option (b):
 * the leader, the turning point, the three numbers and the rope as a fact, never "you lost because of the rope"
 * (`docs/feedback/match-story.md`, round 1).
 *
 * The thresholds are data (`src/content/matchStory.ts`). Pure and deterministic over its inputs (integer math, no
 * clock), so the tools replay it exactly (`tools/matchStory.ts`, SK14). It never feeds anything back into the match.
 */
import type { AgeId, CompiledContent, MatchOutcome, Observation, Side, SimEvent } from '@/contracts';
import { MATCH_STORY_TUNING, type MatchStoryTuning } from '@/content/matchStory';
import { DefeatCauseTracker } from './defeatCause';

const TICK_MS = 50;
const MILLI = 1000;
const BP = 10_000;
/** Half the lane in milli-lu (`battle.midLane`, 1,000 lu of the 2,000 lu lane): Forage pays in the killer's own half. */
const MID_MLU = 1_000_000;
const LANE_MLU = 2_000_000;

/** One sample of the public state, in absolute sides (index = Side). */
export interface StoryFrame {
  tick: number;
  /** Value of each side's trained troops alive on the lane (whole gold at card cost; squads share it). */
  army: [number, number];
  /** Each base's HP in bp of its max now (what the HP bar shows). */
  baseBp: [number, number];
  /** The observer's own gold (whole gold): public to its own seat only, so only the observer's idle gold is known. */
  gold: number;
  /** The observer's whole army stood behind its own flag (or it had none). */
  behindFlag: boolean;
}

/** The units table a sample needs (costs and squads). */
export type StoryContent = Pick<CompiledContent, 'units'>;

/** The value one trained unit adds to its army: the card's cost, shared by a squad. */
export function unitValue(content: StoryContent, card: string): number {
  const u = content.units[card];
  if (!u) return 0;
  const squad = u.squad?.count ?? 1;
  return Math.trunc(u.cost / squad);
}

/**
 * Samples one observation (`sim.observe(side)`, what that seat could see on screen; DESIGN A7.1). Reads nothing
 * else, so the story can never use hidden state: the foe's gold, queue and plan are not in an observation.
 */
export function sampleFrame(obs: Observation, content: StoryContent): StoryFrame {
  const army: [number, number] = [0, 0];
  const flagMlu = obs.me.holdP * MILLI;
  let behind = true;
  for (const u of obs.units) {
    if (u.summoned || u.fort !== undefined || u.hp <= 0) continue;
    army[u.side] += unitValue(content, u.card);
    if (u.side === obs.side && u.p > flagMlu) behind = false;
  }
  const baseBp: [number, number] = [0, 0];
  baseBp[obs.side] = obs.me.baseHpBp;
  baseBp[(1 - obs.side) as Side] = obs.foe.baseHpBp;
  return { tick: obs.tick, army, baseBp, gold: Math.trunc(obs.me.gold / MILLI), behindFlag: behind };
}

/** What the recorder reads of the sim: the tick and the public observation, nothing more. */
export interface StorySimView {
  readonly state: { readonly tick: number };
  observe(side: Side): Observation;
}

export type StoryMarkerKind = 'evolve' | 'lastStand' | 'overdrive' | 'siege' | 'rope';

/** A marker on the two lines. `side` is the side it belongs to (null for the match's own phases). */
export interface StoryMarker {
  kind: StoryMarkerKind;
  side: Side | null;
  atMs: number;
}

/** A fight: contact with gaps shorter than `fightGapMs`, and the troop value each side lost in it. */
export interface StoryFight {
  startMs: number;
  endMs: number;
  /** Trained troop value lost by each side (whole gold). */
  lost: [number, number];
  /** Of that, what the other side's Last Stand killed. */
  lastStandLost: [number, number];
  /** Of that, what the other side's powers killed. */
  powerLost: [number, number];
}

/** The event that explains the turning point, for its line. */
export type StoryMoment =
  | { kind: 'lastStand'; side: Side; atMs: number; kills: number }
  | { kind: 'rope'; side: Side; atMs: number }
  | { kind: 'fight'; side: Side; atMs: number; won: number; lost: number }
  | { kind: 'power'; side: Side; atMs: number; value: number }
  | { kind: 'evolve'; side: Side; atMs: number }
  | { kind: 'wave'; side: Side; atMs: number; value: number }
  | { kind: 'none' };

export interface StoryTurningPoint {
  atMs: number;
  /** The winner, always (the turning point belongs to the side that won). */
  leader: Side;
  /**
   * `comeback`: the winner was behind on the base (by at least `decisiveBaseLeadBp`) and its base lead turned for good in
   * the last third of the match (`atMs` is where it began: the last sample at the deepest deficit before the turn); `army`: otherwise the last army-lead change at or before the
   * decisive base lead when it was the winner's; `base`: otherwise, the winner's base at the decisive tick.
   */
  by: 'army' | 'base' | 'comeback';
  /** A comeback's turn: when the winner's base drew level for good (`atMs` is where the comeback began, its deepest point). */
  levelMs?: number;
  /** A comeback's depth: the winner's base (bp of max) at `atMs`, the deepest point. */
  lowBp?: number;
  /** When the winner's base lead became decisive. */
  decisiveMs: number;
  moment: StoryMoment;
}

/** What one economy pick (or a Mint) returned for its side. Gold is whole gold. */
export interface StoryEconomyPick {
  /** A research id (`economy.granary`, ...) or `mint`. */
  id: string;
  side: Side;
  /** Gold paid (the research price, or every Mint placed). */
  cost: number;
  /** Gold it brought in: income while owned, the extra bounty it paid, or the Mint's payouts. */
  returned: number;
  /** When it started paying (research done, or the first Mint placed); null if it never did. */
  fromMs: number | null;
}

export interface StoryIdle {
  /** Total time in stretches of at least `idleHoldMs` with gold above `idleGold` and the army behind the flag. */
  ms: number;
  /** The most gold held in those stretches. */
  peakGold: number;
  stretches: { startMs: number; ms: number }[];
}

/** The Siege rope against one side, as measured: a fact for the card, never a cause. */
export interface StoryRope {
  /** When the rope first took this side's base. */
  startMs: number;
  /** What it took (bp of max HP, summed over its hits, as `DefeatCauseTracker` counts it). */
  damageBp: number;
  /** Its share of all the base damage this side took (bp). */
  shareBp: number;
}

export interface MatchStory {
  /** The seat the story was recorded from (its idle gold; the Result reads the rest from this side's view). */
  side: Side;
  winner: Side | null;
  durationMs: number;
  /** One entry per sample (`sampleTicks`): side 0's army value minus side 1's (whole gold). */
  armyLead: number[];
  /** One entry per sample: side 0's base HP minus side 1's (bp). */
  baseGap: number[];
  /** Milliseconds between samples. */
  sampleMs: number;
  /** When each sample of `armyLead` and `baseGap` was taken (ms; the last one is the end), for the Result's time axis. */
  frameMs: number[];
  /**
   * The army lead as the Result draws it: `armyLead`, but 0 while neither army leads by the lead rule's ratio and
   * minimum gold (`leadRatioX100`, `leadMinGold`), so the drawn line and the numbers read from it agree.
   */
  armyShown: number[];
  /** How long each side's army led by that rule (ms; no hold time): the time the drawn line spends on its side. */
  armyAheadMs: [number, number];
  /** How the match ended (the outcome's reason), or null when it did not finish. */
  endReason: MatchOutcome['reason'] | null;
  /** Each side's ages: the starting age at 0, then each evolve (when it began and the age it went to). Public. */
  ageSteps: [{ atMs: number; age: AgeId }[], { atMs: number; age: AgeId }[]];
  markers: StoryMarker[];
  /** The army lead's holders: each change, the side that took it and when the lead began (ms). */
  leadChanges: { atMs: number; side: Side }[];
  /** How long each side held the army lead. */
  armyLeadMs: [number, number];
  /** The age race: the mean gap between the two sides' evolves of the same age, side 1's minus side 0's (ms); null when no age was raced by both. */
  evolveGapMs: number | null;
  /** Gold each side earned from bounties (whole gold). */
  tradeGold: [number, number];
  /** Trained enemy troop value each side killed (whole gold). */
  killValue: [number, number];
  /** Trained troop value each side lost (whole gold). */
  lostValue: [number, number];
  turningPoint: StoryTurningPoint | null;
  fights: StoryFight[];
  /** The recorder's own side only (the foe's gold is hidden). */
  idle: StoryIdle;
  economy: StoryEconomyPick[];
  /** The rope against each side (null when it never took that side's base). Measured facts only: no blame. */
  rope: [StoryRope | null, StoryRope | null];
}

interface OpenFight {
  startTick: number;
  lastTick: number;
  lost: [number, number];
  lastStandLost: [number, number];
  powerLost: [number, number];
}

interface PickState {
  id: string;
  side: Side;
  cost: number;
  fromTick: number | null;
  /** Gold income per tick while owned (milli). */
  incomePerTick: number;
  /** Bounty Hunters' added rate (bp) and Forage's own-half bonus (bp). */
  addBp: number;
  bonusBp: number;
  extraMilli: number;
}

/** Per side, per ms: what a list of ticks is in ms. */
const ms = (tick: number): number => tick * TICK_MS;
const other = (s: Side): Side => (s === 0 ? 1 : 0);

/**
 * Records one match's story from `side`'s seat. Feed `update` after every sim step (the battle session's `onTick`),
 * then call `finish` with the outcome.
 */
export class MatchStoryRecorder {
  private readonly t: MatchStoryTuning;
  private readonly frames: StoryFrame[] = [];
  private readonly markers: StoryMarker[] = [];
  private readonly summoned = new Set<number>();
  private readonly fights: StoryFight[] = [];
  private fight: OpenFight | null = null;
  private readonly tradeMilli: [number, number] = [0, 0];
  private readonly killValue: [number, number] = [0, 0];
  private readonly lostValue: [number, number] = [0, 0];
  private readonly evolves: [number[], number[]] = [[], []];
  private readonly ropeStart: [number | null, number | null] = [null, null];
  /** The rope's measured damage per side, counted exactly as the Result's defeat reason counts it. */
  private readonly ropeFacts = [new DefeatCauseTracker(0), new DefeatCauseTracker(1)] as const;
  /** Last Stand kills: [tick, killer side] per kill, for the moment's count. */
  private readonly lastStandKills: { tick: number; side: Side }[] = [];
  private readonly powerKills: { tick: number; side: Side; value: number }[] = [];
  /** Trained troops spawned: [tick, side, value], for a wave moment. */
  private readonly spawns: { tick: number; side: Side; value: number }[] = [];
  private readonly picks: PickState[] = [];
  private readonly pendingResearch: [{ id: string; cost: number } | null, { id: string; cost: number } | null] = [null, null];
  private readonly mint: [PickState | null, PickState | null] = [null, null];
  private readonly ageSteps: [{ atMs: number; age: AgeId }[], { atMs: number; age: AgeId }[]] = [[], []];
  private agesSeen = false;
  private idleStart: number | null = null;
  private idlePeak = 0;
  private idleStretchPeak = 0;
  private readonly idleStretches: { startMs: number; ms: number }[] = [];
  private lastTick = 0;
  private outcome: MatchOutcome | null = null;
  private result: MatchStory | null = null;

  constructor(
    private readonly content: Pick<CompiledContent, 'units' | 'forts' | 'research' | 'economy'>,
    private readonly side: Side = 0,
    tuning: MatchStoryTuning = MATCH_STORY_TUNING,
  ) {
    this.t = tuning;
  }

  /** Feeds one tick's events and, once per `sampleTicks`, a sample of the public state. */
  update(events: readonly SimEvent[], sim: StorySimView): void {
    if (this.result !== null) return;
    const tick = sim.state.tick;
    this.lastTick = tick;
    let contact = false;
    for (const e of events) contact = this.event(e, tick) || contact;
    this.ropeFacts[0].update(events);
    this.ropeFacts[1].update(events);
    if (contact) this.contact(tick);
    else this.closeFightIfQuiet(tick);
    if (tick % this.t.sampleTicks === 0 && this.outcome === null) {
      const obs = sim.observe(this.side);
      if (!this.agesSeen) {
        // the starting ages, from the first sample (both are public); evolves add the rest
        this.agesSeen = true;
        const me = obs.ages?.[obs.me.ageIndex];
        const foe = obs.ages?.[obs.foe.ageIndex];
        if (me !== undefined) this.ageSteps[this.side].unshift({ atMs: 0, age: me });
        if (foe !== undefined) this.ageSteps[other(this.side)].unshift({ atMs: 0, age: foe });
      }
      this.sample(sampleFrame(obs, this.content));
    }
  }

  /** The story so far, closed with the outcome (null: the match did not finish). Idempotent once finished. */
  finish(outcome: MatchOutcome | null): MatchStory {
    if (this.result !== null) return this.result;
    const end = outcome?.tick ?? this.lastTick;
    if (this.fight) this.closeFight();
    this.closeIdle(end);
    if (outcome) {
      // the last frame is the end itself, so a base that fell between two samples shows at 0
      const last = this.frames[this.frames.length - 1];
      if (!last || last.tick < outcome.tick) this.frames.push({ tick: outcome.tick, army: last ? [...last.army] : [0, 0], baseBp: [...outcome.baseHpBp], gold: 0, behindFlag: last?.behindFlag ?? true });
      else last.baseBp = [...outcome.baseHpBp];
    }
    const winner = outcome?.winner ?? null;
    const { changes, held } = armyLeadOf(this.frames, this.t);
    const tp = winner === null ? null : this.turningPoint(changes, winner);
    const story: MatchStory = {
      side: this.side,
      winner,
      durationMs: ms(end),
      armyLead: this.frames.map((f) => f.army[0] - f.army[1]),
      baseGap: this.frames.map((f) => f.baseBp[0] - f.baseBp[1]),
      sampleMs: ms(this.t.sampleTicks),
      frameMs: this.frames.map((f) => ms(f.tick)),
      ...this.shown(),
      ageSteps: [[...this.ageSteps[0]], [...this.ageSteps[1]]],
      endReason: outcome?.reason ?? null,
      markers: [...this.markers],
      leadChanges: changes.map((c) => ({ atMs: ms(c.tick), side: c.side })),
      armyLeadMs: [ms(held[0]), ms(held[1])],
      evolveGapMs: evolveGap(this.evolves),
      tradeGold: [Math.trunc(this.tradeMilli[0] / MILLI), Math.trunc(this.tradeMilli[1] / MILLI)],
      killValue: [...this.killValue],
      lostValue: [...this.lostValue],
      turningPoint: tp,
      fights: [...this.fights],
      idle: { ms: this.idleStretches.reduce((a, s) => a + s.ms, 0), peakGold: this.idlePeak, stretches: [...this.idleStretches] },
      economy: this.economy(end),
      rope: [this.ropeOf(0), this.ropeOf(1)],
    };
    this.outcome = outcome;
    this.result = story;
    return story;
  }

  // -------------------------------------------------------------------------------------------
  // Events.

  private ropeOf(side: Side): StoryRope | null {
    const start = this.ropeStart[side];
    if (start === null) return null;
    const f = this.ropeFacts[side].facts();
    const shareBp = f.baseDamageBp > 0 ? Math.floor((Math.min(f.ropeDamageBp, f.baseDamageBp) * BP) / f.baseDamageBp) : 0;
    return { startMs: ms(start), damageBp: f.ropeDamageBp, shareBp };
  }

  /**
   * Reads one event; true when it is contact (a hit, a kill or base damage). Events are not filtered by side: the
   * foe's research, bounty and Mint returns are public (research in `foe.research`, the Mint's purse on the lane,
   * bounty from public kills), but the foe's gold and queue are not, and nothing here reads them.
   */
  private event(e: SimEvent, tick: number): boolean {
    switch (e.e) {
      case 'unitSpawned':
        if (e.summoned) this.summoned.add(e.id);
        else if (this.content.forts[e.card] === undefined) this.spawns.push({ tick, side: e.side, value: unitValue(this.content, e.card) });
        return false;
      case 'died':
        this.died(e, tick);
        return e.killerKind !== null && e.killerKind !== 'decay';
      case 'hit':
        return e.sourceKind !== 'decay';
      case 'baseDamaged':
        if (e.sourceId === null) return false;
        return true;
      case 'goldEarned':
        if (e.reason === 'bounty') this.tradeMilli[e.side] += e.amount;
        else if (e.reason === 'mint') {
          const m = this.mint[e.side];
          if (m) m.extraMilli += e.amount;
        }
        return false;
      case 'ascendStart':
        this.ageSteps[e.side].push({ atMs: ms(tick), age: e.age });
        this.evolves[e.side].push(tick);
        this.markers.push({ kind: 'evolve', side: e.side, atMs: ms(tick) });
        return false;
      case 'lastStandFire':
        this.markers.push({ kind: 'lastStand', side: e.side, atMs: ms(tick) });
        return false;
      case 'phaseChanged':
        if (e.phase === 'overdrive' || e.phase === 'siege') this.markers.push({ kind: e.phase, side: null, atMs: ms(tick) });
        return false;
      case 'crumbled':
        if (this.ropeStart[e.side] === null) {
          this.ropeStart[e.side] = tick;
          this.markers.push({ kind: 'rope', side: e.side, atMs: ms(tick) });
        }
        return false;
      case 'researchStarted':
        this.pendingResearch[e.side] = { id: e.pick, cost: e.cost };
        return false;
      case 'researchCancelled':
        this.pendingResearch[e.side] = null;
        return false;
      case 'researchDone':
        this.researchDone(e.side, e.pick, tick);
        return false;
      case 'fortPlaced':
        if (this.content.forts[e.card]?.fortKind === 'mint') {
          const m = (this.mint[e.side] ??= { id: 'mint', side: e.side, cost: 0, fromTick: tick, incomePerTick: 0, addBp: 0, bonusBp: 0, extraMilli: 0 });
          m.cost += e.cost;
        }
        return false;
      default:
        return false;
    }
  }

  private died(e: Extract<SimEvent, { e: 'died' }>, tick: number): void {
    const trained = !this.summoned.has(e.id) && this.content.forts[e.card] === undefined;
    this.summoned.delete(e.id);
    const value = trained ? unitValue(this.content, e.card) : 0;
    const byFoe = e.killerSide !== null && e.killerSide !== e.side;
    if (trained) this.lostValue[e.side] += value;
    if (byFoe && e.killerSide !== null) {
      const k = e.killerSide;
      this.killValue[k] += value;
      if (e.killerKind === 'lastStand') this.lastStandKills.push({ tick, side: k });
      if (e.killerKind === 'power' && value > 0) this.powerKills.push({ tick, side: k, value });
      this.bountyExtra(e, k);
    }
    if (value > 0) {
      const f = this.openFight(tick);
      f.lost[e.side] += value;
      if (byFoe && e.killerKind === 'lastStand') f.lastStandLost[e.side] += value;
      if (byFoe && e.killerKind === 'power') f.powerLost[e.side] += value;
    }
  }

  /** The bounty a Bounty Hunters or Forage pick added to one kill (the sim's own formula, `sim/systems/deaths.ts`, read back). */
  private bountyExtra(e: Extract<SimEvent, { e: 'died' }>, killer: Side): void {
    if (e.bountyGold <= 0 || e.killerKind === 'power' || e.killerKind === 'lastStand') return;
    const base = this.content.economy.bountyGoldBp;
    const ownHalf = (killer === 0 ? e.x : LANE_MLU - e.x) <= MID_MLU;
    const owned = this.picks.filter((p) => p.side === killer && (p.addBp > 0 || p.bonusBp > 0));
    if (owned.length === 0) return;
    const add = owned.reduce((a, p) => a + p.addBp, 0);
    const bonus = ownHalf ? owned.reduce((a, p) => a + p.bonusBp, 0) : 0;
    // gold = cost × (base + add) / BP × (BP + bonus) / BP, so the share before the bonus is gold × BP / (BP + bonus)
    const beforeBonus = Math.trunc((e.bountyGold * BP) / (BP + bonus));
    for (const p of owned) {
      if (p.addBp > 0) p.extraMilli += Math.trunc((beforeBonus * p.addBp) / (base + add));
      if (p.bonusBp > 0 && ownHalf) p.extraMilli += Math.trunc((beforeBonus * p.bonusBp) / BP);
    }
  }

  private researchDone(side: Side, id: string, tick: number): void {
    const pending = this.pendingResearch[side];
    this.pendingResearch[side] = null;
    const def = this.content.research.picks.find((p) => p.id === id);
    if (!def || def.track !== 'economy') return;
    const st: PickState = { id, side, cost: pending?.id === id ? Math.trunc(pending.cost / MILLI) : 0, fromTick: tick, incomePerTick: 0, addBp: 0, bonusBp: 0, extraMilli: 0 };
    for (const fx of def.effects) {
      if (fx.kind === 'income') st.incomePerTick += Math.trunc(fx.milliGoldPerSec / 20);
      else if (fx.kind === 'bounty') {
        st.addBp += fx.addBp;
        if (fx.ownHalfOnly) st.bonusBp += fx.bonusBp;
      }
    }
    this.picks.push(st);
  }

  private economy(end: number): StoryEconomyPick[] {
    const out: StoryEconomyPick[] = [];
    const all = [...this.picks, ...this.mint.filter((m): m is PickState => m !== null)];
    for (const p of all) {
      const income = p.fromTick === null ? 0 : p.incomePerTick * Math.max(0, end - p.fromTick);
      out.push({ id: p.id, side: p.side, cost: p.cost, returned: Math.trunc((income + p.extraMilli) / MILLI), fromMs: p.fromTick === null ? null : ms(p.fromTick) });
    }
    return out;
  }

  // -------------------------------------------------------------------------------------------
  // Fights.

  private openFight(tick: number): OpenFight {
    if (this.fight && tick - this.fight.lastTick > this.gapTicks()) this.closeFight();
    this.fight ??= { startTick: tick, lastTick: tick, lost: [0, 0], lastStandLost: [0, 0], powerLost: [0, 0] };
    return this.fight;
  }

  private contact(tick: number): void {
    const f = this.openFight(tick);
    f.lastTick = tick;
  }

  private closeFightIfQuiet(tick: number): void {
    if (this.fight && tick - this.fight.lastTick > this.gapTicks()) this.closeFight();
  }

  private closeFight(): void {
    const f = this.fight;
    this.fight = null;
    if (!f) return;
    this.fights.push({ startMs: ms(f.startTick), endMs: ms(f.lastTick), lost: f.lost, lastStandLost: f.lastStandLost, powerLost: f.powerLost });
  }

  private gapTicks(): number {
    return Math.trunc(this.t.fightGapMs / TICK_MS);
  }

  // -------------------------------------------------------------------------------------------
  // Samples and idle gold.

  /** The drawn army lead and the time each side's army led by the lead rule (see `MatchStory.armyShown`). */
  private shown(): { armyShown: number[]; armyAheadMs: [number, number] } {
    const ahead: [number, number] = [0, 0];
    const armyShown = this.frames.map((f, i) => {
      const lead = armyLeader(f, this.t);
      const prev = i > 0 ? (this.frames[i - 1] as StoryFrame).tick : f.tick;
      if (lead !== null) ahead[lead] += f.tick - prev;
      return lead === null ? 0 : f.army[0] - f.army[1];
    });
    return { armyShown, armyAheadMs: [ms(ahead[0]), ms(ahead[1])] };
  }

  private sample(f: StoryFrame): void {
    this.frames.push(f);
    const idle = f.gold > this.t.idleGold && f.behindFlag;
    if (idle) {
      if (this.idleStart === null) {
        this.idleStart = f.tick;
        this.idleStretchPeak = 0;
      }
      if (f.gold > this.idleStretchPeak) this.idleStretchPeak = f.gold;
    } else this.closeIdle(f.tick);
  }

  private closeIdle(tick: number): void {
    if (this.idleStart === null) return;
    const len = ms(tick - this.idleStart);
    if (len >= this.t.idleHoldMs) {
      this.idleStretches.push({ startMs: ms(this.idleStart), ms: len });
      if (this.idleStretchPeak > this.idlePeak) this.idlePeak = this.idleStretchPeak;
    }
    this.idleStart = null;
  }

  // -------------------------------------------------------------------------------------------
  // The turning point.

  private turningPoint(changes: readonly LeadChange[], winner: Side): StoryTurningPoint {
    const decisive = decisiveTick(this.frames, winner, this.t);
    const back = comebackTick(this.frames, winner, this.t);
    if (back !== null) return { atMs: ms(back.from), levelMs: ms(back.level), lowBp: back.lowBp, leader: winner, by: 'comeback', decisiveMs: ms(decisive), moment: this.moment(back.level, winner) };
    let last: LeadChange | null = null;
    for (const c of changes) if (c.tick <= decisive) last = c;
    // the turning point belongs to the winner (R8 screens review, finding 3): when the last army change before the
    // decisive base lead was the loser's, the story is the winner's base at the decisive tick
    if (!last || last.side !== winner) return { atMs: ms(decisive), leader: winner, by: 'base', decisiveMs: ms(decisive), moment: this.moment(decisive, winner) };
    return { atMs: ms(last.tick), leader: winner, by: 'army', decisiveMs: ms(decisive), moment: this.moment(last.tick, winner) };
  }

  /**
   * The event that best explains a turning point at `tick` taken by `leader`, inside the window around it: a Last
   * Stand that broke the other army, the rope taking the other side, a fight the leader won by enough, a power that
   * killed much, an evolve, or a wave of fresh troops. The first kind found wins, and within a kind the nearest event
   * (the biggest fight).
   */
  private moment(tick: number, leader: Side): StoryMoment {
    const lo = tick - Math.trunc(this.t.momentBeforeMs / TICK_MS);
    const hi = tick + Math.trunc(this.t.momentAfterMs / TICK_MS);
    const near = (t: number): number => Math.abs(t - tick);
    const inWin = (t: number): boolean => t >= lo && t <= hi;
    // Last Stand: the leader's horn killed troops of the other side
    const ls = this.lastStandKills.filter((k) => k.side === leader && inWin(k.tick));
    if (ls.length > 0) {
      const first = ls.reduce((a, k) => (k.tick < a ? k.tick : a), ls[0]?.tick ?? tick);
      return { kind: 'lastStand', side: leader, atMs: ms(first), kills: ls.length };
    }
    // the rope began to take the other side
    const rope = this.markers.filter((m) => m.kind === 'rope' && m.side === other(leader) && inWin(m.atMs / TICK_MS));
    if (rope.length > 0) {
      const r = rope.reduce((a, m) => (near(m.atMs / TICK_MS) < near(a.atMs / TICK_MS) ? m : a));
      return { kind: 'rope', side: other(leader), atMs: r.atMs };
    }
    // a fight the leader won by at least the threshold
    let best: StoryFight | null = null;
    for (const f of this.fights) {
      const s = f.startMs / TICK_MS;
      const e = f.endMs / TICK_MS;
      if (e < lo || s > hi) continue;
      const swing = f.lost[other(leader)] - f.lost[leader];
      if (swing < this.t.momentFightGold) continue;
      if (!best || swing > best.lost[other(leader)] - best.lost[leader]) best = f;
    }
    if (best) return { kind: 'fight', side: leader, atMs: best.startMs, won: best.lost[other(leader)], lost: best.lost[leader] };
    // a power that killed much
    const pw = this.powerKills.filter((k) => k.side === leader && inWin(k.tick));
    const pwValue = pw.reduce((a, k) => a + k.value, 0);
    if (pwValue >= this.t.momentFightGold && pw[0]) return { kind: 'power', side: leader, atMs: ms(pw[0].tick), value: pwValue };
    // an evolve by the leader
    const ev = this.evolves[leader].filter(inWin);
    if (ev.length > 0) {
      const t = ev.reduce((a, x) => (near(x) < near(a) ? x : a));
      return { kind: 'evolve', side: leader, atMs: ms(t) };
    }
    // a wave: fresh troops the leader trained in the window
    const wave = this.spawns.filter((x) => x.side === leader && inWin(x.tick));
    const waveValue = wave.reduce((a, x) => a + x.value, 0);
    if (waveValue >= this.t.momentWaveGold && wave[0]) return { kind: 'wave', side: leader, atMs: ms(wave[0].tick), value: waveValue };
    return { kind: 'none' };
  }
}

/** An army-lead change: the side that took the lead and the tick its lead began. */
export interface LeadChange {
  tick: number;
  side: Side;
}

/**
 * The army lead over the samples (TIMELINE_RULES' rule): a side takes the lead when its army is worth at least
 * `leadRatioX100` % of the holder's and `leadMinGold` more for `leadHoldSec` samples in a row. Returns each change (at
 * the sample where the new lead began) and the ticks each side held the lead.
 */
export function armyLeadOf(frames: readonly StoryFrame[], t: Pick<MatchStoryTuning, 'leadRatioX100' | 'leadMinGold' | 'leadHoldSec'>): { changes: LeadChange[]; held: [number, number] } {
  const changes: LeadChange[] = [];
  const held: [number, number] = [0, 0];
  let holder: Side | null = null;
  let pending: Side | null = null;
  let since = 0;
  let pendingTick = 0;
  const leads = (x: number, y: number): boolean => x * 100 >= y * t.leadRatioX100 && x - y >= t.leadMinGold;
  for (let i = 0; i < frames.length; i += 1) {
    const f = frames[i] as StoryFrame;
    const prev = i > 0 ? (frames[i - 1] as StoryFrame).tick : f.tick;
    if (holder !== null) held[holder] += f.tick - prev;
    const challenger: Side | null = leads(f.army[0], f.army[1]) ? 0 : leads(f.army[1], f.army[0]) ? 1 : null;
    if (challenger !== null && challenger !== holder) {
      if (challenger === pending) since += 1;
      else {
        pending = challenger;
        since = 1;
        pendingTick = f.tick;
      }
      if (since >= t.leadHoldSec) {
        holder = challenger;
        changes.push({ tick: pendingTick, side: challenger });
        pending = null;
        since = 0;
      }
    } else {
      pending = null;
      since = 0;
    }
  }
  return { changes, held };
}

/** The side whose army leads in one sample by the lead rule (ratio and minimum gold, no hold time), or null when even. */
export function armyLeader(f: Pick<StoryFrame, 'army'>, t: Pick<MatchStoryTuning, 'leadRatioX100' | 'leadMinGold'>): Side | null {
  const leads = (x: number, y: number): boolean => x * 100 >= y * t.leadRatioX100 && x - y >= t.leadMinGold;
  return leads(f.army[0], f.army[1]) ? 0 : leads(f.army[1], f.army[0]) ? 1 : null;
}

/**
 * A comeback (the Result's turning point, review of part b, finding 4): the winner was behind on the base by at least
 * `decisiveBaseLeadBp` at some point (a lead as large as a decisive one), and its base lead turned positive for good in the last third of the match. Returns
 * where the comeback began (`from`: the last sample at the deepest deficit before the turn) and the turn itself
 * (`level`: the first sample of the final stretch), or null when there was no such comeback.
 */
export function comebackTick(frames: readonly StoryFrame[], winner: Side, t: Pick<MatchStoryTuning, 'decisiveBaseLeadBp'>): { from: number; level: number; lowBp: number } | null {
  if (frames.length < 2) return null;
  const loser = other(winner);
  const lead = (f: StoryFrame): number => f.baseBp[winner] - f.baseBp[loser];
  let lastBehind = -1;
  let deepest = 0;
  let deepestAt = 0;
  for (let i = 0; i < frames.length; i += 1) {
    const l = lead(frames[i] as StoryFrame);
    if (l < 0) {
      lastBehind = i;
      if (l <= deepest) {
        deepest = l;
        deepestAt = i;
      }
    }
  }
  if (lastBehind < 0 || lastBehind >= frames.length - 1 || -deepest < t.decisiveBaseLeadBp) return null;
  const turn = (frames[lastBehind + 1] as StoryFrame).tick;
  const end = (frames[frames.length - 1] as StoryFrame).tick;
  const start = (frames[0] as StoryFrame).tick;
  return (turn - start) * 3 >= (end - start) * 2 ? { from: (frames[deepestAt] as StoryFrame).tick, level: turn, lowBp: (frames[deepestAt] as StoryFrame).baseBp[winner] } : null;
}

/**
 * When the winner's base lead became decisive: the first sample of the final stretch (after the last sample where the
 * winner's lead was below `decisiveFloorBp`) where it reached `decisiveBaseLeadBp`. When it never did (a close Final
 * Bell), the start of that stretch; when the stretch is empty, the last sample.
 */
export function decisiveTick(frames: readonly StoryFrame[], winner: Side, t: Pick<MatchStoryTuning, 'decisiveBaseLeadBp' | 'decisiveFloorBp'>): number {
  if (frames.length === 0) return 0;
  const loser = other(winner);
  const lead = (f: StoryFrame): number => f.baseBp[winner] - f.baseBp[loser];
  let start = 0;
  for (let i = 0; i < frames.length; i += 1) if (lead(frames[i] as StoryFrame) < t.decisiveFloorBp) start = i + 1;
  if (start >= frames.length) return (frames[frames.length - 1] as StoryFrame).tick;
  for (let i = start; i < frames.length; i += 1) if (lead(frames[i] as StoryFrame) >= t.decisiveBaseLeadBp) return (frames[i] as StoryFrame).tick;
  return (frames[start] as StoryFrame).tick;
}

/** The age race: the mean, over the ages both sides evolved into, of side 1's evolve tick minus side 0's (ms). */
export function evolveGap(evolves: readonly [readonly number[], readonly number[]]): number | null {
  const n = Math.min(evolves[0].length, evolves[1].length);
  if (n === 0) return null;
  let sum = 0;
  for (let i = 0; i < n; i += 1) sum += (evolves[1][i] as number) - (evolves[0][i] as number);
  return Math.trunc((sum * TICK_MS) / n);
}

/** What a battle needs from the recorder (`battle.ts`, and the Result in `metaUi.ts`). */
export interface StorySource {
  update(events: readonly SimEvent[], sim: StorySimView): void;
  finish(outcome: MatchOutcome | null): MatchStory;
}

/**
 * The recorder as a battle carries it (R8 code review, finding 1): the story is an extra, and it runs inside the
 * battle's own tick, so a fault in it must never stop the battle or cost its reward. The first fault drops the story
 * for that battle (`onFault` notes it once); the Result then shows its stats rows, as without a story.
 */
export class GuardedStory {
  private source: StorySource | null;

  constructor(source: StorySource, private readonly onFault: (message: string) => void) {
    this.source = source;
  }

  update(events: readonly SimEvent[], sim: StorySimView): void {
    try {
      this.source?.update(events, sim);
    } catch (e) {
      this.drop(e);
    }
  }

  /** The finished story, or null when a fault dropped it. */
  finish(outcome: MatchOutcome | null): MatchStory | null {
    try {
      return this.source?.finish(outcome) ?? null;
    } catch (e) {
      this.drop(e);
      return null;
    }
  }

  private drop(e: unknown): void {
    this.source = null;
    this.onFault(e instanceof Error ? e.message : String(e));
  }
}
