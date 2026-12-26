/**
 * Fuse (signatures drop 3, DESIGN A18.17.18; SIM-A3): a landed swing deals its now share and sticks a charge to its
 * primary; the charge rides the carrier and blows `delayMs` later through the whole pipeline, or fizzles when its
 * planter is dead or stunned on the blast tick, or an enemy power caught it (judged at the cast:
 * `signatures3a.cast.test.ts`). On the Sticky Bomber's starting row (124 every
 * 2.0 s, ×3 against armored and mech; Fuse 2.0 s, 30% now, 70% blast, radius 40) typed into the fixture.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, SimEvent, UnitDef } from '@/contracts';
import { BP, PPM } from '@/core';
import { applyStatus, cancelWindups, makeImpact } from '../damage';
import { devPlaceFort, devMove, devSetGold, devSetPower, devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import { castPower } from '../systems/powers';
import { arena, ofKind, sideConfig, stun } from './helpers';
import { rt } from './sigHelpers';
import { castOnNextTick, sig3aFixture } from './signatures3aHelpers';

const c = sig3aFixture();
/** The swing (124 at level 1, centi) and its shares. */
const SWING = 12400;
const NOW = Math.trunc((SWING * 3000) / BP);
const BLAST = Math.trunc((SWING * 7000) / BP);

interface Duel {
  sim: Sim;
  bomber: number;
  carrier: number;
}

/** A Sticky Bomber next to an enemy (a Tankette unless named); side 1 holds a Hunter's Spear in its field slot. */
function duel(o: { content?: typeof c; target?: string; mirror?: boolean } = {}): Duel {
  const content = o.content ?? c;
  const sim = arena({ content, sides: [sideConfig(content, { plan: { warPath: 9 } }), sideConfig(content, { isBot: true, plan: { warPath: 9 } })] });
  const bs = o.mirror ? 1 : 0;
  const bomber = devSpawn(sim, bs, 'sticky_bomber', { p: 980 }).id;
  const carrier = devSpawn(sim, bs === 0 ? 1 : 0, o.target ?? 'tankette', { p: 1000 }).id;
  // The carrier stands still and strikes nothing back (a stunned carrier changes nothing for its charges).
  stun(sim, carrier, 5000);
  return { sim, bomber, carrier };
}

/** An enemy troop that stands still at `p` (stunned), near the carrier. */
function still(sim: Sim, side: 0 | 1, card: string, p: number): number {
  const id = devSpawn(sim, side, card, { p }).id;
  stun(sim, id, 5000);
  return id;
}

/** Steps until the first charge sticks; returns that event and every event so far. */
function untilStuck(sim: Sim, max = 200): { stuck: SimEvent & { e: 'fuse' }; ev: SimEvent[] } {
  const ev: SimEvent[] = [];
  for (let i = 0; i < max; i += 1) {
    const step = stepN(sim, 1);
    ev.push(...step);
    const s = ofKind(step, 'fuse').find((e) => e.phase === 'stuck');
    if (s) return { stuck: s, ev };
  }
  throw new Error('no charge stuck');
}

/** Steps to the blast tick of `stuck` (inclusive) and returns the events of those ticks. */
function toBlast(sim: Sim, stuck: { blastTick: number }): SimEvent[] {
  return stepN(sim, stuck.blastTick - sim.state.tick);
}

/** Takes the bomber out of reach so it swings no more (no stun, no death: the charge keeps its planter). */
function away(d: Duel): void {
  devMove(d.sim, d.bomber, 400);
}

const hitsOn = (ev: readonly SimEvent[], id: number, by: number): (SimEvent & { e: 'hit' })[] => ofKind(ev, 'hit').filter((h) => h.targetId === id && h.sourceId === by);

describe('Fuse: the charge sticks and blows', () => {
  it('deals 30% now, sticks a charge on its primary and blows 70% 2.0 s later through the pipeline', () => {
    const d = duel();
    const { stuck, ev } = untilStuck(d.sim);
    expect(stuck).toMatchObject({ id: d.carrier, by: d.bomber, x: rt(d.sim, d.carrier).x, blastTick: stuck.tick + 40 });
    // the now share, ×3 against armored
    expect(hitsOn(ev, d.carrier, d.bomber).map((h) => h.damage)).toEqual([NOW * 3]);
    const ctx = simCtx(d.sim);
    expect(ctx.s.delayed).toHaveLength(1);
    expect(ctx.s.delayed?.[0]).toMatchObject({ kind: 'fuse', carrier: d.carrier, src: d.bomber, dmg: BLAST, tick: stuck.blastTick });
    // the carrier shows it to both sides (public like HP)
    for (const side of [0, 1] as const) expect(d.sim.observe(side).units.find((u) => u.id === d.carrier)?.fuse).toEqual({ tick: stuck.blastTick, by: d.bomber });
    away(d);
    const blast = toBlast(d.sim, stuck);
    expect(ofKind(blast, 'fuse').map((e) => [e.phase, e.tick])).toEqual([['blast', stuck.blastTick]]);
    const hit = hitsOn(blast, d.carrier, d.bomber);
    expect(hit.map((h) => [h.damage, h.modBp, h.dmgType, h.tick])).toEqual([[BLAST * 3, 30000, 'blast', stuck.blastTick]]);
    expect(ctx.s.delayed).toHaveLength(0);
    expect(d.sim.observe(0).units.find((u) => u.id === d.carrier)?.fuse).toBeUndefined();
  });

  it('hashes the charge only while it is pending', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    const ctx = simCtx(d.sim);
    const pending = hashState(ctx.s);
    const saved = ctx.s.delayed;
    ctx.s.delayed = [];
    const none = hashState(ctx.s);
    delete ctx.s.delayed;
    expect(hashState(ctx.s)).toBe(none);
    expect(pending).not.toBe(none);
    ctx.s.delayed = saved;
    // every field of the record moves the hash
    const rec = saved?.[0];
    if (!rec) throw new Error('no record');
    rec.x += 1;
    expect(hashState(ctx.s)).not.toBe(pending);
    rec.x -= 1;
    expect(hashState(ctx.s)).toBe(pending);
    away(d);
    toBlast(d.sim, stuck);
    expect(ctx.s.delayed).toEqual([]);
  });

  it('rides its carrier and blows where the carrier is', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    devMove(d.sim, d.carrier, 1150);
    stepN(d.sim, 1);
    expect(rt(d.sim, d.carrier).x).toBe(2_000_000 - 1_150_000);
    const ctx = simCtx(d.sim);
    expect(ctx.s.delayed?.[0]?.x).toBe(rt(d.sim, d.carrier).x);
    const blast = toBlast(d.sim, stuck);
    const e = ofKind(blast, 'fuse').find((x) => x.phase === 'blast');
    expect(e?.x).toBe(rt(d.sim, d.carrier).x);
    expect(hitsOn(blast, d.carrier, d.bomber)).toHaveLength(1);
  });

  it('never merges charges: each swing sticks its own and each blows on its own tick', () => {
    const slow = sig3aFixture({ units: { sticky_bomber: (u: UnitDef) => ({ ...u, attacks: u.attacks.map((a) => ({ ...a, fuse: { ...a.fuse!, delayMs: 5000 } })) }) } });
    const d = duel({ content: slow });
    rt(d.sim, d.carrier).hp = 10_000_000;
    const ev = stepN(d.sim, 160);
    const stuck = ofKind(ev, 'fuse').filter((e) => e.phase === 'stuck');
    const blasts = ofKind(ev, 'fuse').filter((e) => e.phase === 'blast');
    expect(stuck.length).toBeGreaterThanOrEqual(3);
    expect(blasts.map((b) => b.tick)).toEqual(stuck.filter((s) => s.blastTick <= 160).map((s) => s.blastTick));
    expect(new Set(blasts.map((b) => b.tick)).size).toBe(blasts.length);
    for (const b of blasts) expect(hitsOn(ev, d.carrier, d.bomber).filter((h) => h.tick === b.tick && h.damage === BLAST * 3)).toHaveLength(1);
  });

  it('shows the earliest pending blast when a carrier holds several charges', () => {
    const slow = sig3aFixture({ units: { sticky_bomber: (u: UnitDef) => ({ ...u, attacks: u.attacks.map((a) => ({ ...a, fuse: { ...a.fuse!, delayMs: 5000 } })) }) } });
    const d = duel({ content: slow });
    rt(d.sim, d.carrier).hp = 10_000_000;
    stepN(d.sim, 100);
    const ctx = simCtx(d.sim);
    const mine = (ctx.s.delayed ?? []).filter((r) => r.carrier === d.carrier);
    expect(mine.length).toBeGreaterThanOrEqual(2);
    const first = Math.min(...mine.map((r) => r.tick));
    expect(d.sim.observe(1).units.find((u) => u.id === d.carrier)?.fuse).toEqual({ tick: first, by: d.bomber });
  });
});

describe('Fuse: the planter check (a dud)', () => {
  it('duds when the planter is dead on the blast tick', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    rt(d.sim, d.bomber).hp = 0;
    const blast = toBlast(d.sim, stuck);
    expect(ofKind(blast, 'fuse').map((e) => e.phase)).toEqual(['dud']);
    expect(ofKind(blast, 'fuse')[0]).toMatchObject({ id: d.carrier, by: d.bomber, blastTick: stuck.blastTick });
    expect(hitsOn(blast, d.carrier, d.bomber)).toHaveLength(0);
    expect(simCtx(d.sim).s.delayed).toEqual([]);
  });

  it('duds when the planter is stunned on the blast tick', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    stepN(d.sim, stuck.blastTick - d.sim.state.tick - 5);
    stun(d.sim, d.bomber, 20);
    const blast = toBlast(d.sim, stuck);
    expect(ofKind(blast, 'fuse').map((e) => e.phase)).toEqual(['dud']);
    expect(hitsOn(blast, d.carrier, d.bomber)).toHaveLength(0);
  });

  it('does not dud when the planter is only staggered, or the stun ended before the blast', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    stun(d.sim, d.bomber, 10);
    stepN(d.sim, 5);
    cancelWindups(rt(d.sim, d.bomber));
    const blast = toBlast(d.sim, stuck);
    expect(ofKind(blast, 'fuse').map((e) => e.phase)).toEqual(['blast']);
  });

  it('duds when an enemy power was started on the planter before the blast and lands after it', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    // the Hunter's Spear telegraphs 1.5 s (30 ticks): cast 10 ticks before the blast, it lands 20 ticks after
    stepN(d.sim, stuck.blastTick - d.sim.state.tick - 11);
    const ctx = simCtx(d.sim);
    castOnNextTick(d.sim, 1, 'field');
    const cast = ctx.s.casts[ctx.s.casts.length - 1];
    expect(cast?.targetId).toBe(d.bomber);
    expect(cast?.startTick).toBe(stuck.blastTick - 10);
    expect(cast && cast.telegraphEnd > stuck.blastTick).toBe(true);
    const blast = toBlast(d.sim, stuck);
    expect(ofKind(blast, 'fuse').map((e) => e.phase)).toEqual(['dud']);
  });

  it('blows when the enemy power is aimed at someone else, or landed before the blast tick', () => {
    const d = duel();
    const other = devSpawn(d.sim, 0, 'rifleman', { p: 600 }).id;
    const { stuck } = untilStuck(d.sim);
    away(d);
    devMove(d.sim, other, 990);
    stepN(d.sim, stuck.blastTick - d.sim.state.tick - 11);
    const ctx = simCtx(d.sim);
    devSetGold(d.sim, 1, 1000);
    devSetPower(d.sim, 1, PPM, 'field');
    // aimed at the rifleman (the strike picks the troop nearest the aim)
    expect(castPower(ctx, 1, 'field', 2000 - 990)).toBeNull();
    expect(ctx.s.casts[ctx.s.casts.length - 1]?.targetId).toBe(other);
    const blast = toBlast(d.sim, stuck);
    expect(ofKind(blast, 'fuse').map((e) => e.phase)).toEqual(['blast']);
  });

  it('a charge without needsPlanter blows whatever happens to its planter', () => {
    const free = sig3aFixture({ units: { sticky_bomber: (u: UnitDef) => ({ ...u, attacks: u.attacks.map((a) => ({ ...a, fuse: { ...a.fuse!, needsPlanter: false } })) }) } });
    const d = duel({ content: free });
    const { stuck } = untilStuck(d.sim);
    rt(d.sim, d.bomber).hp = 0;
    const blast = toBlast(d.sim, stuck);
    expect(ofKind(blast, 'fuse').map((e) => e.phase)).toEqual(['blast']);
    const hit = ofKind(blast, 'hit').filter((h) => h.targetId === d.carrier && h.sourceCard === 'sticky_bomber');
    expect(hit.map((h) => h.damage)).toEqual([BLAST * 3]);
  });
});

describe('Fuse: the blast', () => {
  it('is no swing: a carrier mid-leap still takes it', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    stepN(d.sim, stuck.blastTick - d.sim.state.tick - 1);
    const u = rt(d.sim, d.carrier);
    u.leapStart = d.sim.state.tick;
    u.leapEnd = d.sim.state.tick + 10;
    u.leapFrom = u.x;
    u.leapTo = u.x;
    const blast = stepN(d.sim, 1);
    expect(hitsOn(blast, d.carrier, d.bomber).map((h) => h.damage)).toEqual([BLAST * 3]);
  });

  it('splashes the carrier as primary and its neighbours at the secondary share, capped by the area rule', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    // five more armored troops within 40 lu of the carrier, one outside
    const near = [1005, 1010, 1020, 1030, 1035].map((p) => still(d.sim, 1, 'tankette', p));
    const far = still(d.sim, 1, 'tankette', 1045);
    const ctx = simCtx(d.sim);
    expect(near).toHaveLength(5);
    const blast = toBlast(d.sim, stuck);
    const hits = ofKind(blast, 'hit').filter((h) => h.sourceId === d.bomber && h.tick === stuck.blastTick);
    expect(hits[0]).toMatchObject({ targetId: d.carrier, damage: BLAST * 3 });
    expect(hits.length).toBe(ctx.econ.areaMaxTargets);
    const sec = Math.trunc((BLAST * 3 * ctx.econ.areaSecondaryBp) / BP);
    for (const h of hits.slice(1)) expect(h.damage).toBe(sec);
    expect(hits.some((h) => h.targetId === far)).toBe(false);
  });

  it('applies the mark and Hardened held at the blast tick, and the buff fixed at the swing', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    const ctx = simCtx(d.sim);
    applyStatus(ctx, rt(d.sim, d.carrier), { kind: 'mark', magnitudeBp: 2000, ticks: 200, amount: 0, frozen: false }, 0);
    rt(d.sim, d.carrier).mail = 1000;
    // a damage buff gained after the swing does not count
    applyStatus(ctx, rt(d.sim, d.bomber), { kind: 'damageBuff', magnitudeBp: 5000, ticks: 200, amount: 0, frozen: false }, 0);
    const blast = toBlast(d.sim, stuck);
    expect(hitsOn(blast, d.carrier, d.bomber).map((h) => h.damage)).toEqual([Math.trunc((BLAST * 3 * 12000) / BP) - 1000]);
  });

  it('blows at the last x when the carrier died first, every target at the secondary share', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    const n = still(d.sim, 1, 'tankette', 1020);
    const x = rt(d.sim, d.carrier).x;
    rt(d.sim, d.carrier).hp = 0;
    stepN(d.sim, 2);
    const blast = toBlast(d.sim, stuck);
    expect(ofKind(blast, 'fuse').find((e) => e.phase === 'blast')?.x).toBe(x);
    const ctx = simCtx(d.sim);
    expect(hitsOn(blast, n, d.bomber).map((h) => h.damage)).toEqual([Math.trunc((BLAST * 3 * ctx.econ.areaSecondaryBp) / BP)]);
  });

  it('treats a carrier killed earlier in the same step 13 like a dead one', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    const n = still(d.sim, 1, 'tankette', 1010);
    stepN(d.sim, stuck.blastTick - d.sim.state.tick - 1);
    // an impact collected before the blast (as a step-8 swing would be) kills the carrier in the blast's step 13
    const ctx = simCtx(d.sim);
    const kill = makeImpact(0, 0, 'rifleman');
    kill.targetId = d.carrier;
    kill.dmg = 10_000_000;
    kill.x = rt(d.sim, d.carrier).x;
    ctx.impacts.push(kill);
    const blast = stepN(d.sim, 1);
    expect(hitsOn(blast, d.carrier, d.bomber)).toHaveLength(0);
    expect(hitsOn(blast, n, d.bomber).map((h) => h.damage)).toEqual([Math.trunc((BLAST * 3 * ctx.econ.areaSecondaryBp) / BP)]);
  });

  it('blows on the surface above an underground carrier, which takes nothing', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    const n = still(d.sim, 1, 'tankette', 1010);
    stepN(d.sim, stuck.blastTick - d.sim.state.tick - 1);
    rt(d.sim, d.carrier).tunnel = { phase: 'under', untilTick: 0 };
    const blast = stepN(d.sim, 1);
    expect(hitsOn(blast, d.carrier, d.bomber)).toHaveLength(0);
    const ctx = simCtx(d.sim);
    expect(hitsOn(blast, n, d.bomber).map((h) => h.damage)).toEqual([Math.trunc((BLAST * 3 * ctx.econ.areaSecondaryBp) / BP)]);
  });

  it('sticks to a fort and blows on it', () => {
    const sim = arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });
    const bomber = devSpawn(sim, 0, 'sticky_bomber', { p: 980 }).id;
    const fort = devPlaceFort(sim, 1, 'palisade', { p: 1000, done: true });
    const { stuck, ev } = untilStuck(sim);
    expect(stuck.id).toBe(fort);
    expect(hitsOn(ev, fort, bomber)).toHaveLength(1);
    devMove(sim, bomber, 400);
    const blast = toBlast(sim, stuck);
    expect(ofKind(blast, 'fuse').map((e) => e.phase)).toEqual(['blast']);
    expect(hitsOn(blast, fort, bomber)).toHaveLength(1);
  });

  it('lands the whole hit on the base and sticks nothing there', () => {
    const sim = arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });
    devSpawn(sim, 0, 'sticky_bomber', { p: 1985 });
    const ev = stepN(sim, 80);
    const base = ofKind(ev, 'baseDamaged').filter((e) => e.side === 1);
    expect(base.length).toBeGreaterThan(0);
    expect(base[0]?.damage).toBe(SWING);
    expect(ofKind(ev, 'fuse')).toHaveLength(0);
    expect(simCtx(sim).s.delayed).toBeUndefined();
  });

  it('credits the kill and the bounty to the planter', () => {
    const d = duel();
    const { stuck } = untilStuck(d.sim);
    away(d);
    rt(d.sim, d.carrier).hp = 5000;
    const blast = toBlast(d.sim, stuck);
    const died = ofKind(blast, 'died').find((e) => e.id === d.carrier);
    expect(died).toMatchObject({ killerId: d.bomber, killerCard: 'sticky_bomber', killerKind: 'unit', killerSide: 0 });
    expect(died?.bountyGold).toBeGreaterThan(0);
  });
});

describe('Fuse: both sides alike', () => {
  it('plays the same from either side (mirrored x, same ticks and damage)', () => {
    const run = (mirror: boolean): string[] => {
      const d = duel({ mirror });
      const ev = stepN(d.sim, 300);
      return ev
        .filter((e) => e.e === 'fuse' || (e.e === 'hit' && e.sourceCard === 'sticky_bomber'))
        .map((e) => (e.e === 'fuse' ? `${e.tick} fuse ${e.phase} ${mirror ? 2_000_000 - e.x : e.x} ${e.blastTick}` : e.e === 'hit' ? `${e.tick} hit ${e.damage}` : ''));
    };
    const a = run(false);
    expect(a.filter((s) => s.includes('blast')).length).toBeGreaterThan(0);
    expect(run(true)).toEqual(a);
  });

  it('plays the same whatever order the planter and the carrier were made in', () => {
    // The A9a de-phase (a fresh first swing waits 0 or 3 ticks by a hash of the unit's id) parts the two orders on
    // purpose, so it is off here, as in `signatures.mirror.test.ts`.
    const battle = (c as { battle?: object }).battle ?? {};
    const untied = Object.freeze({ ...c, battle: { ...battle, dephaseTicks: 0 } }) as typeof c;
    const run = (flip: boolean): string[] => {
      const sim = arena({ content: untied, sides: [sideConfig(untied), sideConfig(untied, { isBot: true })] });
      let bomber = 0;
      let carrier = 0;
      if (flip) {
        carrier = devSpawn(sim, 1, 'tankette', { p: 1000 }).id;
        bomber = devSpawn(sim, 0, 'sticky_bomber', { p: 980 }).id;
      } else {
        bomber = devSpawn(sim, 0, 'sticky_bomber', { p: 980 }).id;
        carrier = devSpawn(sim, 1, 'tankette', { p: 1000 }).id;
      }
      stun(sim, carrier, 5000);
      const ev = stepN(sim, 200);
      return ev
        .filter((e) => e.e === 'fuse' || (e.e === 'hit' && e.sourceId === bomber))
        .map((e) => (e.e === 'fuse' ? `${e.tick} ${e.phase} ${e.x} ${e.id === carrier} ${e.by === bomber}` : e.e === 'hit' ? `${e.tick} hit ${e.damage}` : ''));
    };
    const a = run(false);
    expect(a.filter((x) => x.includes('blast')).length).toBeGreaterThan(1);
    expect(run(true)).toEqual(a);
  });

  it('keeps twin duels on both sides a mirror image tick for tick', () => {
    const sim = arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });
    const ids: number[][] = [[], []];
    for (const s of [0, 1] as const) {
      ids[s]?.push(devSpawn(sim, s, 'sticky_bomber', { p: 700 }).id);
      ids[s]?.push(devSpawn(sim, s, 'tankette', { p: 1300 }).id);
    }
    const ctx = simCtx(sim);
    for (let t = 0; t < 400; t += 1) {
      stepN(sim, 1);
      const pend = ctx.s.delayed ?? [];
      const bySide = [0, 1].map((s) => pend.filter((r) => r.side === s).map((r) => `${r.tick} ${r.dmg} ${s === 0 ? r.x : 2_000_000 - r.x}`));
      expect(bySide[1]).toEqual(bySide[0]);
      const hp = [0, 1].map((s) => ctx.s.units.filter((u) => u.side === s).map((u) => `${u.card} ${u.hp}`));
      expect(hp[1]).toEqual(hp[0]);
    }
  });
});
