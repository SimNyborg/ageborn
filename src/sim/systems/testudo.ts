/**
 * The Legion's testudo (DESIGN A18.17.6, queue item 45 Option A): the shell's phases, B3 step 15, before movement.
 *
 * Each legionary (a unit whose card has the `testudo` ability) carries its own phase (`UnitState.testudo`):
 *
 * | Phase | Enters when | Does |
 * |---|---|---|
 * | open | the start; after opening | plain infantry |
 * | closing | a shot its shields stop is aimed at it or at a linked legionary; no enemy ground troop within `openLu`; nothing in reach; not falling back, stunned or alone; past the relock wait | half pace, not yet covered |
 * | closed | closing completes (`closeMs`) | covered shots ×(1 − `bp`); half pace; starts no attack |
 * | opening | an enemy ground troop within `openLu` (edge); something in reach (a unit, a fort, the base); no covered shot aimed at its group for `quietMs`; alone; Fall back | stands; not covered; no attack yet |
 * | (dropped) | a stun, knockback, drag or pull on it | open at once ({@link dropShell}); the relock wait starts when the stun ends |
 *
 * - **Linked:** another legionary of the same card and side whose centre is within `linkLu`, both alive and not
 *   stunned. Links chain along the file into a group; one alone cannot close and opens.
 * - **Aimed at:** an enemy attack whose target is the legionary, as a started windup of a unit or a projectile in
 *   flight of a unit, turret or field tower, whose shot its shields would stop: the coverage rule (A18.17.4) with the
 *   roof (arcs, and splash up to `maxSplashLu`), a damage type in `stops`, from ahead of it or level. A group aimed at
 *   marks every member's `aimedTick` (the quiet timer is the group's).
 * - The rules move a shell on only once it has held its phase for {@link SHELL_DWELL_TICKS} (item 45 5.6's static
 *   check: a unit changes phase at most once per 6 ticks); a drop is at once, and its relock wait follows it.
 * - `formed` / `unformed { kind: 'testudo' }` name each shell: a run of linked legionaries closing or closed, front
 *   first. The observation shows the phase (`testudo`) and the formation while closing or closed.
 *
 * The damage side: a closed legionary takes ×(1 − `bp`) from a shot its shields stop in place of all of pipeline step 4
 * and of Mail (the one exception to the −35% floor: nothing else stacks on it; mark and phase mods still apply, every
 * hit deals at least 1 HP), see {@link shellBp}. Its pace and its attacks: {@link shellPace}, {@link shellShut}.
 * Every rule here acts only on units whose card carries the ability (A18.17.13); other content never creates the state.
 */
import type { Side, TestudoPhase, TestudoState } from '@/contracts';
import { BP } from '@/core';
import { emit } from '../events';
import { centreDist, edgeDist, isAheadOrLevel, pOf } from '../geometry';
import type { AttackRules, UnitRules } from '../rules';
import { isUnder } from '../sig2bRules';
import { COVER_MIN_RANGE, coverable } from '../signatures';
import { DMG_BIT, type TestudoRules } from '../sigRules';
import type { Ctx, Impact, UnitRt } from '../state';
import { isLed } from '../leadRules';
import { alive, unitRules } from '../units';
import { targetInRange } from './targeting';

/** The least time a shell holds a phase before its rules move it on (item 45 5.6: one change per 6 ticks at most). */
export const SHELL_DWELL_TICKS = 6;

/** A legionary this tick. */
interface Leg {
  u: UnitRt;
  r: UnitRules;
  t: TestudoRules;
  ts: TestudoState;
  p: number;
  stunned: boolean;
  /** A shot its shields stop is aimed at it now. */
  aimed: boolean;
}

/** An enemy ground troop's body (the open distance is an edge distance). */
interface Body {
  x: number;
  half: number;
}

/** One shell for `formed` / `unformed`: its side and ids, front first. */
interface Shell {
  side: Side;
  ids: number[];
}

/** The last pass's shell of a legionary (`Ctx.shells`): its side and the shell's ids as a key. Never hashed. */
interface ShellMark {
  side: Side;
  key: string;
}

// ---------------------------------------------------------------------------------------------
// The hooks the shared systems call (damage, stuns, displacement, pace, attacks, observation).

/**
 * The share a closed shell takes off this hit (bp, A18.17.6), or 0: only a closed legionary, and only a shot its
 * shields stop by the coverage rule with the roof (A18.17.4: a ranged unit, turret or field tower shot, not `coverPass`
 * and not Shatter, never a power, Last Stand, death blast or called strike; single, pierce, chain, an arc, or splash up
 * to `maxSplashLu`), of a damage type in `stops`, from ahead of it or level.
 */
export function shellBp(ctx: Ctx, imp: Impact, t: UnitRt): number {
  const ts = t.testudo;
  if (ts === undefined || ts.phase !== 'closed') return 0;
  const tr = unitRules(ctx, t).sig?.testudo;
  if (!tr || (tr.stops & DMG_BIT[imp.dmgType]) === 0 || !coverable(imp, true, tr.maxSplash)) return 0;
  return isAheadOrLevel(t.side, t.x, imp.srcX) ? tr.bp : 0;
}

/**
 * A stun, knockback, drag or pull on a legionary (A18.17.6): its shell drops open at once, and it may not close again
 * until `relockMs` after the stun on it ends (after now for a displacement). Called by the stun and displacement code,
 * for units that carry the state only.
 */
export function dropShell(ctx: Ctx, u: UnitRt): void {
  const ts = u.testudo;
  const tr = ts ? unitRules(ctx, u).sig?.testudo : null;
  if (!ts || !tr) return;
  let from = ctx.tick;
  for (const st of u.statuses) if (st.kind === 'stun' && st.untilTick > from) from = st.untilTick;
  if (from + tr.relockTicks > ts.relockTick) ts.relockTick = from + tr.relockTicks;
  if (ts.phase !== 'open') setPhase(ctx, u, ts, 'open');
}

/** A legionary's pace (A18.17.6): ×`paceBp` while closing or closed, none while opening (it stands); after the slows. */
export function shellPace(u: UnitRt, r: UnitRules, v: number): number {
  const ph = u.testudo?.phase;
  if (ph === undefined || ph === 'open') return v;
  if (ph === 'opening') return 0;
  const tr = r.sig?.testudo;
  return tr ? Math.trunc((v * tr.paceBp) / BP) : v;
}

/** A legionary in its shell (closing, closed or opening) starts no attack (A18.17.6, B3 step 8). */
export function shellShut(u: UnitRt): boolean {
  return u.testudo !== undefined && u.testudo.phase !== 'open';
}

/** The shell as the observation shows it (A18.17.6): the phase while not open, and the formation while it closes or stands closed. */
export function shellView(u: UnitRt): { testudo?: Exclude<TestudoPhase, 'open'>; formation?: 'testudo' } {
  const ph = u.testudo?.phase;
  if (ph === undefined || ph === 'open') return {};
  return ph === 'opening' ? { testudo: ph } : { testudo: ph, formation: 'testudo' };
}

// ---------------------------------------------------------------------------------------------
// B3 step 15: the phases.

export function testudoSystem(ctx: Ctx): void {
  if (!ctx.rules.sigActive) return;
  const legs: Leg[] = [];
  for (const u of ctx.s.units) {
    const ts = u.testudo;
    // Lead a troop (queue item 28): a led legionary stays open (its shell dropped when the lead began) and links nobody.
    if (ts === undefined || !alive(u) || isLed(ctx, u)) continue;
    const r = unitRules(ctx, u);
    const t = r.sig?.testudo;
    if (t) legs.push({ u, r, t, ts, p: pOf(u.x, u.side), stunned: isStunnedNow(u), aimed: false });
  }
  // No legionary, and no shell left from the last pass (most ticks of most matches): nothing to step, no event.
  if (legs.length === 0 && (ctx.shells === undefined || ctx.shells.size === 0)) return;
  if (legs.length > 0) markAimed(ctx, legs);
  const groups = linkGroups(legs);
  const tick = ctx.tick;
  for (const g of groups) {
    if (!g.some((m) => m.aimed)) continue;
    for (const m of g) m.ts.aimedTick = tick;
  }
  let foes: [Body[], Body[]] | null = null;
  const bodies = (): [Body[], Body[]] => (foes ??= groundBodies(ctx));
  for (const g of groups) {
    const alone = g.length < 2;
    for (const m of g) stepShell(ctx, m, alone, bodies);
  }
  shellEvents(ctx, shellsOf(groups));
}

/** Any stun on it now (the statuses of this tick; `damage.isStunned` without the import). */
function isStunnedNow(u: UnitRt): boolean {
  for (const st of u.statuses) if (st.kind === 'stun') return true;
  return false;
}

/**
 * Would a legionary's shields stop this attack's shot (the coverage rule with the roof, A18.17.4, on the attack: the
 * same test as {@link coverable} on its impact), of a damage type in `stops`?
 */
export function roofStops(a: AttackRules, t: TestudoRules): boolean {
  if (a.coverPass || a.shatter || a.range < COVER_MIN_RANGE || (t.stops & DMG_BIT[a.dmgType]) === 0) return false;
  if (a.area === 'splash') return a.radius <= t.maxSplash;
  return a.area === 'single' || a.area === 'pierce' || a.area === 'chain';
}

/**
 * "Aimed at" (A18.17.6): the legionaries an enemy attack targets with a started windup (a unit's attack) or a
 * projectile in flight (a unit's, a turret's or a field tower's) whose shot their shields would stop, from ahead of
 * them or level. O(n · attacks + projectiles).
 */
function markAimed(ctx: Ctx, legs: readonly Leg[]): void {
  const byId = new Map<number, Leg>();
  for (const m of legs) byId.set(m.u.id, m);
  for (const e of ctx.s.units) {
    if (!alive(e)) continue;
    for (let i = 0; i < e.attacks.length; i += 1) {
      const st = e.attacks[i];
      if (!st || st.impactTick === 0 || st.targetId <= 0) continue;
      const m = byId.get(st.targetId);
      if (!m || m.aimed || m.u.side === e.side) continue;
      const a = unitRules(ctx, e).attacks[i];
      if (a && roofStops(a, m.t) && isAheadOrLevel(m.u.side, m.u.x, e.x)) m.aimed = true;
    }
  }
  for (const p of ctx.s.projectiles) {
    if (p.kind !== 'attack' || p.targetId <= 0) continue;
    const m = byId.get(p.targetId);
    if (!m || m.aimed || m.u.side === p.side) continue;
    const a = p.owner === 'turret' ? ctx.rules.turretList[p.ri]?.attack : ctx.rules.unitList[p.ri]?.attacks[p.attackIndex];
    if (a && roofStops(a, m.t) && isAheadOrLevel(m.u.side, m.u.x, p.fromX)) m.aimed = true;
  }
}

/**
 * The legionaries' files (by side and card, front first, then id) cut into groups of linked neighbours (centres
 * within `linkLu`, both not stunned). Sorts `legs` in place.
 */
function linkGroups(legs: Leg[]): Leg[][] {
  legs.sort((a, b) => a.u.side - b.u.side || a.u.ci - b.u.ci || b.p - a.p || a.u.id - b.u.id);
  const groups: Leg[][] = [];
  let cur: Leg[] = [];
  for (const m of legs) {
    const prev = cur[cur.length - 1];
    const linked =
      prev !== undefined && prev.u.side === m.u.side && prev.u.ci === m.u.ci && !prev.stunned && !m.stunned && centreDist(prev.u.x, m.u.x) <= m.t.link;
    if (!linked && cur.length > 0) {
      groups.push(cur);
      cur = [];
    }
    cur.push(m);
  }
  if (cur.length > 0) groups.push(cur);
  return groups;
}

/** Each side's alive enemy ground troops (forts are "something in reach" instead), by the side they fight: [foes of 0, foes of 1]. */
function groundBodies(ctx: Ctx): [Body[], Body[]] {
  const out: [Body[], Body[]] = [[], []];
  for (const e of ctx.s.units) {
    if (!alive(e) || e.air || e.fort || isUnder(e)) continue;
    out[e.side === 0 ? 1 : 0].push({ x: e.x, half: unitRules(ctx, e).half });
  }
  return out;
}

/** An enemy ground troop within the open distance (edge, A18.17.6). */
function foeNear(m: Leg, foes: readonly Body[]): boolean {
  for (const f of foes) if (edgeDist(m.u.x, m.r.half, f.x, f.half) <= m.t.open) return true;
  return false;
}

/** Something in reach: attack 0 has a target in range (a unit, a fort or the base) or a windup under way. */
function inReach(ctx: Ctx, m: Leg): boolean {
  const st = m.u.attacks[0];
  return st !== undefined && (st.impactTick !== 0 || targetInRange(ctx, m.u, m.r, 0));
}

/** Why a legionary may not close, or must open: an enemy near, something in reach, or its side falling back. */
function mustOpen(ctx: Ctx, m: Leg, bodies: () => [Body[], Body[]]): boolean {
  if (ctx.s.sides[m.u.side].stance === 'fallback') return true;
  return inReach(ctx, m) || foeNear(m, bodies()[m.u.side]);
}

/** One legionary's phase step (see the module table). A stunned one is open already ({@link dropShell}). */
function stepShell(ctx: Ctx, m: Leg, alone: boolean, bodies: () => [Body[], Body[]]): void {
  const { u, t, ts } = m;
  const tick = ctx.tick;
  if (m.stunned) return;
  const held = tick - ts.since;
  switch (ts.phase) {
    case 'open':
      if (ts.aimedTick === tick && !alone && tick >= ts.relockTick && !mustOpen(ctx, m, bodies)) setPhase(ctx, u, ts, 'closing');
      return;
    case 'closing':
    case 'closed':
      if (held >= SHELL_DWELL_TICKS && (alone || tick - ts.aimedTick >= t.quietTicks || mustOpen(ctx, m, bodies))) {
        setPhase(ctx, u, ts, 'opening');
        return;
      }
      if (ts.phase === 'closing' && held >= t.closeTicks) setPhase(ctx, u, ts, 'closed');
      return;
    case 'opening':
      if (held < t.openTicks) return;
      setPhase(ctx, u, ts, 'open');
      if (tick + t.relockTicks > ts.relockTick) ts.relockTick = tick + t.relockTicks;
      return;
  }
}

function setPhase(ctx: Ctx, u: UnitRt, ts: TestudoState, phase: TestudoPhase): void {
  ts.phase = phase;
  ts.since = ctx.tick;
  emit(ctx, { e: 'testudo', id: u.id, phase });
}

/** The shells after this pass: each run of linked legionaries closing or closed, front first. */
function shellsOf(groups: readonly Leg[][]): Shell[] {
  const out: Shell[] = [];
  for (const g of groups) {
    let run: number[] = [];
    for (const m of g) {
      if (m.ts.phase === 'closing' || m.ts.phase === 'closed') {
        run.push(m.u.id);
        continue;
      }
      if (run.length > 0) out.push({ side: m.u.side, ids: run });
      run = [];
    }
    const last = g[g.length - 1];
    if (run.length > 0 && last) out.push({ side: last.u.side, ids: run });
  }
  return out;
}

/**
 * `formed { kind: 'testudo' }` for each shell whose members changed since the last pass (all its ids, front first), then
 * `unformed` for the legionaries that left a shell (opened, dropped or died), by side, ids ascending. The last pass's
 * shells live in `ctx.shells` (derived, never hashed).
 */
function shellEvents(ctx: Ctx, shells: readonly Shell[]): void {
  const prev = ctx.shells;
  if (shells.length === 0 && (prev === undefined || prev.size === 0)) return;
  const now = new Map<number, ShellMark>();
  for (const s of shells) {
    const key = [...s.ids].sort((a, b) => a - b).join(',');
    let fresh = false;
    for (const id of s.ids) {
      now.set(id, { side: s.side, key });
      if (prev?.get(id)?.key !== key) fresh = true;
    }
    if (fresh) emit(ctx, { e: 'formed', side: s.side, kind: 'testudo', ids: s.ids });
  }
  if (prev !== undefined) {
    const left: [number[], number[]] = [[], []];
    for (const [id, mark] of prev) if (!now.has(id)) left[mark.side].push(id);
    for (const side of [0, 1] as const) {
      if (left[side].length > 0) emit(ctx, { e: 'unformed', side, kind: 'testudo', ids: left[side].sort((a, b) => a - b) });
    }
  }
  ctx.shells = now;
}
