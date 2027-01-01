/**
 * Unit creation and lookups shared by the systems (DESIGN B3 Entities: arrays with stable increasing
 * ids, iterated in id order).
 */
import type { CardId, Side, SimEvent } from '@/contracts';
import { BP, assert } from '@/core';
import { emit } from './events';
import { clampToLane } from './geometry';
import { countsKills } from './paths';
import { unitFxAtSpawn } from './research';
import { levelBp, scaleCenti, type UnitRules } from './rules';
import { initSig2b } from './sig2bRules';
import { NEVER, NO_TARGET, type AttackRt, type Ctx, type UnitRt } from './state';
import { initFocus } from './systems/focus';

export function unitRules(ctx: Ctx, u: UnitRt): UnitRules {
  return ctx.rules.unitList[u.ci] as UnitRules;
}

/**
 * Spawns a unit at world x. Summoned units (riders, Paratroopers, Vanguard, levies) use no pop and pay no
 * bounty. `o.lvlBp` overrides the level multiplier (a levy uses its camp's loadout multiplier, A16.14.3);
 * `o.from` is the camp that sent it (`unitSpawned.from`).
 */
export function spawnUnit(
  ctx: Ctx,
  side: Side,
  card: CardId,
  x: number,
  level: number,
  summoned: boolean,
  o: { lvlBp?: number; from?: number; summoner?: number } = {},
): UnitRt {
  const r = ctx.rules.units[card];
  assert(r !== undefined, `unknown unit card ${card}`);
  const lvl = o.lvlBp ?? levelBp(ctx.econ, level);
  // Research that completed before this spawn and the side's modifiers (A18.2 rule 2, A18.11).
  const at = unitFxAtSpawn(ctx, side, r);
  const fx = at.fx;
  const caps = ctx.econ.caps;
  let maxHp = Math.trunc((scaleCenti(r.hp, lvl) * ctx.mods.unitHpBp) / BP);
  if (fx && fx.hpBp !== 0) maxHp = Math.trunc((maxHp * (BP + Math.min(caps.hpBp, fx.hpBp))) / BP);
  const healBp = fx && fx.healBp !== 0 ? BP + fx.healBp : BP;
  const innateMax = r.innate ? scaleCenti(r.innate.amount, lvl) : 0;
  const momentum = r.sig?.momentum ?? null;
  const attacks: AttackRt[] = r.attacks.map((a, i) => {
    const st = attackRt();
    // Signatures (A18.17.3): the per-attack state is set only where a rule uses it (hashed only then).
    if (momentum && i === 0) st.chargeSwing = false;
    // The First Cut (item 15 4.2): attack 0 of Draw troops only.
    if (r.draw && i === 0) st.cutSwing = false;
    if (a.shove) {
      st.swings = 0;
      st.shoveSwing = false;
    }
    // Focus (A18.17.17): on focus attacks only.
    initFocus(st, a);
    return st;
  });
  const px = clampToLane(side, x, r.half);
  const u: UnitRt = {
    id: ctx.s.nextId,
    side,
    card,
    level: Math.max(1, Math.min(ctx.econ.maxLevel, Math.trunc(level))),
    x: px,
    prevX: px,
    hp: maxHp,
    maxHp,
    shield: 0,
    innateShield: innateMax,
    mode: 'walk',
    attacks,
    statuses: [],
    air: r.air,
    summoned,
    // Periodic abilities are ready at spawn; a summoner's first summon waits `firstTicks` (X0 M3).
    timers: r.def.abilities.map((_, i) => (r.summon && r.summon.slot === i ? ctx.tick + r.summon.firstTicks : 0)),
    lastDamageTick: NEVER,
    ci: r.idx,
    dmg: r.attacks.map((a) => scaleCenti(a.damage, lvl)),
    vsBase: r.attacks.map((a) => scaleCenti(a.vsBaseDamage, lvl)),
    innateMax,
    innateRegen: r.innate ? Math.trunc((r.innate.regenPerTick * lvl) / BP) : 0,
    healPool: r.heal ? Math.trunc((Math.trunc((r.heal.poolPerPulse * lvl) / BP) * healBp) / BP) : 0,
    lastHitId: NO_TARGET,
    lastHitCard: '',
    lastHitKind: null,
    lastHitSide: side,
    lastHitCast: null,
    auraAttackSpeedBp: 0,
    auraDamageBp: 0,
    auraSpeedBp: 0,
    auraSlowBp: 0,
    auraMarkBp: 0,
    leapFrom: 0,
    leapTo: 0,
    leapStart: 0,
    leapEnd: 0,
    moved: 0,
    cls: ctx.rules.research.classOfRole[r.def.role] ?? -1,
    picks: at.picks,
    fx,
    // Hardened (A18.17.3) shares Mail's flat cut: the larger of the two applies, never their sum.
    mail: hardenedCut(r, lvl, at.mail),
    lastEngagedTick: NEVER,
    auraGuardBp: 0,
    auraCoverBp: 0,
    decayed: false,
    summons: [],
    form: 0,
    formDamageBp: 0,
    formSpeedBp: 0,
    formAttackSpeedBp: 0,
    coverBehind: 0,
    coverBp: 0,
    coverStops: 0,
    // Set only on the units a rule is for (a fort, Momentum, the Square, the testudo), hashed only then.
    fort: undefined,
    runUp: undefined,
    stall: undefined,
    squareUntil: undefined,
    graceForm: undefined,
    graceUntil: undefined,
    testudo: undefined,
    // Signatures drop 3 (A18.17.18) and the First Cut: set below on their troops only, hashed only then.
    coverOffUntil: undefined,
    diveReadyTick: undefined,
    diveAt: undefined,
    draw: undefined,
  };
  if (momentum) {
    u.runUp = 0;
    u.stall = 0;
  }
  // The Legion's testudo (A18.17.6): open at spawn; the state is set (and hashed) on legionaries only.
  if (r.sig?.testudo) u.testudo = { phase: 'open', since: ctx.tick, aimedTick: NEVER, relockTick: 0 };
  // Rampage (A18.17.17): the kill count, on its troops only.
  if (r.rampage) u.kills = 0;
  // Veterans (queue item 12 prototype) shares the count, on its troops only.
  else if (countsKills(fx)) u.kills = 0;
  // Signatures drop 3 (A18.17.18, M0 slots): the EMP switch's end on hardlight Cover troops (only where some EMP
  // switches hardlight off; on from the start), a diver's cooldown (ready at spawn; `diveAt` waits for a lock), and the
  // Samurai's First Cut (ready at spawn, item15-samurai-age.md 4.2). K3b's switch reads the first (`systems/hardlight.ts`);
  // the others are inert until SIM-A3 and SIM-C3 read them.
  if (r.hardlight?.cover === true && ctx.rules.sig3.hardlightOff) u.coverOffUntil = 0;
  if (r.dive) u.diveReadyTick = ctx.tick;
  if (r.draw) u.draw = { phase: 'ready', tick: ctx.tick };
  ctx.s.nextId += 1;
  ctx.s.units.push(u);
  // A squad member uses its share of the card's pop (X0 M1: pop ÷ count).
  if (!summoned) ctx.s.sides[side].pop += Math.trunc(r.pop / r.squad);
  const ev: Omit<SimEvent & { e: 'unitSpawned' }, 'tick'> = { e: 'unitSpawned', id: u.id, side, card, x: u.x, summoned, level: u.level };
  if (o.from !== undefined) ev.from = o.from;
  if (o.summoner !== undefined) ev.summoner = o.summoner;
  emit(ctx, ev);
  // Signatures drop 2 (A18.17.17): Backstep, Overrun and Tunnel state, on their troops only.
  if (r.sig2b) initSig2b(ctx, u, r.sig2b);
  return u;
}

/**
 * Spawns a fort's twin (a wall, tower or camp, A16.14.2) as a scaffold at world x: max HP × the placing
 * loadout's multiplier (no card level, no unit or side modifier, no research), placed at
 * `scaffoldHpBp` of it; its pop is reserved now. `doneTick` is when the scaffold completes.
 */
export function spawnFort(ctx: Ctx, side: Side, card: CardId, pad: number, x: number, multBp: number, doneTick: number): UnitRt {
  const r = ctx.rules.units[card];
  const f = r?.fort;
  const fe = ctx.econ.fort;
  assert(r !== undefined && f !== null && f !== undefined && fe !== null, `not a fort twin: ${card}`);
  const maxHp = scaleCenti(r.hp, multBp);
  const hp = Math.max(1, Math.trunc((maxHp * fe.scaffoldHpBp) / BP));
  const kind = f.kind === 'trap' ? 'wall' : f.kind;
  const u: UnitRt = {
    id: ctx.s.nextId,
    side,
    card,
    level: 1,
    x,
    prevX: x,
    hp,
    maxHp,
    shield: 0,
    innateShield: 0,
    mode: 'hold',
    attacks: r.attacks.map(() => attackRt()),
    statuses: [],
    air: false,
    summoned: false,
    timers: [],
    lastDamageTick: NEVER,
    ci: r.idx,
    dmg: r.attacks.map((a) => scaleCenti(a.damage, multBp)),
    vsBase: r.attacks.map(() => 0),
    innateMax: 0,
    innateRegen: 0,
    healPool: 0,
    lastHitId: NO_TARGET,
    lastHitCard: '',
    lastHitKind: null,
    lastHitSide: side,
    lastHitCast: null,
    auraAttackSpeedBp: 0,
    auraDamageBp: 0,
    auraSpeedBp: 0,
    auraSlowBp: 0,
    auraMarkBp: 0,
    leapFrom: 0,
    leapTo: 0,
    leapStart: 0,
    leapEnd: 0,
    moved: 0,
    cls: -1,
    picks: [],
    fx: null,
    mail: 0,
    lastEngagedTick: NEVER,
    auraGuardBp: 0,
    auraCoverBp: 0,
    decayed: false,
    summons: [],
    form: 0,
    formDamageBp: 0,
    formSpeedBp: 0,
    formAttackSpeedBp: 0,
    coverBehind: 0,
    coverBp: 0,
    coverStops: 0,
    fort: {
      pad,
      kind,
      doneTick,
      done: false,
      decayFromTick: 0,
      campNextTick: 0,
      levyIds: [],
      multBp,
      silencedUntilTick: 0,
      lastEnemyHitTick: NEVER,
      lastEnemyHitBy: NO_TARGET,
      // A Mint (queue item 42): its purse; the payout clock starts at completion.
      ...(f.mint ? { mintNextTick: 0, mintLeft: f.mint.payouts } : {}),
    },
    runUp: undefined,
    stall: undefined,
    squareUntil: undefined,
    graceForm: undefined,
    graceUntil: undefined,
    testudo: undefined,
    coverOffUntil: undefined,
    diveReadyTick: undefined,
    diveAt: undefined,
    draw: undefined,
  };
  ctx.s.nextId += 1;
  ctx.s.units.push(u);
  ctx.s.sides[side].pop += r.pop;
  emit(ctx, { e: 'unitSpawned', id: u.id, side, card, x: u.x, summoned: false, level: u.level });
  return u;
}

/**
 * A fresh attack state. Every unit and fort carries every optional field of its state, left undefined until a rule
 * sets it (and hashed only then), so all units share one object shape and all attack states another: optional
 * fields added later would give the engine several shapes to check on every read of every system (gate G9).
 */
function attackRt(): AttackRt {
  return {
    targetId: NO_TARGET,
    impactTick: 0,
    nextAttackTick: 0,
    lastAttackTick: NEVER,
    retargetTick: 0,
    firstHit: false,
    bite: false,
    chargeSwing: undefined,
    wedgeSwing: undefined,
    swings: undefined,
    shoveSwing: undefined,
  };
}

/** The flat cut per hit taken, centi: the larger of the research Mail and the card's Hardened at its level (A18.17.3). */
function hardenedCut(r: UnitRules, lvlBp: number, mail: number): number {
  const h = r.sig && r.sig.hardened > 0 ? scaleCenti(r.sig.hardened, lvlBp) : 0;
  return h > mail ? h : mail;
}

/** A wall, tower or camp (a fort's twin, A16.14.8). */
export function isFort(u: UnitRt): boolean {
  return u.fort !== undefined;
}

/** A fort whose scaffold has completed: it blocks, fires and spawns (A16.14.2). */
export function fortDone(u: UnitRt): boolean {
  return u.fort !== undefined && u.fort.done;
}

/** Binary search by id (units are sorted by id). */
export function findUnit(ctx: Ctx, id: number): UnitRt | undefined {
  const a = ctx.s.units;
  let lo = 0;
  let hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const u = a[mid] as UnitRt;
    if (u.id === id) return u;
    if (u.id < id) lo = mid + 1;
    else hi = mid - 1;
  }
  return undefined;
}

/** Alive: HP above 0 and not yet removed. */
export function alive(u: UnitRt): boolean {
  return u.hp > 0 && u.mode !== 'dying';
}
