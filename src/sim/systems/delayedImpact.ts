/**
 * Signatures drop 3, SIM-A3 (DESIGN A18.17.18 "The shared delayed impact"): the machinery Fuse and Dive share.
 *
 * A record (`sig3aRules.ts`) is made by a landed Fuse swing (`fuse.ts`, step 13) or a dive's lock (`dive.ts`, step 7).
 * It arrives in B3 step 10 on its tick, among that tick's projectile arrivals by pid (tie-break 1): `projectiles.ts`
 * calls {@link stepDelayed} before each arrival with that shot's pid, and once more after the last. On arrival the
 * source is read once: a dead or stunned source, or one caught by an enemy power that can hit it (judged at the cast),
 * spoils it (a Fuse with `needsPlanter` fizzles as a `dud`; a dive is `spoiled`). Otherwise the arrival collects one impact,
 * resolved with every other impact in step 13 ({@link resolveDelayed}, called from `impacts.ts`).
 *
 * Inert by construction: with no Fuse attack and no dive in the content no record is ever made, every function here
 * returns at its first line, and the state and its hash are those of origin (`SimStateRt.delayed` stays absent).
 */
import type { Side } from '@/contracts';
import { isStunned, makeImpact } from '../damage';
import { emit } from '../events';
import { centreDist, pOf } from '../geometry';
import type { PowerRules, UnitRules } from '../rules';
import { isUnder } from '../sig2bRules';
import { blastAttack, type DelayedRt } from '../sig3aRules';
import type { CastRt, Ctx, Impact, UnitRt } from '../state';
import { alive, findUnit } from '../units';
import { stickFuse } from './fuse';
import { inCastArea } from './powers';

/** No pid is this large: the call after the last arrival of step 10 lets every due record arrive. */
const AFTER_ALL = 2147483647;

/**
 * B3 step 10: every pending record due this tick with a pid below `before` arrives, in pid order. The call with no
 * `before` (after the last projectile arrival) lets the rest arrive, then marks each record caught by a cast started
 * this tick (casts start in step 1, before anything moves) and moves each carried charge with its carrier (its x is the
 * carrier's x at the end of step 10; once the carrier is gone the charge keeps its last x).
 */
export function stepDelayed(ctx: Ctx, before: number = AFTER_ALL): void {
  const list = ctx.s.delayed;
  if (list === undefined || list.length === 0) return;
  let w = 0;
  for (let i = 0; i < list.length; i += 1) {
    const d = list[i] as DelayedRt;
    if (d.pid < before && d.tick <= ctx.tick) arrive(ctx, d);
    else list[w++] = d;
  }
  list.length = w;
  if (before !== AFTER_ALL) return;
  for (const d of list) {
    catchStarted(ctx, d);
    follow(ctx, d);
  }
}

/** A carried charge follows its carrier while it lives. */
function follow(ctx: Ctx, d: DelayedRt): void {
  if (!d.on) return;
  const c = findUnit(ctx, d.carrier);
  if (c !== undefined && alive(c)) d.x = c.x;
  else d.on = false;
}

function arrive(ctx: Ctx, d: DelayedRt): void {
  // A cast started on the arrival tick itself (step 1) counts too.
  catchStarted(ctx, d);
  if (d.kind === 'fuse') {
    follow(ctx, d);
    const dud = d.check && sourceBlocked(ctx, d);
    emit(ctx, { e: 'fuse', id: d.carrier, by: d.src, phase: dud ? 'dud' : 'blast', x: d.x, blastTick: d.tick });
    if (!dud) ctx.impacts.push(delayedImpact(ctx, d));
    return;
  }
  // A dive lands: the diver's locked point is spent whatever happens next.
  const u = findUnit(ctx, d.src);
  if (u !== undefined && u.diveAt !== undefined) u.diveAt = undefined;
  const spoiled = sourceBlocked(ctx, d);
  const r = ctx.rules.unitList[d.ri] as UnitRules;
  const halfLu = Math.trunc(d.radius / 1000);
  emit(ctx, { e: 'dive', id: d.src, phase: spoiled ? 'spoiled' : 'strike', shape: r.dive ? r.dive.shape : 'bomb', x: d.x, halfLu, impactTick: d.tick });
  if (!spoiled) ctx.impacts.push(delayedImpact(ctx, d));
}

/**
 * The source check on the arrival tick (A18.17.18): the planter or the diver is dead or stunned there (a stagger is not
 * a stun), or the record was caught by an enemy power (judged at the cast, the lead's ruling 14.1.1).
 */
function sourceBlocked(ctx: Ctx, d: DelayedRt): boolean {
  const u = findUnit(ctx, d.src);
  if (u === undefined || !alive(u) || isStunned(u)) return true;
  return d.caught;
}

/** Marks a pending record caught by a cast that started this tick with its living source in the zone. */
function catchStarted(ctx: Ctx, d: DelayedRt): void {
  if (d.caught || !d.check) return;
  const u = findUnit(ctx, d.src);
  if (u === undefined || !alive(u)) return;
  for (const c of ctx.s.casts) if (c.startTick === ctx.tick && castCatches(ctx, c, u)) d.caught = true;
}

/**
 * A new record (a stuck charge, a locked dive) is caught by a cast already running when it is made, if its source
 * stands in that cast's zone then (the record's first tick, the lead's ruling 14.1.1).
 */
export function catchOnMake(ctx: Ctx, d: DelayedRt): void {
  if (!d.check) return;
  const u = findUnit(ctx, d.src);
  if (u === undefined || !alive(u)) return;
  for (const c of ctx.s.casts) if (castCatches(ctx, c, u)) d.caught = true;
}

/** What a harmful power's effect can hit (as `powers.ts` screens its candidates). */
function powerHits(pr: PowerRules, u: UnitRt): boolean {
  const fx = pr.effect;
  switch (fx.kind) {
    case 'barrage':
      return u.air ? fx.hitsAir : fx.hitsGround;
    case 'sweep':
    case 'field':
    case 'strike':
      return u.air ? fx.hitsAir : true;
    case 'stampede':
      return !u.air;
    default:
      return true;
  }
}

/**
 * An enemy cast catches the unit now: its telegraph runs (cast this tick or earlier, not yet landed), its effect can
 * hit the unit (air for a diver), and the unit stands in its zone: a strike's locked unit; a stampede's run (the body
 * overlaps it); any other harmful power's reach area, within its zone unless it covers the whole lane. The same
 * telegraphs the observation shows (B6).
 */
export function castCatches(ctx: Ctx, c: CastRt, u: UnitRt): boolean {
  if (c.side === u.side || ctx.tick < c.startTick || ctx.tick >= c.telegraphEnd) return false;
  const pr = ctx.rules.powers[c.power];
  if (pr === undefined || !pr.harmful || !powerHits(pr, u)) return false;
  return inTelegraph(ctx, c, pr, u);
}

function inTelegraph(ctx: Ctx, c: CastRt, pr: PowerRules, u: UnitRt): boolean {
  const kind = pr.effect.kind;
  if (kind === 'strike') return c.targetId === u.id;
  if (!inCastArea(ctx, c, pr, u)) return false;
  if (kind === 'stampede' || pr.reach === 'lane' || c.zone <= 0) return true;
  return centreDist(c.x, u.x) <= Math.trunc(c.zone / 2);
}

/** The one impact an arrived record collects (resolved in step 13 by {@link resolveDelayed}). */
function delayedImpact(ctx: Ctx, d: DelayedRt): Impact {
  const r = ctx.rules.unitList[d.ri] as UnitRules;
  const imp = makeImpact(d.side, d.src, d.card);
  imp.delayed = d;
  imp.dmg = d.dmg;
  imp.dmgBuffBp = d.buff;
  imp.x = d.x;
  imp.radius = d.radius;
  imp.area = 'splash';
  imp.hitsGround = true;
  imp.forts = true;
  imp.vsTags = d.vsTags;
  imp.vsBp = d.vsBp;
  imp.srcCls = d.cls;
  if (d.kind === 'fuse') {
    const a = r.attacks[d.ai];
    if (a !== undefined) {
      imp.atk = blastAttack(a, ctx.econ);
      imp.dmgType = a.dmgType;
      imp.hitsAir = a.hitsAir;
      imp.hitsGround = a.hitsGround;
      imp.srcRange = a.range;
    }
    imp.srcX = d.x;
    return imp;
  }
  // A dive is a called strike from the sky (A16.14.2: it may touch forts): no attack, so no shield stops it.
  const dv = r.dive;
  imp.sourceKind = 'ability';
  imp.dmgType = dv ? dv.dmgType : 'blast';
  imp.srcRange = dv ? dv.search : 0;
  imp.srcX = d.x;
  return imp;
}

interface Cand {
  u: UnitRt;
  d: number;
}

function byDist(a: Cand, b: Cand): number {
  return a.d - b.d || a.u.id - b.u.id;
}

/**
 * B3 step 13, the hook in `resolveImpact` (after the base branch): a Fuse swing sticks its charge on its primary, and a
 * delayed impact resolves here. Returns true when the impact is done (a delayed impact), false to resolve it as usual.
 * `hittable` and `hit` are `impacts.ts`'s own (no on-hit statuses, drags or pulls: a blast and a dive are no swing).
 */
export function sig3aImpact(ctx: Ctx, imp: Impact, hittable: (e: UnitRt) => boolean, hit: (t: UnitRt, primary: boolean) => void): boolean {
  if (imp.delayed !== undefined) {
    resolveDelayed(ctx, imp, imp.delayed, hittable, hit);
    return true;
  }
  const a = imp.atk;
  if (a !== null && a.fuse !== null && imp.sourceKind === 'unit') {
    const t = findUnit(ctx, imp.targetId);
    const rec = t !== undefined && hittable(t) ? stickFuse(ctx, imp, a, a.fuse, t) : null;
    // A cast already running over the planter catches its charge (the lead's ruling 14.1.1).
    if (rec !== null) catchOnMake(ctx, rec);
  }
  return false;
}

function resolveDelayed(ctx: Ctx, imp: Impact, d: DelayedRt, hittable: (e: UnitRt) => boolean, hit: (t: UnitRt, primary: boolean) => void): void {
  if (d.kind === 'fuse') {
    // The carrier as it is now: alive and hittable, it is the primary at its own x; dead (earlier, or earlier in this
    // step 13) the charge blows at its last x and everything is secondary; underground, nothing reaches it and the
    // charge blows on the surface over it, all secondary.
    const c = d.on ? findUnit(ctx, d.carrier) : undefined;
    const x = c !== undefined ? c.x : d.x;
    imp.x = x;
    const primaryId = c !== undefined && alive(c) && hittable(c) ? c.id : 0;
    const cands: Cand[] = [];
    for (const e of ctx.s.units) {
      if (e.id === primaryId || !hittable(e)) continue;
      const dist = centreDist(x, e.x);
      if (dist <= d.radius) cands.push({ u: e, d: dist });
    }
    cands.sort(byDist);
    let n = 0;
    if (primaryId !== 0 && c !== undefined) {
      hit(c, true);
      n = 1;
    }
    for (let i = 0; i < cands.length && n < d.cap; i += 1, n += 1) hit((cands[i] as Cand).u, false);
    return;
  }
  // A dive: ground targets only (forts included), underground ones never; nearest the point first.
  const cands: Cand[] = [];
  for (const e of ctx.s.units) {
    if (e.air || isUnder(e) || !hittable(e)) continue;
    const dist = centreDist(d.x, e.x);
    if (dist <= d.radius) cands.push({ u: e, d: dist });
  }
  cands.sort(byDist);
  // A bomb is a splash on the point (its nearest the primary, the rest at the secondary share); a strafe hits every
  // target on its line in full.
  const strafe = d.shape === 'strafe';
  for (let i = 0; i < cands.length && i < d.cap; i += 1) hit((cands[i] as Cand).u, strafe || i === 0);
}

/**
 * The observation's drop-3 fields of one unit (B6), public like its HP: `fuse`, the earliest pending blast it carries
 * and its planter; `diving`, a diver's locked point in the observer's frame (mlu), its half width (lu) and its landing
 * tick. Empty for every unit outside a pending Fuse or dive, so older observations are unchanged.
 */
export function sig3aView(ctx: Ctx, u: UnitRt, side: Side): { fuse?: { tick: number; by: number }; diving?: { p: number; halfLu: number; impactTick: number } } {
  const out: { fuse?: { tick: number; by: number }; diving?: { p: number; halfLu: number; impactTick: number } } = {};
  const list = ctx.s.delayed;
  if (list !== undefined && list.length > 0) {
    let best: DelayedRt | undefined;
    for (const d of list) if (d.kind === 'fuse' && d.on && d.carrier === u.id && (best === undefined || d.tick < best.tick)) best = d;
    if (best !== undefined) out.fuse = { tick: best.tick, by: best.src };
  }
  const at = u.diveAt;
  if (at !== undefined) {
    const dv = (ctx.rules.unitList[u.ci] as UnitRules).dive;
    out.diving = { p: pOf(at.x, side), halfLu: dv ? Math.trunc(dv.half / 1000) : 0, impactTick: at.tick };
  }
  return out;
}
