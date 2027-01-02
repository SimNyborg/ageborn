/**
 * The bot's picture of the match at decision time: the delayed observation plus its own pending
 * commands (ledger.ts), with the derived quantities the A7.2 scoring terms use. Positions are own-side
 * progress p in milli-lu (the observation's frame); money is milli-gold; card values are whole gold.
 */
import type {
  AgeId,
  BotProfile,
  CardId,
  FormationKind,
  FortKind,
  ObservedFortPad,
  Observation,
  PowerDef,
  PowerSlot,
  ResearchView,
  Side,
  StanceMode,
  TestudoPhase,
} from '@/contracts';
import { BP, MILLI, PPM, TICKS_PER_SECOND, frontP } from '@/core';
import type { CardBook, FortCard, PowerInfo, UnitCard } from './book';
import type { Ledger } from './ledger';
import { evolveVisible } from './memory';
import { queueMaxWith, trainCostWith } from './paths';

export interface SeenUnit {
  id: number;
  card: CardId;
  /** The card's book entry; undefined for cards the book does not know. */
  def: UnitCard | undefined;
  /** Card value V in whole gold (A7.2). */
  value: number;
  p: number;
  hp: number;
  /** HP plus shields (centi), what a power's damage must get through. */
  hpTotal: number;
  maxHp: number;
  air: boolean;
  /** Summoned (drops, Vanguard, riders, levies): never the power front F (A2.9.4). */
  summoned: boolean;
  level: number;
  /** A camp's Levy (A16.14.3): valued at its AI value, never in the attack clock or the counter scoring. */
  levy: boolean;
  /** Power cap order group (A2.9.5, core `capCompare`): 1 for levies (always last), else 0. */
  capRank: number;
  /**
   * Signatures (A18.17), public like HP and reported by the sim only for drop-1 cards: a Momentum troop charging
   * now (its next hit is the charge), the formation it belongs to and a legionary's shell phase (null = open).
   */
  charging: boolean;
  formation: FormationKind | null;
  testudo: Exclude<TestudoPhase, 'open'> | null;
  /**
   * Drop 2's Tunnel (A18.17.17), public like the trail on the lane: the troop digs in, travels underground or
   * surfaces. Reported by the sim only for tunnelers; absent (false) on every other unit.
   */
  burrowed?: boolean;
  /**
   * Drop 3 (A18.17.18), public like the tells on the lane and absent on every unit of earlier content: the earliest
   * charge stuck on this unit (its blast tick and planter id), a diver's locked point (own-frame p, milli-lu; half width
   * in milli-lu; landing tick), a hardlight wall the EMP switched off, a primed cycle that is ready (the glint).
   */
  fuse?: { tick: number; by: number };
  diving?: { p: number; half: number; impactTick: number };
  coverOff?: true;
  primed?: true;
  /** The First Cut (item 15 4.8), public like the pose: a Draw troop that is ready (sheathed). Absent otherwise. */
  ready?: true;
}

/**
 * A wall, tower or camp on the lane (A16.14): listed apart from units, never army, never a power target.
 * `p` is the bot's frame in milli-lu, like units.
 */
export interface SeenFort {
  id: number;
  card: CardId;
  kind: Exclude<FortKind, 'trap'>;
  def: FortCard | undefined;
  /** Card value in whole gold (its price). */
  value: number;
  p: number;
  hp: number;
  maxHp: number;
  /** Still a scaffold: it does not block, fire or spawn yet. */
  scaffold: boolean;
  /** A Mint's payouts left (queue item 42; public, the purse pips), absent for other forts. */
  mintLeft?: number;
}

/** A trap (always visible to both sides, A16.14.3), `p` in the bot's frame (milli-lu). */
export interface SeenTrap {
  id: number;
  card: CardId;
  value: number;
  p: number;
  armed: boolean;
  charges: number;
}

/**
 * The bot's Fort slot as it can use it now (A16.14.2), after its own pending commands: the card, its
 * price (milli), whether the slot will be recharged when a command issued now runs, what is alive and
 * the pads as the rules saw them (a pad a pending placement uses reads as taken).
 */
export interface FortSlotView {
  card: CardId;
  def: FortCard;
  cost: number;
  ready: boolean;
  /** Ticks until the slot is ready for a command issued now (0 = ready). */
  readyIn: number;
  alive: number;
  towers: number;
  campAlive: boolean;
  pads: ObservedFortPad[];
}

/**
 * One of the bot's power slots as it can use it now (A2.9.1-A2.9.3): the equipped power, its effective
 * cost (milli-gold) and whether it is reloaded and affordable after pending commands.
 */
export interface PowerSlotView {
  slot: PowerSlot;
  info: PowerInfo;
  /** Effective cost, milli-gold. */
  cost: number;
  ppm: number;
  /** Time since this slot's last cast, ms, read from its observed reload (ppm × reload, the slot's rate already in it); a slot that was never cast reads as cast at 0. */
  sinceCastMs: number;
  reloaded: boolean;
  affordable: boolean;
}

export interface TraySlot {
  slot: number;
  card: UnitCard;
}

export interface View {
  /** Estimated current tick: observation tick + snapshot delay. */
  now: number;
  side: Side;
  phase: Observation['phase'];
  obs: Observation;
  /** Own gold after pending commands, milli. */
  gold: number;
  /** The current age in `book.ageOrder` (the window position plus where the window starts, A18.3.4). */
  ageIndex: number;
  age: AgeId | null;
  /** Evolve is legal as far as the bot can tell (A2.4). */
  evolveReady: boolean;
  queue: CardId[];
  /** Pop of units alive plus queued (A2.7). */
  popCommitted: number;
  /** Economy research picks owned or pending (the Treasury level before A18.5.4). */
  treasury: number;
  /** The War Council as seen (A18.5.1), with a pending research counted as in progress. */
  research: ResearchView;
  mountsOwned: number;
  /** Turret per mount after pending builds: card and age index (and its path rank, queue item 12 prototype). */
  turrets: ({ card: CardId; ageIndex: number; rank?: number } | null)[];
  /** The training queue size (the table's, Guildhall −1; queue item 12 prototype). */
  queueMax: number;
  turretsBuilt: number;
  /** Mount is building or modernising. */
  mountBusy: boolean[];
  /** A power slot is reloaded and affordable (A2.9.2-A2.9.3); `powerSlot` is it (Home first). */
  powerReady: boolean;
  powerSlot: PowerSlot | null;
  power: PowerDef | undefined;
  /** Both equipped slots (Home first), empty ones left out; no slot while a cast is pending or the age is uncertain. */
  powerSlots: PowerSlotView[];
  /** The power front F (A2.9.4): the frontmost trained, landed ground unit, or null. */
  powerFront: number | null;
  /** The second front unit's p (A2.9.4 `frontRank` 2), or null. */
  powerFront2: number | null;
  /** The bot's loadout multiplier estimate, bp: the average level multiplier of its own units on the lane. */
  levelBp: number;
  stance: StanceMode;
  stanceReady: boolean;
  /** The Hold flag after pending commands, own-side p in milli-lu (A18.4.2), and whether it may move now. */
  holdP: number;
  flagReady: boolean;
  baseHpBp: number;
  lastStandArmed: boolean;
  tray: TraySlot[];
  turretCards: (CardId | null)[];
  /** A Legendary is alive or queued on the bot's side (A2.7 limit). */
  legendaryInField: boolean;
  ageUncertain: boolean;
  mine: SeenUnit[];
  foes: SeenUnit[];
  myArmy: number;
  foeArmy: number;
  /** p of the bot's frontmost ground unit, or null without ground units. */
  myFront: number | null;
  /** p (bot frame) of the foe ground unit nearest the bot's gate, or null. */
  foeFront: number | null;
  /** Forts on the lane, listed apart from units (A16.14.7): never army, never power targets. */
  myForts: SeenFort[];
  foeForts: SeenFort[];
  /** Traps of each side (always visible, A16.14.3). */
  myTraps: SeenTrap[];
  foeTraps: SeenTrap[];
  /** The Fort slot, or null when the loadout has none (a locked slot arrives empty) or the age is uncertain. */
  fort: FortSlotView | null;
  /** The opponent's public fort ring (A16.14.7): the card once scouted, ticks until ready; null without a slot. */
  foeFortRing: { card: CardId | null; readyTicks: number } | null;
}

function seen(book: CardBook, u: Observation['units'][number]): SeenUnit {
  const def = book.units[u.card];
  const levy = def?.levy === true;
  return {
    id: u.id,
    card: u.card,
    def,
    // One lane unit's share of its card (a squad member is half or a third, X0 M1).
    value: def?.memberValue ?? 0,
    p: u.p,
    hp: u.hp,
    hpTotal: u.hp + u.shield,
    maxHp: u.maxHp,
    air: u.air,
    summoned: u.summoned,
    level: u.level,
    levy,
    capRank: levy ? 1 : 0,
    charging: u.charging === true,
    formation: u.formation ?? null,
    testudo: u.testudo ?? null,
    ...(u.burrowed === true ? { burrowed: true } : {}),
    ...(u.fuse ? { fuse: { tick: u.fuse.tick, by: u.fuse.by } } : {}),
    ...(u.diving ? { diving: { p: u.diving.p, half: u.diving.halfLu * MILLI, impactTick: u.diving.impactTick } } : {}),
    ...(u.coverOff === true ? { coverOff: true as const } : {}),
    ...(u.primed === true ? { primed: true as const } : {}),
    ...(u.ready === true ? { ready: true as const } : {}),
  };
}

function seenFort(book: CardBook, u: Observation['units'][number], kind: Exclude<FortKind, 'trap'>): SeenFort {
  const def = book.forts[u.card];
  return { id: u.id, card: u.card, kind, def, value: def?.value ?? 0, p: u.p, hp: u.hp, maxHp: u.maxHp, scaffold: u.scaffold === true, ...(u.mintLeft !== undefined ? { mintLeft: u.mintLeft } : {}) };
}

/** A unit a player would call a "trained" soldier: not summoned, not a fort (A16.14.7 camp rule). */
export function trained(u: SeenUnit): boolean {
  return !u.summoned && !u.levy;
}

/**
 * The Fort slot after pending commands (A16.14.2). Ready when the recharge ends by the time a command
 * issued at `now` runs (the observation is `now − obs.tick` old; commands run a tick later).
 */
function fortSlot(obs: Observation, now: number, book: CardBook, ledger: Ledger, ageUncertain: boolean): FortSlotView | null {
  const f = obs.me.fort;
  const def = f ? book.forts[f.card] : undefined;
  if (!f || !def || ageUncertain) return null;
  let alive = f.alive;
  let towers = 0;
  for (const u of obs.units) if (u.side === obs.side && u.hp > 0 && u.fort === 'tower') towers += 1;
  let campAlive = f.campAlive;
  let pendingPlace = false;
  const pads = f.pads.map((p) => ({ ...p }));
  for (const p of ledger.pending()) {
    const a = p.action;
    if (a.kind !== 'fort') continue;
    pendingPlace = true;
    alive += 1;
    const k = book.forts[a.card]?.kind;
    if (k === 'tower') towers += 1;
    if (k === 'camp') campAlive = true;
    const pad = pads[a.pad];
    if (pad) {
      pad.legal = false;
      pad.safe = false;
      pad.reason = 'fortPadTaken';
    }
  }
  const readyIn = pendingPlace ? book.econ.fortRechargeTicks : Math.max(0, f.readyTicks - (now + 1 - obs.tick));
  return { card: f.card, def, cost: f.cost * MILLI, ready: readyIn === 0, readyIn, alive, towers, campAlive, pads };
}

/** Level multiplier in bp (A5.1): 10,000 + step × (L − 1), L in 1..max. */
export function levelMultBp(book: CardBook, level: number): number {
  const l = Math.max(1, Math.min(book.econ.maxLevel, Math.trunc(level)));
  return BP + book.econ.levelStepBp * (l - 1);
}

/** A plunderer this close to the bot's gate, beyond its reach and its walk over the span, may hit the base (lu). */
const PLUNDER_SLACK = 30 * MILLI;

/**
 * Plunder (A18.17.3): every base hit of an enemy plunderer (the Brigand) takes its plunder from the bot's gold, so
 * gold the delayed observation shows may be gone when a command issued now runs. The bot keeps back the plunder of
 * the hits that can land before then: each enemy plunderer within its reach, plus its walk over the span, of the
 * gate, one hit per attack interval in the span and one more. Milli-gold; 0 on live content (no Plunder).
 */
export function plunderReserve(obs: Observation, now: number, book: CardBook): number {
  const span = Math.max(0, now + 1 - obs.tick);
  let sum = 0;
  for (const u of obs.units) {
    if (u.side === obs.side || u.hp <= 0) continue;
    const c = book.units[u.card];
    const s = c?.sig;
    if (!c || !s || s.plunder <= 0 || s.plunderTicks <= 0) continue;
    const walk = Math.trunc((c.speed * MILLI * span) / TICKS_PER_SECOND);
    if (u.p > c.range + walk + PLUNDER_SLACK) continue;
    sum += s.plunder * (1 + Math.trunc(span / s.plunderTicks));
  }
  return sum;
}

/** Builds the decision-time view from a delayed observation and the ledger. */
export function buildView(obs: Observation, now: number, book: CardBook, ledger: Ledger): View {
  const me = obs.me;
  const pending = ledger.pending();
  // A18.17.3 Plunder: the gold an enemy plunderer at the gate may take before a command runs is kept back.
  let gold = me.gold - ledger.pendingGold() - plunderReserve(obs, now, book);
  if (gold < 0) gold = 0;
  const queue = [...me.queue, ...ledger.pendingTrains()];
  let treasury = me.treasury;
  let research: ResearchView = me.research;
  let mountsOwned = me.mountsOwned;
  const pendingSlots = new Set<PowerSlot>();
  let stance = me.stance;
  let holdP = me.holdP * MILLI;
  const turrets: View['turrets'] = me.turrets.map((t) =>
    t ? { card: t.card, ageIndex: book.turrets[t.card]?.ageIndex ?? 0, ...(t.rank ? { rank: t.rank } : {}) } : null,
  );
  for (const p of pending) {
    const a = p.action;
    if (a.kind === 'research') {
      if (a.pick.track === 'economy') treasury += 1;
      research = { ...research, current: a.pick.id, progressBp: 0 };
    }
    else if (a.kind === 'mount') mountsOwned += 1;
    else if (a.kind === 'power') pendingSlots.add(a.slot ?? 'home');
    else if (a.kind === 'stance') {
      stance = a.stance;
      if (a.holdP !== undefined) holdP = a.holdP * MILLI;
    } else if (a.kind === 'flag') holdP = a.holdP * MILLI;
    else if (a.kind === 'build') turrets[a.mount] = { card: a.card, ageIndex: book.turrets[a.card]?.ageIndex ?? 0 };
    else if (a.kind === 'modernise') {
      // The path carries over a Modernise (queue item 12 prototype).
      const r = turrets[a.mount]?.rank;
      turrets[a.mount] = { card: a.card, ageIndex: book.turrets[a.card]?.ageIndex ?? 0, ...(r ? { rank: r } : {}) };
    } else if (a.kind === 'turretRank') {
      const x = turrets[a.mount];
      if (x) turrets[a.mount] = { ...x, rank: a.rank };
    }
  }
  while (turrets.length < book.econ.mountCount) turrets.push(null);

  const mine: SeenUnit[] = [];
  const foes: SeenUnit[] = [];
  let myArmy = 0;
  let foeArmy = 0;
  let myFront: number | null = null;
  let foeFront: number | null = null;
  let legendaryInField = false;
  const myForts: SeenFort[] = [];
  const foeForts: SeenFort[] = [];
  for (const u of obs.units) {
    if (u.hp <= 0) continue;
    // A16.14.7: forts are listed apart from units, so they are never army, fronts or power targets.
    if (u.fort) {
      (u.side === obs.side ? myForts : foeForts).push(seenFort(book, u, u.fort));
      continue;
    }
    const s = seen(book, u);
    if (u.side === obs.side) {
      mine.push(s);
      myArmy += s.value;
      if (!u.air && (myFront === null || u.p > myFront)) myFront = u.p;
      if (s.def?.legendary) legendaryInField = true;
    } else {
      foes.push(s);
      foeArmy += s.value;
      if (!u.air && (foeFront === null || u.p < foeFront)) foeFront = u.p;
    }
  }
  let popCommitted = me.pop;
  for (const c of queue) {
    const d = book.units[c];
    popCommitted += d?.pop ?? 0;
    if (d?.legendary) legendaryInField = true;
  }

  const tray: TraySlot[] = [];
  me.tray.forEach((c, slot) => {
    const card = c ? book.units[c] : undefined;
    if (!card) return;
    // Levy (queue item 12 prototype): the bot plans with the price it pays; the same card object on live content.
    const cost = trainCostWith(book.content, me.research.owned, card.id, card.cost);
    tray.push({ slot, card: cost === card.cost ? card : { ...card, cost } });
  });
  const age = obs.ages?.[me.ageIndex] ?? book.ageOrder[me.ageIndex] ?? null;
  const ageIndex = age ? Math.max(0, book.ageOrder.indexOf(age)) : me.ageIndex;
  const ageUncertain = ledger.ageUncertain(now);
  // A2.9.2-A2.9.3: a slot can be cast when it is reloaded and its effective cost is affordable.
  const slotReady = (slot: PowerSlot): boolean => {
    const o = me.powers[slot];
    return o !== null && o.ppm >= PPM && gold >= o.cost * MILLI && book.powers[o.card] !== undefined;
  };
  const blocked = pendingSlots.size > 0 || ageUncertain || me.powerLockoutUntil > now;
  const powerSlot: PowerSlot | null = blocked ? null : slotReady('home') ? 'home' : slotReady('field') ? 'field' : null;
  const powerSlots: PowerSlotView[] = [];
  if (!blocked) {
    for (const slot of ['home', 'field'] as const) {
      const o = me.powers[slot];
      const info = o ? book.powerInfo[o.card] : undefined;
      if (!o || !info) continue;
      // (the observed reload already has the slot's rate in it: Power Hour and research shorten it)
      const sinceCastMs = Math.trunc((o.ppm * o.reloadMs) / PPM);
      powerSlots.push({ slot, info, cost: o.cost * MILLI, ppm: o.ppm, sinceCastMs, reloaded: o.ppm >= PPM, affordable: gold >= o.cost * MILLI });
    }
  }
  // The loadout multiplier (A2.9.6) from the levels of the bot's own trained units.
  let lvlSum = 0;
  let lvlN = 0;
  for (const u of mine) {
    if (u.summoned) continue;
    lvlSum += levelMultBp(book, u.level);
    lvlN += 1;
  }
  // Lead a troop (queue item 28): the led troop is never the front, as in the sim's `powerFront`.
  const ledId = obs.me.lead?.led?.id ?? 0;
  const own = obs.units
    .filter((u) => u.side === obs.side && u.hp > 0)
    .map((u) => ({ id: u.id, p: u.p, air: u.air, summoned: u.summoned, structure: u.fort !== undefined, ...(u.id === ledId ? { led: true } : {}) }));
  const myTraps: SeenTrap[] = [];
  const foeTraps: SeenTrap[] = [];
  for (const t of obs.traps ?? []) {
    const tr: SeenTrap = { id: t.id, card: t.card, value: book.forts[t.card]?.value ?? 0, p: t.p, armed: t.armed, charges: t.charges };
    (t.side === obs.side ? myTraps : foeTraps).push(tr);
  }
  const ring = obs.foe.fort;
  return {
    now,
    side: obs.side,
    phase: obs.phase,
    obs,
    gold,
    ageIndex,
    age,
    evolveReady: evolveVisible(obs) && ledger.evolve === null && !ledger.finalAge,
    queue,
    popCommitted,
    treasury,
    research,
    mountsOwned,
    turrets,
    turretsBuilt: turrets.filter((t) => t !== null).length,
    mountBusy: ledger.mountBusyUntil.map((t, m) => now < t || me.turrets[m]?.refitting === true),
    queueMax: queueMaxWith(book.content, book.econ.queueMax, me.research),
    powerReady: powerSlot !== null,
    powerSlot,
    power: powerSlot ? book.powers[me.powers[powerSlot]?.card ?? ''] : undefined,
    powerSlots,
    powerFront: frontP(own, book.econ.powerReach.frontRank),
    powerFront2: frontP(own, book.econ.powerReach.frontRank + 1),
    levelBp: lvlN > 0 ? Math.trunc(lvlSum / lvlN) : BP,
    stance,
    stanceReady: ledger.stanceEnabled && now >= ledger.stanceReadyTick,
    holdP,
    flagReady: ledger.stanceEnabled && now >= ledger.flagReadyTick,
    baseHpBp: me.baseHpBp,
    lastStandArmed: me.lastStand === 'armed' && ledger.lastStandManual && !ledger.has('lastStand'),
    tray,
    turretCards: [...me.turretCards],
    legendaryInField,
    ageUncertain,
    mine,
    foes,
    myArmy,
    foeArmy,
    myFront,
    foeFront,
    myForts,
    foeForts,
    myTraps,
    foeTraps,
    fort: fortSlot(obs, now, book, ledger, ageUncertain),
    foeFortRing: ring ? { card: ring.card, readyTicks: ring.readyTicks } : null,
  };
}

/** Summed enemy value within [lo, hi] (bot frame, milli-lu), optionally ground only. */
export function foeValueIn(v: View, lo: number, hi: number, groundOnly = false): number {
  let sum = 0;
  for (const u of v.foes) if (u.p >= lo && u.p <= hi && !(groundOnly && u.air)) sum += u.value;
  return sum;
}

/** Weight multipliers m = 0.5 + w / 100 in bp for every personality weight (A7.2). */
export type WeightsBp = Record<keyof BotProfile['weights'], number>;
