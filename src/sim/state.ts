/**
 * Internal simulation state (DESIGN B3). The runtime types extend the frozen contract types in
 * `src/contracts/sim.ts` with the bookkeeping the rules need (stickiness timers, leap state, cast hit
 * lists, ...). Every extension is a plain number, boolean, string or array, so the whole state stays
 * JSON-friendly and hashable, and `Sim.state` can expose it as `Readonly<SimState>`.
 *
 * Units (B3): x in milli-lu, HP/shields/damage in centi-units, gold and XP in milli-units, power charge
 * in ppm, time in 50 ms ticks. Entity ids come from one increasing counter (`nextId`) shared by units,
 * projectiles and casts; unit id 0 means "no target" and target id −1 is the enemy base.
 */
import type {
  AgeId,
  AttackState,
  CardId,
  DmgType,
  KillerKind,
  Loadout,
  MatchConfig,
  PowerCastState,
  PowerSlot,
  ProjectileState,
  QueueItem,
  Side,
  SideState,
  SimEvent,
  SimState,
  TrainingEvent,
  TrapState,
  TurretState,
  UnitState,
} from '@/contracts';
import { BP, LANE_MLU, MILLI, TICK_MS, assert, seedSfc32 } from '@/core';
import { matchMods, type MatchMods } from './modifiers';
import { emptySideFx, unlockPositions, type SideFx, type UnitFx } from './researchRules';
import type { ShotPath } from './pathRules';
import { rulesFor, type AreaKind, type AttackRules, type EconRules, type EscalationRt, type FormatRules, type SimRules, type StatusRules } from './rules';
import { compileLead, type LeadRt, type LeadRules } from './leadRules';
import { createSpatial, type SpatialIndex } from './spatial';
import type { DelayedRt } from './sig3aRules';

/** No target (ids start at 1). */
export const NO_TARGET = 0;
/** The enemy base as a target (DESIGN B15 `AttackState.targetId`). */
export const BASE_TARGET = -1;
/** `sourceId` of Age Power hits (no unit fired them). */
export const POWER_SOURCE_ID = -1;
/** `sourceId` of Last Stand hits. */
export const LAST_STAND_SOURCE_ID = -2;
/** Turrets have no entity id: their `sourceId` / `from` is −10 − (side × 4 + mount). */
export const TURRET_SOURCE_BASE = -10;
export const turretSourceId = (side: Side, mount: number): number => TURRET_SOURCE_BASE - (side * 4 + mount);
/** "Never attacked" marker for `lastAttackTick`, so the first attack of a unit is a first hit. */
export const NEVER = -1000000;

export interface AttackRt extends AttackState {
  /** Next stickiness re-check (A2.7 Targeting: every 1.0 s). */
  retargetTick: number;
  /** The pending attack is the first hit of an engagement (A2.7 First-hit bonus). */
  firstHit: boolean;
  /** The pending attack is the first bite after a pounce (A5.2 Sabertooth). */
  bite: boolean;
  /** Momentum (A18.17.3): the pending swing is a charge (attack 0 of Momentum units only; hashed when present). */
  chargeSwing?: boolean;
  /** Wedge (A18.17.5): the pending charge swing started in a wedge (set from a Momentum unit's first swing; hashed when present). */
  wedgeSwing?: boolean;
  /** Shove (A18.17.3): swings started since the last shove swing, and whether the pending one shoves (shove attacks only). */
  swings?: number;
  shoveSwing?: boolean;
  /**
   * Focus (signatures drop 2, A18.17.17; focus attacks only, hashed then): the target of the run of hits, the step of
   * the last swing started on it (0 = no run), and the tick its last hit landed.
   */
  focusId?: number;
  focusStep?: number;
  focusTick?: number;
  /** Lead a troop (queue item 28 prototype): the pending swing is a strike swing (attack 0 of a led troop; hashed when present). */
  strikeSwing?: boolean;
  /** The First Cut (item 15 4.2, `systems/draw.ts`): the pending swing is a cut (attack 0 of Draw troops only; hashed when present). */
  cutSwing?: boolean;
}

export interface UnitRt extends UnitState {
  attacks: AttackRt[];
  /** Index into `SimRules.unitList`. */
  ci: number;
  /** Damage per attack in centi at the unit's level. */
  dmg: number[];
  /** Damage against bases per attack in centi at the unit's level. */
  vsBase: number[];
  innateMax: number;
  innateRegen: number;
  /** Heal pool per pulse in centi at the unit's level (0 when it does not heal). */
  healPool: number;
  lastHitId: number;
  lastHitCard: CardId;
  lastHitKind: KillerKind | null;
  lastHitSide: Side;
  lastHitCast: number | null;
  /** Aura bonuses recomputed every tick (B3 step 6). Auras never stack: the strongest applies. */
  auraAttackSpeedBp: number;
  auraDamageBp: number;
  /** Ally move-speed aura (Aulos Piper) and Dread aura slow and mark from enemies (Bronze wave M4), bp. */
  auraSpeedBp: number;
  auraSlowBp: number;
  auraMarkBp: number;
  /** Pounce leap (A5.2); `leapEnd` 0 when not leaping. */
  leapFrom: number;
  leapTo: number;
  leapStart: number;
  leapEnd: number;
  /** Signed displacement of the last movement step (overtaking uses "is moving"). */
  moved: number;
  /** Troops class index (`researchRules.CLASSES`) of the card. */
  cls: number;
  /** Research picks that applied at spawn (A18.2 rule 2: never retroactive), for the hash. */
  picks: number[];
  /** Summed research and side-modifier effects fixed at spawn (A18.5), or null for none. */
  fx: UnitFx | null;
  /** Mail: flat reduction per hit taken, centi (A18.5.2). */
  mail: number;
  /** Last tick attack 0 had a target in range or a pending windup (A18.4.2 engagement freshness). */
  lastEngagedTick: number;
  /** Research aura (Bulwark, Rally) recomputed every tick: less damage taken, bp. */
  auraGuardBp: number;
  /** Sandbag Bunker cover (A16.14.3) recomputed every tick: less damage from attacks with range ≥ 100, bp. */
  auraCoverBp: number;
  /** A fort removed by decay (A16.14.2): `died` pays nobody unless an enemy hit it in the last 3 s. */
  decayed: boolean;
  /** A summoner's summons sent and not yet seen dead (X0 M3), pruned when it next summons. */
  summons: number[];
  /**
   * Momentum (A18.17.3): mlu walked forward freely since the run-up last emptied (capped at the card's run-up:
   * full = charging) and the ticks since it last moved forward. Present on Momentum units only, hashed then.
   */
  runUp?: number;
  stall?: number;
  /**
   * Formations (A18.17.5), derived in B3 step 6 from positions every tick and never hashed: the formation this
   * tick (`sigRules` `FORM_*`, 0 = none), its bonuses (damage, move and attack speed, bp), and the shield this
   * unit holds up for its side (reach behind it in mlu, share in bp, damage-type bits; 0 = none).
   */
  form: number;
  formDamageBp: number;
  formSpeedBp: number;
  formAttackSpeedBp: number;
  /** The shield's reach behind the troop, mlu; −1 = only itself (the kneeling Firing Line front). */
  coverBehind: number;
  coverBp: number;
  coverStops: number;
  /**
   * The Square (A18.17.5): the last tick its Square holds, set on a `line` troop's run when an enemy charger or
   * leaper comes near (the end timer, hashed; present only on troops that saw a threat).
   */
  squareUntil?: number;
  /** Burn (signatures drop 2, A18.17.17): who the ticks are credited to, present only while the troop burns (hashed then). */
  burnBy?: BurnCredit;
  /** Backstep (signatures drop 2, A18.17.17): no hop before this tick. Present on Backstep troops only, hashed then. */
  backstepTick?: number;
  /**
   * Overrun (signatures drop 2, A18.17.17): the enemies it trampled, as pairs (id, the first tick it may trample that
   * one again). Present on Overrun troops only, hashed then.
   */
  trampled?: number[];
  /**
   * The formation grace (F1, A18.17.5): the formation kind (`FORM_*`) this troop last qualified for and the last tick
   * it may keep it without qualifying again. Present on a member and through its grace (content with `links.graceMs`
   * only), hashed.
   */
  graceForm?: number;
  graceUntil?: number;
}

/** The source a Burn's ticks are credited to (A18.17.17): kills and bounty as for its hits. */
export interface BurnCredit {
  id: number;
  card: CardId;
  kind: KillerKind;
  side: Side;
  dmgType: DmgType;
}

export interface QueueItemRt extends QueueItem {
  /** Milli-gold paid on enqueue, refunded in full on cancel (A2.7 Training). */
  paid: number;
}

export interface TurretRt extends TurretState {
  attack: AttackRt;
}

export interface ProjectileRt extends ProjectileState {
  /** `attack`: a unit or turret attack; `strike`: a called strike (Radio Operator). */
  kind: 'attack' | 'strike';
  sourceKind: KillerKind;
  /** 'unit' or 'turret': where `ri` indexes the rules. */
  owner: 'unit' | 'turret';
  /** Index into `unitList` or `turretList`. */
  ri: number;
  /** Damage in centi (level scaled). */
  dmg: number;
  vsBase: number;
  dmgBuffBp: number;
  /** Smoke Screen miss rolled at fire time (A5.7). */
  miss: boolean;
  fromX: number;
  startTick: number;
  /** Mount index for turret projectiles (−1 otherwise). */
  mount: number;
  /** First-hit bonus of a ranged unit attack, applied to the homing primary (A17.15; BP and 0 otherwise). */
  bonusBp: number;
  bonusKb: number;
  /** Research: extra damage against targets with these tag bits (Hunters). */
  vsTags: number;
  vsBp: number;
  /** Troops class index of the source unit (−1 for turrets and powers): Plating, Skirmish (A18.5.2). */
  srcCls: number;
  /** Turret paths and War Council III (queue item 12 prototype, `paths.ts`); absent unless in use, hashed then. */
  path?: ShotPath;
  /** A field tower's shot (A16.14.3): ×0.5 in Siege like a turret, never hits a fort. */
  tower: boolean;
  /** Shove (A18.17.3): the knockback a shove shot gives its primary, mlu (0 = a stagger only). */
  shoveKb: number;
  /** Shove (A18.17.3): a shove shot; it staggers its primary (hashed when set). */
  shove: boolean;
  /** Focus (A18.17.17): the step multiplier of a focus attack's shot, bp (set on focus shots only, hashed then). */
  focusBp?: number;
  /** Rampage (A18.17.17): extra targets for the shot's area (set on rampaging shots only, hashed then). */
  extraTargets?: number;
  /** Lead a troop (queue item 28): a strike shot's multiplier for its homing primary, bp (strike shots only, hashed then). */
  strikeBp?: number;
}

export interface CastRt extends PowerCastState {
  telegraphEnd: number;
  /** Last tick of the effect (inclusive). */
  endTick: number;
  /** Whole gold paid (the effective cost, A2.9.2). */
  cost: number;
  /**
   * The reach area (A2.9.4, the hard mask), own-frame p in mlu, inclusive: only enemies whose centre
   * lies in [areaMin, areaMax] are eligible (charges: whose body overlaps the run).
   */
  areaMin: number;
  areaMax: number;
  /**
   * Enemies this cast has affected (A2.9.5: they stay eligible; a dead one keeps its place). Sweeps hit
   * each once; stampedes count hits in `hitCounts`.
   */
  hitIds: number[];
  hitCounts: number[];
  /** Stampede: per runner, the ids it already hit. */
  runnerHits: number[][];
  /** One-shot effects (buffAll, paradrop) done. */
  applied: boolean;
}

export interface SideRt extends SideState {
  queue: QueueItemRt[];
  turrets: (TurretRt | null)[];
  /** Cards this side has played (trained, built, cast): the opponent's Scouted list (A3). */
  played: CardId[];
  emoteReadyTick: number;
  /** Tick the Last Stand charge completes (0 when not charging). */
  lastStandFireTick: number;
  /** Passive income accumulated since the last per-second `goldEarned` / `xpEarned` event. */
  passiveGoldAcc: number;
  passiveXpAcc: number;
  /** Unlocked tray slots per age (tutorial trays, A8); null = every slot. */
  trays: Partial<Record<AgeId, number[]>> | null;
  /** Summed side effects of the owned research picks (A18.5.3-A18.5.5), recomputed when a pick completes. */
  fx: SideFx;
  /** A18.7.3 `target` victory: HP of this side's marked turret (centi), −1 when none. */
  markHp: number;
  /** Mount of the marked turret (−1 when none): it cannot be sold or modernised. */
  markMount: number;
  /** Lead a troop (queue item 28 prototype): created by the side's first accepted `lead`, hashed from then on. */
  lead?: LeadRt;
}

export interface SimStateRt extends SimState {
  sides: [SideRt, SideRt];
  units: UnitRt[];
  projectiles: ProjectileRt[];
  casts: CastRt[];
  traps: TrapState[];
  /**
   * Signatures drop 3 (A18.17.18, SIM-A3): the pending delayed impacts (Fuse's charges, Dive's landings) in pid order.
   * Absent until the first one is made (only on content with a fuse or a dive), hashed only while one is pending.
   */
  delayed?: DelayedRt[];
}

/** One impact collected during a tick and applied in step 13 (A2.7 Impact resolution). */
export interface Impact {
  /** The power cast this impact belongs to (barrage blasts pick their eligible targets through it, A2.9.5). */
  cast: CastRt | null;
  /** A strike shot: Epics take `economy.power.strikeEpicBp` (A2.9.6). */
  strike: boolean;
  /** Statuses a power applies to each unit it damages, after the damage (fields, A2.9.7). */
  powerStatuses: readonly StatusRules[] | null;
  side: Side;
  sourceId: number;
  sourceCard: CardId;
  sourceKind: KillerKind;
  castId: number | null;
  dmgType: DmgType;
  /** Damage in centi, level scaled. */
  dmg: number;
  vsBase: number;
  atk: AttackRules | null;
  /** Primary target: a unit id, BASE_TARGET, or NO_TARGET for a point impact. */
  targetId: number;
  /** Impact point (area centre). */
  x: number;
  /** Area kind; `blast` = exempt from the area rule (powers, Last Stand, death explosions, A2.6). */
  area: AreaKind | 'blast';
  radius: number;
  hitsGround: boolean;
  hitsAir: boolean;
  /** First-hit multiplier and knockback for the primary (A2.7); ignored by Brace. */
  bonusBp: number;
  bonusKb: number;
  dmgBuffBp: number;
  turret: boolean;
  /** Power or Last Stand: Legendaries take 50%, Shield Wall does not apply (A2.7, A5.3). */
  power: boolean;
  /** Knockback applied to every ground target (stampede, Last Stand), mlu. */
  kb: number;
  /** Attacker position; "behind" for cleave, pierce and follow-behind is away from it. */
  srcX: number;
  /** Range of the source attack or ability (mlu); Shield Wall resists sources with range ≥ 100 lu (A5.3). */
  srcRange: number;
  /** Research: extra damage against targets with these tag bits (Hunters, A18.5.2). */
  vsTags: number;
  vsBp: number;
  /** Troops class index of the source unit (−1 for turrets, powers and Last Stand). */
  srcCls: number;
  /**
   * May touch forts (A16.14.2): unit attacks, death explosions and called strikes; never powers, Last
   * Stand, turrets, field towers or traps.
   */
  forts: boolean;
  /** Statuses a trap applies to each unit it damages, after the damage (A16.14.3). */
  trapStatuses: readonly StatusRules[] | null;
  /** Shove (A18.17.3): a shove swing's hit; it staggers its primary (spoils its windup). */
  shove: boolean;
  /** Shove (A18.17.3): the push on the primary, mlu, at most to the end of the shover's reach (0 = a stagger only); resist as A2.7. */
  shoveKb: number;
  /** Wedge (A18.17.5): a wedge's charge hit also hits the enemy directly behind its primary for this share of the hit, bp (0 = none). */
  wedgeBp: number;
  /** Focus (A18.17.17): the multiplier of a focus attack's step on the primary, bp; outside the cap, Brace keeps it. Absent = ×1. */
  focusBp?: number;
  /** Rampage (A18.17.17): targets added to the area's count (cleave, pierce, chain) or cap (splash, follow-behind, line). */
  extraTargets?: number;
  /**
   * Lead a troop (queue item 28): a strike's multiplier on the primary, bp. It applies to braced troops too; with a
   * first-hit or charge bonus the larger that applies to the target is used, never both (`damage.ts`).
   */
  strikeBp?: number;
  /** Turret paths and War Council III (queue item 12 prototype, `paths.ts`); absent unless in use. */
  path?: ShotPath;
  /** Signatures drop 3 (A18.17.18, SIM-A3): a delayed impact's arrival (a Fuse blast, a dive landing); `delayedImpact.ts` resolves it. */
  delayed?: DelayedRt;
  /** The First Cut (item 15 4.2, `systems/draw.ts`): a cut's hit (× the draw multiplier, then the spoil); absent otherwise. */
  draw?: true;
  /** The First Cut: dropped by a cut that landed first on its source this tick (rule 2's same-tick order). */
  dropped?: true;
}

/** A queued displacement, applied after all damage in step 13 (A2.7 Knockback and pulls). */
export interface Knock {
  id: number;
  /** Displacement in the target's p-frame before resist: negative = toward its own gate. */
  dp: number;
  /** Toad drag: stops at the target's frontmost ally and short of the dragging side's nearest ground unit. */
  drag: boolean;
  /**
   * Shove (A18.17.3): the shove spoils the target's pending windup even where Brace or flight resists the whole push
   * (a zero-length `knockback` then tells the view). Set only by shove swings.
   */
  spoil?: boolean;
  /** The First Cut (`systems/draw.ts`): the cut dropped the target's swing due this tick, so the stagger reports it spoiled. */
  cutDropped?: true;
}

/** Per-match context shared by all systems. Created once by `createSim`. */
export interface Ctx {
  cfg: MatchConfig;
  rules: SimRules;
  econ: EconRules;
  fmt: FormatRules;
  mods: MatchMods;
  s: SimStateRt;
  /** Events of the current tick. */
  ev: SimEvent[];
  tick: number;
  impacts: Impact[];
  knocks: Knock[];
  manualLastStand: [boolean, boolean];
  stanceEnabled: [boolean, boolean];
  overdriveTick: number | null;
  siegeTick: number | null;
  finalBellTick: number | null;
  retreatTick: number | null;
  /**
   * Last Base Standing's Siege steps (A2.10.1), shifted with Siege by a Siege-moving modifier; null in a
   * format with a Final Bell (and with the training `noClock`). Derived from the format, never hashed.
   */
  escalation: readonly EscalationRt[] | null;
  /** A18.7.3 `survive` victory: the tick and the side that wins by holding out (null = none). */
  surviveTick: number | null;
  surviveSide: Side;
  /** A18.7.3 `target` victory: the side that wins by destroying the marked turret. */
  targetSide: Side | null;
  /** Rank unlock positions for this window (A18.5.1), see `researchRules.unlockPositions`. */
  rankUnlock: readonly number[];
  /** Training script sorted by tick; `scriptCursor` is the next event. */
  script: readonly TrainingEvent[];
  scriptCursor: number;
  /** Per-tick spatial index (built at step 7) and a scratch list for range queries. */
  spatial: SpatialIndex;
  scratch: UnitRt[];
  /**
   * The fort contact rule (A16.14.2), re-picked every tick at step 8: attacker id → the fort its attack 0
   * may hit as if in range. Derived state (never hashed).
   */
  contact: Map<number, number>;
  /**
   * Signatures (A18.17), derived every tick in step 6 and never hashed: each side's troops holding a shield up
   * (Cover, the Shield Wall, a kneeling front), scanned per covered impact, and the formation of every unit at
   * the last pass (id → `FORM_*`), for the `formed` and `unformed` events.
   */
  coverers: [UnitRt[], UnitRt[]];
  forms: Map<number, number>;
  /** The Legion's shells at the last testudo pass (A18.17.6; `systems/testudo.ts`), for `formed` / `unformed`; never hashed. */
  shells?: Map<number, { side: Side; key: string }>;
  /** Primed (signatures drop 3, A18.17.18; `primed.ts`): the primed cards whose cycle the last step-7 pass found ready; never hashed. */
  primedOn?: Set<number> | undefined;
  /** Lead a troop (queue item 28 prototype): the compiled tuning, or null when the match does not allow leading. */
  lead: LeadRules | null;
}

/** Creates the context and the tick-0 state for a match. */
export function createCtx(cfg: MatchConfig): Ctx {
  const rules = rulesFor(cfg.content);
  const fmt = rules.formats[cfg.format];
  assert(fmt !== undefined, `unknown format ${cfg.format}`);
  assert(fmt.ages.length > 0, `format ${cfg.format} has no ages`);
  const mods = matchMods(cfg.modifiers, cfg.content);
  const econ = rules.econ;
  const t = cfg.training;
  const noClock = t?.noClock === true;
  const siegeShift = Math.trunc(mods.siegeEarlierMs / TICK_MS);
  const siegeTick = noClock || fmt.siegeTick === null ? null : Math.max(1, fmt.siegeTick - siegeShift);
  const script = [...(t?.script ?? [])].sort((a, b) => a.tick - b.tick || a.side - b.side);

  const firstAge = fmt.ages[0] as AgeId;
  const victory = cfg.victory;
  const sides = [0, 1].map((side) => {
    const baseMax = baseMaxHpFor(rules, cfg, side as Side, firstAge);
    const hp = side === 1 && t?.enemyBaseStartBp !== undefined ? Math.trunc((baseMax * t.enemyBaseStartBp) / BP) : baseMax;
    const s: SideRt = {
      gold: econ.startGold,
      xp: 0,
      ageIndex: 0,
      ascendUntil: 0,
      queue: [],
      pop: 0,
      treasury: 0,
      mountsOwned: 1,
      turrets: new Array<TurretRt | null>(econ.mountCount).fill(null),
      // A2.9.3: every slot starts 25% reloaded (empty slots too).
      powerPpm: [econ.power.startPpm, econ.power.startPpm],
      powerRem: [0, 0],
      powerLockoutUntil: 0,
      mountSilencedUntil: new Array<number>(econ.mountCount).fill(0),
      stance: 'charge',
      stanceReadyTick: 0,
      holdP: econ.holdMin,
      flagReadyTick: 0,
      research: { owned: [], cur: -1, startTick: 0, endTick: 0, paid: 0 },
      baseHp: hp,
      baseMaxHp: baseMax,
      lastStand: 'locked',
      retreated: false,
      callStrikeReadyTick: 0,
      played: [],
      emoteReadyTick: 0,
      lastStandFireTick: 0,
      passiveGoldAcc: 0,
      passiveXpAcc: 0,
      // Tutorial trays restrict the learner (side 0) only; bots train from their full loadout (A8).
      trays: side === 0 && t?.trays ? cloneTrays(t.trays) : null,
      fx: emptySideFx(),
      markHp: -1,
      markMount: -1,
      // A16.14.2: the Fort slot is first ready at 0:20
      fortReadyTick: econ.fort ? econ.fort.firstReadyTicks : 0,
      // Signatures drop 3 (A18.17.18, M0 slot): the side's dive lockout, only in content with a dive (hashed then).
      diveLockTick: rules.sig3.dive ? 0 : undefined,
    };
    return s;
  }) as [SideRt, SideRt];
  // A18.11 side modifiers: one extra fixed turret on a fifth mount (a boss base), active from the start.
  for (const side of [0, 1] as const) {
    const extra = cfg.sides[side].sideMods?.extraTurret;
    const tr = extra ? rules.turrets[extra] : undefined;
    if (!extra || !tr) continue;
    const sd = sides[side];
    sd.turrets.length = econ.mountCount;
    sd.mountSilencedUntil = new Array<number>(econ.mountCount + 1).fill(0);
    sd.turrets.push({
      card: extra,
      age: tr.age,
      level: cfg.sides[side].levels[extra] ?? 1,
      state: 'active',
      readyTick: 0,
      attack: { targetId: 0, impactTick: 0, nextAttackTick: 0, lastAttackTick: NEVER, retargetTick: 0, firstHit: false, bite: false },
    });
  }
  // A18.7.3 target victory: the enemy's marked turret gets its own HP.
  if (victory?.kind === 'target') {
    const winner = victory.side === 1 ? 1 : 0;
    const d = sides[winner === 0 ? 1 : 0];
    if (Number.isInteger(victory.mount) && victory.mount >= 0 && victory.mount < d.turrets.length && victory.hp > 0) {
      d.markMount = victory.mount;
      d.markHp = Math.trunc(victory.hp) * 100;
    }
  }

  const s: SimStateRt = {
    tick: 0,
    phase: 'regulation',
    sides,
    units: [],
    projectiles: [],
    casts: [],
    traps: [],
    rng: seedSfc32(cfg.seed),
    nextId: 1,
    outcome: null,
    hashes: [],
  };
  return {
    cfg,
    rules,
    econ,
    fmt,
    mods,
    s,
    ev: [],
    tick: 0,
    impacts: [],
    knocks: [],
    manualLastStand: t?.manualLastStand ? [t.manualLastStand[0], t.manualLastStand[1]] : [true, true],
    stanceEnabled: t?.stanceEnabled ? [t.stanceEnabled[0], t.stanceEnabled[1]] : [true, true],
    overdriveTick: noClock ? null : fmt.overdriveTick,
    siegeTick,
    finalBellTick: noClock ? null : fmt.finalBellTick,
    retreatTick: noClock ? null : fmt.retreatTick,
    escalation:
      noClock || !fmt.escalation || siegeTick === null || fmt.siegeTick === null
        ? null
        : fmt.escalation.map((x) => ({ ...x, tick: Math.max(1, x.tick - ((fmt.siegeTick as number) - siegeTick)) })),
    surviveTick: victory?.kind === 'survive' && victory.atMs > 0 ? Math.max(1, Math.trunc(victory.atMs / TICK_MS)) : null,
    surviveSide: victory?.kind === 'survive' && victory.side === 1 ? 1 : 0,
    targetSide: victory?.kind === 'target' ? (victory.side === 1 ? 1 : 0) : null,
    rankUnlock: unlockPositions(rules.research, fmt.ages.length),
    script,
    scriptCursor: 0,
    spatial: createSpatial(),
    scratch: [],
    contact: new Map<number, number>(),
    coverers: [[], []],
    forms: new Map<number, number>(),
    lead: compileLead(cfg.lead),
  };
}

/** Base max HP (centi) of a side in an age: the age's `baseHp` (8,000 × P since the MVP balance pass), plus its `sideMods.baseHpBp` (A2.2, A18.11). */
export function baseMaxHpFor(rules: SimRules, cfg: MatchConfig, side: Side, age: AgeId): number {
  const base = rules.baseHp[age] * 100;
  const bp = cfg.sides[side].sideMods?.baseHpBp ?? 0;
  return bp > 0 ? Math.trunc((base * (BP + Math.trunc(bp))) / BP) : base;
}

function cloneTrays(t: Partial<Record<AgeId, number[]>>): Partial<Record<AgeId, number[]>> {
  const out: Partial<Record<AgeId, number[]>> = {};
  for (const k of (Object.keys(t) as AgeId[]).sort()) {
    const v = t[k];
    if (v) out[k] = [...v];
  }
  return out;
}

// ---------------------------------------------------------------------------------------------
// Accessors shared by systems.

export const other = (side: Side): Side => (side === 0 ? 1 : 0);

/** The side's current age id (the format's ages in order; `ageIndex` is the position). */
export function ageOf(ctx: Ctx, side: Side): AgeId {
  return ctx.fmt.ages[ctx.s.sides[side].ageIndex] as AgeId;
}

/** `AgeDef.index` of the side's current age. */
export function ageIdxOf(ctx: Ctx, side: Side): number {
  return ctx.rules.ageIdx[ageOf(ctx, side)];
}

export function isFinalAge(ctx: Ctx, side: Side): boolean {
  return ctx.s.sides[side].ageIndex >= ctx.fmt.ages.length - 1;
}

/** XP (milli) needed to evolve out of the current age, or null in the final age (A2.4, A9.1 Fast Forward). */
export function thresholdOf(ctx: Ctx, side: Side): number | null {
  const t = ctx.fmt.thresholds[ctx.s.sides[side].ageIndex];
  if (t === null || t === undefined) return null;
  return Math.trunc((t * MILLI * ctx.mods.xpThresholdBp) / BP);
}

/** XP cap (milli): 1.5 × threshold, or the final-age cap (1,200) in the format's final age (A2.4). */
export function xpCapOf(ctx: Ctx, side: Side): number {
  const t = thresholdOf(ctx, side);
  if (t === null) return ctx.econ.finalAgeXpCap;
  return Math.trunc((t * ctx.econ.xpCapBp) / BP);
}

/** XP as bp of the current threshold; in the final age, of the Overcharge amount (A2.4). */
export function xpBp(ctx: Ctx, side: Side): number {
  const t = thresholdOf(ctx, side) ?? ctx.econ.overchargeXp;
  return t > 0 ? Math.trunc((ctx.s.sides[side].xp * BP) / t) : 0;
}

export function isAscending(ctx: Ctx, side: Side): boolean {
  return ctx.s.sides[side].ascendUntil > 0;
}

/** Evolve is available: XP ≥ threshold, not final, not ascending (A2.4). */
export function canEvolve(ctx: Ctx, side: Side): boolean {
  const t = thresholdOf(ctx, side);
  return t !== null && !isAscending(ctx, side) && ctx.s.sides[side].xp >= t;
}

export function loadoutOf(ctx: Ctx, side: Side): Loadout | undefined {
  return ctx.cfg.sides[side].loadouts[ageOf(ctx, side)];
}

/** The power card in a slot of the side's current loadout, or null (A2.9.1). Unknown ids read as empty. */
export function slotPower(ctx: Ctx, side: Side, slot: PowerSlot): CardId | null {
  const lo = loadoutOf(ctx, side);
  const id = lo?.powers?.[slot] ?? null;
  return id !== null && ctx.rules.powers[id] ? id : null;
}

/** The Fort card of the side's current loadout, or null (A16.14.1). Unknown ids read as empty. */
export function slotFort(ctx: Ctx, side: Side): CardId | null {
  const id = loadoutOf(ctx, side)?.fort ?? null;
  return id !== null && ctx.rules.forts[id] ? id : null;
}

export function cardLevel(ctx: Ctx, side: Side, card: CardId): number {
  return ctx.cfg.sides[side].levels[card] ?? 1;
}

/** Effective unit card cost in milli-gold (A9.1 Heavy Metal). */
export function unitCost(ctx: Ctx, card: CardId): number {
  const r = ctx.rules.units[card];
  if (!r) return 0;
  return Math.trunc((r.cost * MILLI * ctx.mods.costBp[r.group]) / BP);
}

/** Base HP in bp of max. */
export function baseHpBp(side: SideState): number {
  if (side.baseMaxHp <= 0) return 0;
  const hp = side.baseHp < 0 ? 0 : side.baseHp;
  return Math.trunc((hp * BP) / side.baseMaxHp);
}

/** The lane length in milli-lu. */
export const LANE = LANE_MLU;
