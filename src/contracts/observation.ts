/**
 * What a bot is allowed to see (DESIGN B15 `observation.ts`, A7.1 honesty rules, B10).
 *
 * The session keeps a ring of observations and hands a bot a delayed one, so a controller cannot
 * reach undelayed state (DESIGN B6 loop, B10). Positions are `p`, relative to the observer (A2.1).
 */
import type { LeadDir, StanceMode } from './commands';
import type { FormationKind, FortKind, PowerSlot } from './content';
import type { AgeId, CardId, Side } from './ids';
import type { SideState, SimState, TestudoPhase } from './sim';

/** A side's War Council as both players see it (A18.5.1: research is public). */
export interface ResearchView {
  /** Owned pick ids, in completion order. */
  owned: string[];
  /** The pick in progress, or null. */
  current: string | null;
  /** Progress of `current` in bp (0 when idle). */
  progressBp: number;
  /** The highest rank open in this window at the side's current age (A18.5.1): 0-3. */
  ranksOpen: number;
}

/** One of my power slots (A2.9.3): the effective cost (whole gold) and reload (ms) the sim applies. */
export interface ObservedPower {
  card: CardId;
  /** Reload progress, ppm (1,000,000 = reloaded). */
  ppm: number;
  cost: number;
  reloadMs: number;
  /** The slot's reload rate, bp (10,000 + research and modifier bonuses; core `reloadTicksLeft`). */
  rateBp: number;
}

/**
 * One of the opponent's power slots (A2.9.7 visibility): the ring is public, the card only once it was
 * cast (scouted); gold stays hidden.
 */
export interface ObservedFoePower {
  card: CardId | null;
  ppm: number;
}

/**
 * One of my fort pads as the placement rules see it now (A16.14.2, `core/fortPads.ts`). `p` in lu (own
 * frame); `reason` is the deny code of an illegal pad (`fortPadKind`, `fortPadTaken`, `fortPadEnemy`,
 * `fortPadField`), null when legal; `towerRange` the range a tower of my card would have there (lu), 0
 * for other kinds.
 */
export interface ObservedFortPad {
  p: number;
  kind: 'home' | 'field';
  legal: boolean;
  safe: boolean;
  reason: string | null;
  towerRange: number;
}

/** My Fort slot (A16.14.2): the card, its price and recharge, what is alive, and the pads. */
export interface ObservedFort {
  card: CardId;
  cost: number;
  /** Ticks until the slot is recharged (0 = ready). */
  readyTicks: number;
  /** Own forts alive (scaffolds and traps count). */
  alive: number;
  campAlive: boolean;
  pads: ObservedFortPad[];
}

/** The opponent's public fort ring (A16.14.7): the card once scouted, and the ticks until ready. */
export interface ObservedFoeFort {
  card: CardId | null;
  readyTicks: number;
}

/** A trap as both sides see it (always visible, A16.14.3): `p` relative to the observer, milli-lu. */
export interface ObservedTrap {
  id: number;
  side: Side;
  card: CardId;
  p: number;
  armed: boolean;
  charges: number;
}

/** The Siege steps (Last Base Standing, A2.10.1; the timed Siege rope, A2.10.2) as both players see them. */
export interface ObservedEscalation {
  step: number;
  steps: { tick: number; baseDamageBp: number; turretDamageBp: number; crumbleBpPerSec: number }[];
  /** By Side: true while the rope takes that side's base (only in a Crumble step). */
  crumbling: [boolean, boolean];
  /** The Final Bell's tick in a timed format with the Siege rope (A2.10.2); null in Last Base Standing. */
  finalBellTick: number | null;
}

/** The own side's lead state (queue item 28 prototype). Times in ms. */
export interface ObservedLead {
  /** Time on the ring now and when full. */
  ringMs: number;
  ringMaxMs: number;
  /** A new lead (not a switch) needs this much on the ring. */
  startMinMs: number;
  /** Time until Strike is reloaded (0 = ready). */
  strikeInMs: number;
  /** A led troop backs at this share of its pace (bp). */
  backBp: number;
  /** The led troop, or null when not leading. */
  led: { id: number; dir: LeadDir; armed: boolean } | null;
}

export interface Observation {
  tick: number;
  side: Side;
  phase: SimState['phase'];
  /** The match's age window (A18.3.4); `ageIndex` values are positions in it. Public to both sides. */
  ages: AgeId[];
  /**
   * Siege steps (Last Base Standing, A2.10.1, and the Siege rope of Short, Medium and Long War,
   * A2.10.2), public to both sides: the step reached (0 before Siege I, 1 = Siege I, ...), the schedule
   * in ticks, which sides the rope takes now (indexed by Side) and the Final Bell (null with none).
   * Absent in a format without Siege steps.
   */
  escalation?: ObservedEscalation;
  me: {
    gold: number;
    xpBp: number;
    ageIndex: number;
    queue: CardId[];
    pop: number;
    /** Economy level (owned Economy research picks, A18.5.4). */
    treasury: number;
    mountsOwned: number;
    turrets: (ObservedTurret | null)[];
    /** My Home and Field slots of the current loadout; null = empty (A2.9.1). */
    powers: Record<PowerSlot, ObservedPower | null>;
    /** The shared lockout (`economy.power.lockMs` lever): no cast before this tick; 0 when none. */
    powerLockoutUntil: number;
    stance: StanceMode;
    /** Hold flag, own-side p in lu (A18.4.2). */
    holdP: number;
    research: ResearchView;
    baseHpBp: number;
    lastStand: SideState['lastStand'];
    tray: (CardId | null)[];
    turretCards: (CardId | null)[];
    /** My Fort slot; null when the loadout has none (absent before SIM_VERSION 5.0.0). */
    fort?: ObservedFort | null;
    /** Lead a troop (queue item 28 prototype); absent or null when the match does not allow it. */
    lead?: ObservedLead | null;
  };
  /** Only what a human could see on screen (DESIGN A7.1). */
  foe: {
    ageIndex: number;
    xpBp: number;
    /** Their two reload rings (public) and cards once scouted; null = an empty slot. */
    powers: Record<PowerSlot, ObservedFoePower | null>;
    turrets: (ObservedTurret | null)[];
    baseHpBp: number;
    stance: StanceMode;
    /** Their Hold flag, in their own-side p, lu. */
    holdP: number;
    research: ResearchView;
    treasury: number;
    lastStand: SideState['lastStand'];
    scouted: CardId[];
    /** Their fort recharge ring (public, A16.14.7); null when their loadout has no Fort card. */
    fort?: ObservedFoeFort | null;
    /** The troop the foe leads (its plume is on screen) and whether its Strike is armed (the glow); null = none. */
    lead?: { id: number; armed: boolean } | null;
  };
  /** Visible telegraphs; `targetId` is a strike's locked unit (−1 otherwise). */
  telegraphs: { side: Side; slot: PowerSlot; power: CardId; p: number; zone: number; impactTick: number; targetId: number }[];
  /** p relative to the observer. */
  units: {
    id: number;
    side: Side;
    card: CardId;
    level: number;
    p: number;
    hp: number;
    maxHp: number;
    shield: number;
    air: boolean;
    /** Summoned (Vanguard, drops, riders, levies): never the power front F (A2.9.4). */
    summoned: boolean;
    /** A wall, tower or camp (A16.14): stationary, never F, never eligible for powers. */
    fort?: Exclude<FortKind, 'trap'>;
    /** A fort still under scaffold (it does not block, fire or spawn yet). */
    scaffold?: boolean;
    /** A Mint (queue item 42), public like its purse on the lane: payouts left, and ticks to the next one (0 while a scaffold). */
    mintLeft?: number;
    mintInTicks?: number;
    /** Signatures (DESIGN A18.17), public like HP: a Momentum troop that charges now (its next hit is the charge). */
    charging?: boolean;
    /** The formation it belongs to now (A18.17.5); absent when none. */
    formation?: FormationKind;
    /** A legionary's shell phase (A18.17.6); absent on every other unit and while open. */
    testudo?: Exclude<TestudoPhase, 'open'>;
    /**
     * Tunnel (signatures drop 2, A18.17.17), public like the tell on the lane: true while the troop digs in, travels
     * underground or surfaces (its trail and the crack at the gate show it); absent otherwise.
     */
    burrowed?: boolean;
    /**
     * Signatures drop 3 (DESIGN A18.17.18), public like the tells on the lane. `fuse`: the earliest pending blast stuck
     * on this unit (its tick) and its planter. `diving`: on a diver, its locked point (p relative to the observer,
     * milli-lu, like the unit's own `p`), half width in lu and landing tick. `coverOff`: a hardlight Cover troop the
     * EMP has switched off. `primed`: a primed card whose cycle is ready (the glint). Absent otherwise.
     */
    fuse?: { tick: number; by: number };
    diving?: { p: number; halfLu: number; impactTick: number };
    coverOff?: true;
    primed?: true;
    /** The First Cut (the Samurai Age, item 15), public like the pose: a Draw troop that is ready (sheathed). Absent otherwise. */
    ready?: true;
  }[];
  /** Traps of both sides (always visible, A16.14.3). */
  traps?: ObservedTrap[];
}

/**
 * A turret on a mount as both sides see it. `rank` and `branch` (queue item 12 prototype, public like the turret
 * itself) are present only on a ranked turret; `refitting` while its refit runs.
 */
export interface ObservedTurret {
  card: CardId;
  age: AgeId;
  rank?: number;
  branch?: number;
  refitting?: boolean;
}
