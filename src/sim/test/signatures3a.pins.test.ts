/**
 * Signatures drop 3, SIM-A3: pins for rules the review's mutations showed loose (REVIEW-D3S round 2). Each case fails
 * on the named one-line mutation: the pid order of arrivals (tie-break 1), a retreating wave, a ground-only power over
 * a diver, the dive's level and buff fixed at the lock, the flight rounding up, and the blast past a shield.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, SimEvent, UnitDef } from '@/contracts';
import { BP, PPM } from '@/core';
import { applyStatus, makeImpact } from '../damage';
import { devMove, devSetGold, devSetPower, devSpawn, simCtx, stepN } from '../debug';
import { levelBp } from '../rules';
import { blastAttack } from '../sig3aRules';
import { coverable } from '../signatures';
import { castCatches } from '../systems/delayedImpact';
import { fireProjectile } from '../systems/projectiles';
import { castPower } from '../systems/powers';
import { arena, ofKind, sideConfig, stun } from './helpers';
import { rt } from './sigHelpers';
import { sig3aFixture } from './signatures3aHelpers';

const c = sig3aFixture();
const free = sig3aFixture({ units: { dive_bomber: (u: UnitDef) => ({ ...u, abilities: u.abilities.map((a) => (a.kind === 'dive' ? { ...a, escortLu: undefined } : a)) }) } });
const pAt = (side: 0 | 1, x: number): number => (side === 0 ? x : 2000 - x);
const lane = (content = free): Sim => arena({ content, sides: [sideConfig(content), sideConfig(content, { isBot: true })] });

function standAt(sim: Sim, side: 0 | 1, card: string, x: number): number {
  const id = devSpawn(sim, side, card, { p: pAt(side, x) }).id;
  stun(sim, id, 5000);
  return id;
}

function toSearch(sim: Sim, diver: number, x: number): void {
  const t = sim.state.tick;
  stepN(sim, (Math.trunc(t / 5) + 1) * 5 - t - 1);
  devMove(sim, diver, x);
}

const dives = (ev: readonly SimEvent[]): (SimEvent & { e: 'dive' })[] => ofKind(ev, 'dive');

describe('tie-break 1: a delayed impact arrives among the shots by pid', () => {
  /** A Sticky Bomber's charge and a called strike (fired before or after the swing) landing on the same tick. */
  const run = (shotFirst: boolean): string[] => {
    const sim = lane(c);
    const ctx = simCtx(sim);
    const bomber = devSpawn(sim, 0, 'sticky_bomber', { p: 980 }).id;
    const radio = devSpawn(sim, 0, 'radio_operator', { p: 400 }).id;
    const carrier = standAt(sim, 1, 'tankette', 1000);
    // the first swing lands on tick 17 and its charge blows on tick 57 (measured; asserted below)
    const fire = (): void => {
      fireProjectile(ctx, {
        side: 0, sourceId: radio, sourceCard: 'radio_operator', sourceKind: 'ability', owner: 'unit', ri: ctx.rules.units.radio_operator!.idx,
        a: null, attackIndex: 0, targetId: 0, fromX: rt(sim, carrier).x, toX: rt(sim, carrier).x, dmg: 1000, vsBase: 0, dmgBuffBp: 0, mount: -1,
        kind: 'strike', travelTicks: 57 - sim.state.tick, visualId: 'proj.shell',
      });
    };
    if (shotFirst) fire();
    let stuck = 0;
    while (stuck === 0) {
      const ev = stepN(sim, 1);
      stuck = ofKind(ev, 'fuse').find((e) => e.phase === 'stuck')?.blastTick ?? 0;
    }
    expect(stuck).toBe(57);
    if (!shotFirst) fire();
    devMove(sim, bomber, 400);
    stepN(sim, 56 - sim.state.tick);
    const blast = stepN(sim, 1);
    return ofKind(blast, 'hit').filter((h) => h.targetId === carrier).map((h) => h.sourceCard);
  };

  it('resolves the lower pid first: a shot fired before the swing lands before the blast, one fired after lands after it', () => {
    expect(run(true)).toEqual(['radio_operator', 'sticky_bomber']);
    expect(run(false)).toEqual(['sticky_bomber', 'radio_operator']);
  });

  it('a blast that kills its carrier leaves nothing for a later shot', () => {
    const sim = lane(c);
    const ctx = simCtx(sim);
    const bomber = devSpawn(sim, 0, 'sticky_bomber', { p: 980 }).id;
    const radio = devSpawn(sim, 0, 'radio_operator', { p: 400 }).id;
    const carrier = standAt(sim, 1, 'tankette', 1000);
    let stuck = 0;
    while (stuck === 0) stuck = ofKind(stepN(sim, 1), 'fuse').find((e) => e.phase === 'stuck')?.blastTick ?? 0;
    devMove(sim, bomber, 400);
    fireProjectile(ctx, {
      side: 0, sourceId: radio, sourceCard: 'radio_operator', sourceKind: 'ability', owner: 'unit', ri: ctx.rules.units.radio_operator!.idx,
      a: null, attackIndex: 0, targetId: 0, fromX: rt(sim, carrier).x, toX: rt(sim, carrier).x, dmg: 1000, vsBase: 0, dmgBuffBp: 0, mount: -1,
      kind: 'strike', travelTicks: stuck - sim.state.tick, visualId: 'proj.shell',
    });
    stepN(sim, stuck - sim.state.tick - 1);
    rt(sim, carrier).hp = 100;
    const blast = stepN(sim, 1);
    expect(ofKind(blast, 'hit').filter((h) => h.targetId === carrier).map((h) => h.sourceCard)).toEqual(['sticky_bomber']);
    expect(ofKind(blast, 'died').find((e) => e.id === carrier)?.killerCard).toBe('sticky_bomber');
  });
});

describe('Dive: pins', () => {
  it('never counts a wave that falls back', () => {
    const sim = lane();
    const d = devSpawn(sim, 0, 'dive_bomber', { p: 900 }).id;
    for (const x of [1050, 1060, 1070]) devSpawn(sim, 1, 'trench_raider', { p: pAt(1, x) });
    simCtx(sim).s.sides[1].stance = 'fallback';
    const ev = stepN(sim, 30);
    expect(simCtx(sim).s.units.filter((u) => u.side === 1).every((u) => u.mode === 'retreat')).toBe(true);
    expect(dives(ev)).toHaveLength(0);
    expect(rt(sim, d).diveReadyTick).toBe(0);
  });

  it('is spoiled by an air-hitting power only: a ground-only telegraph over the diver changes nothing', () => {
    // the fight near side 1's gate, inside its home band (the Rockslide sweeps ground only)
    const sim = arena({ content: free, sides: [sideConfig(free), sideConfig(free, { isBot: true })] });
    const ctx = simCtx(sim);
    const d = devSpawn(sim, 0, 'dive_bomber', { p: 1550 }).id;
    for (const x of [1700, 1710]) standAt(sim, 1, 'rifleman', x);
    toSearch(sim, d, 1550);
    const tele = dives(stepN(sim, 1))[0];
    if (!tele) throw new Error('no lock');
    stepN(sim, tele.impactTick - sim.state.tick - 10);
    const walker = standAt(sim, 0, 'rifleman', rt(sim, d).x / 1000);
    devSetGold(sim, 1, 1000);
    devSetPower(sim, 1, PPM, 'home');
    expect(castPower(ctx, 1, 'home', pAt(1, rt(sim, d).x / 1000))).toBeNull();
    const cast = ctx.s.casts[ctx.s.casts.length - 1];
    expect(cast?.power).toBe('rockslide');
    expect(cast && cast.telegraphEnd > tele.impactTick).toBe(true);
    // a ground troop under the diver is under the telegraph; the diver is not
    expect(ctx.s.casts.some((k) => castCatches(ctx, k, rt(sim, walker)))).toBe(true);
    expect(ctx.s.casts.some((k) => castCatches(ctx, k, rt(sim, d)))).toBe(false);
    const land = stepN(sim, tele.impactTick - sim.state.tick);
    expect(dives(land).map((e) => e.phase)).toEqual(['strike']);
  });

  it('hits for its level and keeps the damage buff it had at the lock', () => {
    const sim = lane();
    const ctx = simCtx(sim);
    const d = devSpawn(sim, 0, 'dive_bomber', { p: 900, level: 7 }).id;
    const t = standAt(sim, 1, 'rifleman', 1000);
    standAt(sim, 1, 'rifleman', 1010);
    toSearch(sim, d, 900);
    // a +30% buff that ends 10 ticks into the 40-tick telegraph
    applyStatus(ctx, rt(sim, d), { kind: 'damageBuff', magnitudeBp: 3000, ticks: 11, amount: 0, frozen: false }, 0);
    const tele = dives(stepN(sim, 1))[0];
    if (!tele) throw new Error('no lock');
    const land = stepN(sim, tele.impactTick - sim.state.tick);
    expect(rt(sim, d).statuses.some((s) => s.kind === 'damageBuff')).toBe(false);
    const base = Math.trunc((170 * 100 * levelBp(ctx.econ, 7)) / BP);
    expect(base).toBeGreaterThan(17000);
    const hit = ofKind(land, 'hit').find((h) => h.sourceId === d && h.targetId === t);
    expect(hit?.damage).toBe(Math.trunc((base * 13000) / BP));
  });

  it('covers the rest of the way over the ticks left, rounded up, each tick of the flight', () => {
    const sim = lane();
    const d = devSpawn(sim, 0, 'dive_bomber', { p: 800 }).id;
    for (const x of [1000, 1010]) standAt(sim, 1, 'rifleman', x);
    toSearch(sim, d, 800.5);
    const tele = dives(stepN(sim, 1))[0];
    if (!tele) throw new Error('no lock');
    // the lock tick's own movement step: 199,500 mlu over 40 ticks is 4,987.5, rounded up
    let x = rt(sim, d).x;
    expect(x).toBe(800_500 + 4988);
    for (let left = 39; left >= 1; left -= 1) {
      const gap = tele.x - x;
      stepN(sim, 1);
      const step = Math.trunc((gap + left - 1) / left);
      x += step;
      expect(rt(sim, d).x).toBe(x);
    }
    expect(x).toBe(tele.x);
  });
});

describe('Dive: standing after a knockback, a pull or a drag (the lead\'s ruling 14.1, REVIEW-D3S 2)', () => {
  /**
   * The ruling: a troop stands from the first search after a whole movement step in which it was not displaced. A
   * knockback, a pull and a drag land in step 13, before that tick's movement step (15), which `moved` measures; a
   * troop knocked in step 13 of the tick before a search that then stands through step 15 counts at the search. (The
   * Pounce leap and the Backstep hop, which Blink uses too, land inside step 15 and count only a step later: see the
   * Sabertooth case in `signatures3a.dive.test.ts`.)
   */
  const knocked = (k: { dp: number; drag: boolean }): { moved: number; phases: string[] } => {
    const sim = lane();
    const d = devSpawn(sim, 0, 'dive_bomber', { p: 900 }).id;
    standAt(sim, 1, 'rifleman', 1000);
    const t = standAt(sim, 1, 'rifleman', 1030);
    // two ticks before the search: the knock lands in step 13 of the next tick
    const at = sim.state.tick;
    stepN(sim, (Math.trunc(at / 5) + 1) * 5 - at - 2);
    devMove(sim, d, 900);
    const x0 = rt(sim, t).x;
    simCtx(sim).knocks.push({ id: t, dp: k.dp, drag: k.drag });
    const knock = stepN(sim, 1);
    expect(ofKind(knock, 'knockback').map((e) => e.id)).toEqual([t]);
    expect(rt(sim, t).moved).toBe(0);
    return { moved: rt(sim, t).x - x0, phases: dives(stepN(sim, 1)).map((e) => e.phase) };
  };

  it('counts a troop knocked back in step 13 of the tick before, which then stood through the movement step', () => {
    const r = knocked({ dp: -20_000, drag: false });
    expect(r.moved).toBe(20_000);
    expect(r.phases).toEqual(['telegraph']);
  });

  it('counts a troop pulled the same way', () => {
    const r = knocked({ dp: 15_000, drag: false });
    expect(r.moved).toBe(-15_000);
    expect(r.phases).toEqual(['telegraph']);
  });

  it('counts a troop dragged the same way', () => {
    const r = knocked({ dp: 10_000, drag: true });
    expect(r.moved).toBe(-10_000);
    expect(r.phases).toEqual(['telegraph']);
  });
});

describe('Fuse: the blast passes every shield', () => {
  it('is a shot no shield stops: its derived attack passes cover even under a roof', () => {
    const a = simCtx(lane(c)).rules.units.sticky_bomber!.attacks[0]!;
    const ctx = simCtx(lane(c));
    const b = blastAttack(a, ctx.econ);
    expect(b).toMatchObject({ melee: false, area: 'splash', coverPass: true, fuse: null, onHit: [] });
    expect(b.radius).toBe(40_000);
    // with a long range and a roof, only `coverPass` keeps it uncovered
    const imp = makeImpact(0, 1, 'sticky_bomber');
    imp.atk = b;
    imp.area = 'splash';
    imp.srcRange = 1_000_000;
    expect(coverable(imp, true, 1_000_000)).toBe(false);
    expect(coverable({ ...imp, atk: { ...b, coverPass: false } }, true, 1_000_000)).toBe(true);
  });
});
