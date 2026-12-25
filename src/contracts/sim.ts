/**
 * Simulation state, configuration and replay contracts (DESIGN B15 `sim.ts`, B3, A2.7).
 *
 * Integer state (DESIGN B3): positions in milli-lu (lane = 1,200,000), HP/shields/damage in centi-units,
 * gold and XP in milli-units, power reload progress in parts per million, multipliers in bp.
 * The sim is pure and deterministic: seeded sfc32 RNG in `SimState.rng`, no floats in stat math,
 * no `Math.random`, `Date` or DOM (DESIGN B2, B3). Implemented by WP2 in `src/sim`.
 */
import type { StanceMode, TimedCommand } from './commands';
import type { CompiledContent, PowerSlot, StatusKind } from './content';
import type { MatchOutcome, SimEvent } from './events';
import type { AgeId, CardId, FormatId, RoleGroup, Side, SideLook, SkinId, VisualId } from './ids';
import type { Observation } from './observation';
import type { AvatarSpec } from './save';

/** One age loadout of a War Plan: 7 unit slots, 2 turret slots, 2 typed power slots (DESIGN A3, A18.9, A2.9.1). */
export interface Loadout {
  /** Length 7 (A18.9 seven troops from SIM_VERSION 7.4.0; 6 from 3.0.0, 5 before; a shorter array plays as empty slots). */
  units: (CardId | null)[];
  /** Length 2. */
  turrets: (CardId | null)[];
  /**
   * The Home and Field power slots (A2.9.1; `power: CardId` before SIM_VERSION 4.0.0). An empty slot is
   * legal and its cast is rejected (`noPower`); a meta-locked slot arrives empty (the match rule).
   */
  powers: LoadoutPowers;
  /**
   * The Fort slot (DESIGN A16.14.1): one Fort card or null. Optional so configs that predate forts parse and
   * play with no fort (SIM_VERSION 5.0.0); a meta-locked slot arrives null and every `fort` command is
   * rejected (`noFort`).
   */
  fort?: CardId | null;
}

/** A loadout's two power slots (DESIGN A2.9.1). */
export interface LoadoutPowers {
  home: CardId | null;
  field: CardId | null;
}

/**
 * A side shown as an online player (owner decision 2026-10-07, DESIGN A7.1, A9 #21): until real online
 * play exists, a Ladder battle started from Home's Battle simulates matchmaking and shows its bot as this
 * generated player (meta builds it, seeded by the match); when online play ships, a real opponent's side
 * carries the same fields. Presentation only: the sim, the bot's brain, deck and tier never read it, and
 * `isBot` keeps saying who plays. The national flag lives in `SideConfig.look.nationalFlag`.
 */
export interface OnlinePlayer {
  name: string;
  avatar: AvatarSpec;
  trophies: number;
  /** The arena number (1-based) shown beside the trophies. */
  arena: number;
  /** The profile banner id (`content.cosmetics.banners`). */
  banner: string;
  /** Connection bars on the nameplates, 1-3. */
  bars: 1 | 2 | 3;
  /**
   * The service rank id (`content.ranks`, queue item 9) and the profile frame the player wears (null: none). Set only
   * while the ranks switch is on; absent in older replays. Presentation only, outside every hash.
   */
  rank?: string;
  frame?: string | null;
}

/**
 * One side of a match. Bots are labeled AI on every surface (DESIGN A7.1), except a side shown as an
 * online player (`online`, owner decision 2026-10-07).
 */
export interface SideConfig {
  label: string;
  isBot: boolean;
  loadouts: Partial<Record<AgeId, Loadout>>;
  /** Every owned card, including summon sources (DESIGN A2.4 Vanguard, A5.7 Paratroopers). */
  levels: Record<CardId, number>;
  skins: Record<string, SkinId>;
  /** Base flag, national flag, base skins and decorations (A18.9.4). Cosmetic: the sim ignores it. */
  look?: SideLook;
  /** Shown as an online player (see {@link OnlinePlayer}); absent for every labelled AI and the player. Cosmetic. */
  online?: OnlinePlayer;
  /**
   * Per-side modifiers, disclosed on the node and the VS screen (DESIGN A18.11, A18.7.6 boss base,
   * A18.2 rule 5). Read at base init, at every evolve and at every spawn; clamped to the A18.2 caps.
   */
  sideMods?: SideMods;
}

/** Per-side modifiers (DESIGN A18.11): boss bases, relics in single player (never in PvP). */
export interface SideMods {
  /** Base max HP +bp (a boss base: +5,000). */
  baseHpBp?: number;
  /** One extra fixed turret (this card, at the side's level) on a fifth mount that cannot be sold or modernised. */
  extraTurret?: CardId;
  /** Unit stats +bp for every own unit (within the A18.2 caps). */
  unitDamageBp?: number;
  unitHpBp?: number;
  unitSpeedBp?: number;
  unitAttackSpeedBp?: number;
}

/**
 * A non-default win rule (DESIGN A18.7.3). `side` is the side that wins by meeting it (default 0, the
 * player). `survive`: that side wins when its base still stands at `atMs`. `target`: that side wins
 * by destroying the enemy's marked turret on `mount`, which has `hp` hit points and takes every hit
 * aimed at that base (it cannot be sold or modernised); destroying the base still wins too.
 */
export type VictoryRule = { kind: 'survive'; atMs: number; side?: Side } | { kind: 'target'; mount: number; hp: number; side?: Side };

/** A scripted tutorial event applied at B3 step 1 (DESIGN A8, B3). */
export interface TrainingEvent {
  tick: number;
  side: Side;
  grantGold?: number;
  unlockSlot?: number;
  /** Sets one power slot's reload progress (ppm); 1,000,000 makes it ready (A8 tutorial beat). */
  setPowerPpm?: { slot: PowerSlot; ppm: number };
}

/**
 * The tuning of "Lead a troop" (queue item 28 prototype, `item28-unit-control.md` 6.1). The values live in
 * `src/content/lead.ts` (`LEAD_TUNING`) and travel in the match config, so the content hash is untouched while
 * the feature is a prototype. Times in ms (the sim rounds to ticks), multipliers in bp.
 */
export interface LeadTuning {
  /** The ring when full: the longest single lead (15,000). */
  ringMs: number;
  /** Refill per tick while not leading, bp of the drain rate (5,000: half speed). */
  refillBp: number;
  /** A lead may start (not a switch) only with at least this much on the ring (3,000). */
  startMinMs: number;
  /** Strike's multiplier on the first-hit path (15,000 = ×1.5). */
  strikeBp: number;
  /** Strike's reload from the strike swing's start, per side (6,000). */
  strikeReloadMs: number;
  /** Walking back pace, bp of the troop's pace (7,000). */
  backBp: number;
}

/** Everything needed to start a deterministic match (DESIGN B3, B11 BattleSession). */
export interface MatchConfig {
  seed: number;
  format: FormatId;
  content: CompiledContent;
  sides: [SideConfig, SideConfig];
  /** Daily Challenge modifiers (DESIGN A9.1). */
  modifiers?: string[];
  /** A War Path objective (DESIGN A18.7.3); default: destroy the base. */
  victory?: VictoryRule;
  /**
   * "Lead a troop" (queue item 28 prototype): both sides may lead with this tuning. Absent = off: a `lead` command is
   * rejected with `leadLocked` (`leadMove`, `leadStrike` and `leadEnd` with `notLeading`) and the match plays exactly as before (old configs, replays and goldens).
   */
  lead?: LeadTuning;
  /** Tutorial and onboarding overrides (DESIGN A8, A2.11: Last Stand automatic in the first 4 matches). */
  training?: {
    enemyBaseStartBp?: number;
    noClock?: boolean;
    script?: TrainingEvent[];
    manualLastStand?: [boolean, boolean];
    stanceEnabled?: [boolean, boolean];
    trays?: Partial<Record<AgeId, number[]>>;
  };
}

/** Per-attack state machine (DESIGN A2.7 Attack cycle). `targetId` −1 = enemy base. */
export interface AttackState {
  targetId: number;
  impactTick: number;
  nextAttackTick: number;
  lastAttackTick: number;
}

export interface ActiveStatus {
  kind: StatusKind;
  magnitudeBp: number;
  untilTick: number;
  amount: number;
  frozen: boolean;
  sourceId: number;
}

/**
 * The fort part of a live wall, tower or camp (DESIGN A16.14.2, spec 13). Ticks are sim ticks.
 * `doneTick` is when the scaffold completes (it blocks, fires and spawns from then); `decayFromTick` is
 * the first tick of its decay grid (moved to the Siege start when Siege begins). `multBp` is the placing
 * loadout's multiplier. `lastEnemyHitBy` is the unit (or turret source) id of the last enemy hit.
 */
export interface FortState {
  pad: number;
  kind: 'wall' | 'tower' | 'camp' | 'mint';
  doneTick: number;
  done: boolean;
  decayFromTick: number;
  /** A camp's next spawn tick (0 for other kinds). */
  campNextTick: number;
  /** A camp's levies, alive or not yet pruned. */
  levyIds: number[];
  multBp: number;
  /** Suppress (A2.9.6): a tower starts no attack before this tick. */
  silencedUntilTick: number;
  lastEnemyHitTick: number;
  lastEnemyHitBy: number;
  /** A Mint (queue item 42): its next payout tick (from completion) and the payouts left; absent on other kinds. */
  mintNextTick?: number;
  mintLeft?: number;
}

/** A trap (DESIGN A16.14.3): never targeted, never blocking, always visible. `p` is own-frame milli-lu. */
export interface TrapState {
  id: number;
  side: Side;
  card: CardId;
  pad: number;
  p: number;
  /** Armed from this tick. */
  armTick: number;
  /** Expires at this tick (armTick + life). */
  untilTick: number;
  charges: number;
  /** No charge fires before this tick (1 s between charges). */
  nextTick: number;
  multBp: number;
}

/** A live unit. `x` and `prevX` in milli-lu; views interpolate between them (DESIGN B6). */
export interface UnitState {
  id: number;
  side: Side;
  card: CardId;
  level: number;
  x: number;
  prevX: number;
  hp: number;
  maxHp: number;
  shield: number;
  innateShield: number;
  mode: 'walk' | 'attack' | 'hold' | 'retreat' | 'leap' | 'dying';
  /** Indexed like UnitDef.attacks, riders appended. */
  attacks: AttackState[];
  statuses: ActiveStatus[];
  air: boolean;
  summoned: boolean;
  timers: number[];
  lastDamageTick: number;
  /** Walls, towers and camps (their hidden twin cards, A16.14.8); absent on every other unit. */
  fort?: FortState;
  /**
   * Momentum (DESIGN A18.17.3): milli-lu walked forward freely since the run-up last emptied, capped at the
   * card's run-up (the unit charges while it is full). Present only on units whose card has Momentum.
   */
  runUp?: number;
  /** The Legion's testudo (A18.17.6, queue item 45); present only on units whose card has the ability. */
  testudo?: TestudoState;
  /** Tunnel (signatures drop 2, A18.17.17): present only on a troop whose card tunnels, from its spawn. */
  tunnel?: TunnelState;
  /**
   * Kills by the troop's own blows (signatures drop 2, A18.17.17: Rampage; item 12's Veterans will share it).
   * Present only on units whose card counts kills.
   */
  kills?: number;
  /**
   * The EMP switch (signatures drop 3, A18.17.18): a hardlight Cover troop's shield is off until this tick (it is on
   * again on the first tick ≥ it). Present only on hardlight Cover troops in content whose EMP has `hardlightOffMs`.
   */
  coverOffUntil?: number;
  /** Dive (signatures drop 3, A18.17.18): the diver's cooldown ends on this tick (ready at spawn). Present on divers only. */
  diveReadyTick?: number;
  /**
   * Dive (A18.17.18): the locked point of the dive in progress (world x in milli-lu) and its landing tick; absent while
   * no dive is locked. Divers only.
   */
  diveAt?: { x: number; tick: number };
  /**
   * The First Cut (the Samurai Age, `item15-samurai-age.md` 4.2): the troop's cut state. Present only on units whose
   * card has the `draw` kind, from their spawn.
   */
  draw?: DrawState;
}

/**
 * The First Cut's phases (`item15-samurai-age.md` 4.2): `ready` (sheathed: the next fresh first swing on a troop is a
 * cut), `spent` (drawn), `sheathing` (the sheathe in progress: no attack starts, then ready).
 */
export type DrawPhase = 'ready' | 'spent' | 'sheathing';

/** One Draw troop's state (`item15-samurai-age.md` 4.2). `tick` is the tick the current phase began. */
export interface DrawState {
  phase: DrawPhase;
  tick: number;
}

/**
 * The phases of a tunneler (signatures drop 2, A18.17.17): `digging` (hittable, cannot act), `under` (untargetable by
 * troops, turrets and forts), `surfacing` (the telegraph at the enemy gate: hittable, cannot act), `up` (done: it works
 * as siege and never burrows again). A tunneler spawned on another stance than Charge starts `up`.
 */
export type TunnelPhase = 'digging' | 'under' | 'surfacing' | 'up';

/** One tunneler's state (A18.17.17). Ticks are sim ticks. */
export interface TunnelState {
  phase: TunnelPhase;
  /** The tick the current phase ends (`digging`, `surfacing`); 0 in `under` and `up`. */
  untilTick: number;
}

/** The phases of a legionary's shell (A18.17.6): closing and opening are the tells, closed covers. */
export type TestudoPhase = 'open' | 'closing' | 'closed' | 'opening';

/** One legionary's testudo state (A18.17.6). Ticks are sim ticks. */
export interface TestudoState {
  phase: TestudoPhase;
  /** The tick the current phase began. */
  since: number;
  /** The last tick a shot its shields stop was aimed at it or at a linked member of its card. */
  aimedTick: number;
  /** It may not start closing before this tick (the relock wait after it opens or is dropped). */
  relockTick: number;
}

/**
 * The War Council state of a side (DESIGN A18.5.1), hashed. Picks are indices into
 * `content.research.picks`. `cur` −1 = the slot is free.
 */
export interface ResearchState {
  /** Owned picks, in completion order. */
  owned: number[];
  cur: number;
  startTick: number;
  endTick: number;
  /** Milli-gold paid for `cur` (cancel refunds 75% of it). */
  paid: number;
}

/** One training queue item; the shared queue holds 5 (DESIGN A2.7 Training). */
export interface QueueItem {
  card: CardId;
  group: RoleGroup;
  progress: number;
  total: number;
  /** Finished but waiting for pop room ("ARMY FULL"). */
  waiting: boolean;
}

export interface TurretState {
  card: CardId;
  age: AgeId;
  level: number;
  state: 'building' | 'active' | 'selling' | 'replacing';
  readyTick: number;
  attack: AttackState;
  /**
   * The turret path (queue item 12 prototype): present only once the turret is ranked, hashed then. `rank` 1-3,
   * `branch` the rank III choice (0 Heavy Shot, 1 Tar Shot, −1 none yet), `rankPaid` milli-gold for the Sell refund,
   * `refitUntil` the tick its refit ends (no firing before it).
   */
  path?: TurretPathState;
}

/** A ranked turret's path state (queue item 12 prototype). */
export interface TurretPathState {
  rank: number;
  branch: number;
  rankPaid: number;
  refitUntil: number;
}

export interface ProjectileState {
  pid: number;
  side: Side;
  sourceId: number;
  sourceCard: CardId;
  targetId: number;
  x: number;
  toX: number;
  impactTick: number;
  attackIndex: number;
  visualId: VisualId;
}

export interface PowerCastState {
  castId: number;
  side: Side;
  /** The slot it was cast from (A2.9.1). */
  slot: PowerSlot;
  power: CardId;
  startTick: number;
  x: number;
  zone: number;
  nextIndex: number;
  levelBp: number;
  /** A strike's locked unit id, −1 otherwise (A2.9.7). */
  targetId: number;
}

export interface SideState {
  gold: number;
  xp: number;
  ageIndex: number;
  ascendUntil: number;
  queue: QueueItem[];
  pop: number;
  /**
   * The base's economy level for the art (the Treasury prop): the number of owned Economy research
   * picks (A18.5.4 replaced the Treasury upgrade; `treasuryUp` still marks each new level).
   */
  treasury: number;
  mountsOwned: number;
  turrets: (TurretState | null)[];
  /**
   * Reload progress per power slot in ppm, [Home, Field] (A2.9.3); 1,000,000 = reloaded. Empty slots
   * accrue too. `powerRem` carries the integer remainder so every reload is exact.
   */
  powerPpm: [number, number];
  powerRem: [number, number];
  /** The optional shared lockout (`economy.power.lockMs`): no cast before this tick (A2.9.3). */
  powerLockoutUntil: number;
  /** Per mount (own mounts, the extra boss mount included): no turret attack starts before this tick (Suppress, A2.9.7). */
  mountSilencedUntil: number[];
  stance: StanceMode;
  stanceReadyTick: number;
  /** The Hold flag, own-side p in milli-lu (A18.4.2), and when it may move again. */
  holdP: number;
  flagReadyTick: number;
  research: ResearchState;
  baseHp: number;
  baseMaxHp: number;
  lastStand: 'locked' | 'armed' | 'charging' | 'used';
  retreated: boolean;
  callStrikeReadyTick: number;
  /** The shared Fort slot is recharged from this tick (A16.14.2: first at 0:20, then 25 s after each placement). */
  fortReadyTick: number;
  /** Miracle (queue item 12 prototype): the window position of the age whose revive was used; present once used. */
  miracleAge?: number;
  /**
   * Lead a troop (queue item 28 prototype): the side's lead, present only once a lead command was applied in a match
   * that allows leading (`MatchConfig.lead`). `id` 0 = not leading. Read-only for views (the plume, the camera).
   */
  readonly lead?: { readonly id: number; readonly dir: -1 | 0 | 1; readonly armed: boolean };
  /**
   * Dive (signatures drop 3, A18.17.18): the side's dive lockout; none of its divers locks a point before this tick.
   * Present only in content with a `dive`, its own clock (never `callStrikeReadyTick`).
   */
  diveLockTick?: number;
}

/** The whole match state. Entities iterate in id order (DESIGN B3 Entities). */
export interface SimState {
  tick: number;
  phase: 'regulation' | 'overdrive' | 'siege' | 'ended';
  sides: [SideState, SideState];
  units: UnitState[];
  projectiles: ProjectileState[];
  casts: PowerCastState[];
  /** Traps on the lane, in id order (A16.14.3); walls, towers and camps are units. */
  traps: TrapState[];
  /** sfc32 state, seeded via xmur3 of `"${seed}"` (DESIGN B3 RNG). */
  rng: [number, number, number, number];
  nextId: number;
  outcome: MatchOutcome | null;
  /** FNV-1a state hash every 20 ticks (DESIGN B3 step 17). */
  hashes: number[];
}

/** A recorded match, about 5-20 KB (DESIGN B3 Replays). A differing `contentHash` cannot be played. */
export interface ReplayDoc {
  v: 1;
  simVersion: string;
  contentHash: string;
  seed: number;
  format: FormatId;
  sides: [SideConfig, SideConfig];
  modifiers: string[];
  training: MatchConfig['training'] | null;
  /** The War Path objective, when the match had one (A18.7.3). */
  victory?: VictoryRule;
  /** The lead tuning, when the match allowed leading (queue item 28 prototype). */
  lead?: LeadTuning;
  commands: TimedCommand[];
  result: MatchOutcome;
  finalHash: number;
  hashes: number[];
}

/** A running simulation (DESIGN B3). One `step()` = one 50 ms tick. */
export interface Sim {
  readonly state: Readonly<SimState>;
  readonly config: Readonly<MatchConfig>;
  step(cmds: readonly TimedCommand[]): readonly SimEvent[];
  hash(): number;
  observe(side: Side): Observation;
}

/** Signature of `createSim` in `src/sim/createSim.ts` (WP2). */
export type CreateSim = (cfg: MatchConfig) => Sim;

/** Signature of `replayMatch` in `src/sim/replay.ts` (WP2): re-simulates to `toTick` or the end (DESIGN B3). */
export type ReplayMatch = (r: ReplayDoc, content: CompiledContent, toTick?: number) => Sim;
