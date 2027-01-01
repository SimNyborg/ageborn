/**
 * Overrun (signatures drop 2, DESIGN A18.17.17): enemies up to `maxSize` without Brace do not block the troop (beside
 * the Raider's exception); it keeps walking while it fights; each enemy it passes takes `trampleBp` of its attack
 * damage once per `everyMs` and loses its windup. Larger or braced enemies, forts and the base stop it. A trampled
 * list per troop, hashed only when present; event `trampled`. Inert on content without the field.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, UnitDef } from '@/contracts';
import { BP } from '@/core';
import { contentFor } from '@/content/drops';
import { withUpgradePaths } from '@/content/upgradePaths';
import { devGrantResearch, devPlaceFort, devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import { FORM_SQUARE } from '../sigRules';
import { pathBraced } from '../paths';
import { overrunPassable } from '../systems/overrun';
import { unitRules } from '../units';
import { arena, ofKind, pLu, stun } from './helpers';
import { rt, sigFixture } from './sigHelpers';

const OVERRUN = (maxSize: 'small' | 'medium' | 'large' = 'medium'): AbilityDef => ({ kind: 'overrun', maxSize, trampleBp: 5000, everyMs: 2000 });
/** A sturdy still foe that hits for 1 and pushes nobody (Brace stays). */
const post = (u: UnitDef): UnitDef => ({
  ...u,
  speed: 0,
  hp: 20000,
  attacks: u.attacks.map((a) => ({ ...a, damage: 1 })),
  abilities: u.abilities.filter((ab) => ab.kind !== 'firstHitBonus'),
});
/** The Mammoth Matriarch (huge melee, 55 splash) without her riders, at a brisk pace, with Overrun. */
const mammoth = (ab: AbilityDef[], speed = 100) => (u: UnitDef): UnitDef => ({ ...u, speed, hp: 20000, abilities: ab });
const FOES = { bonker: post, spear_hunter: post, tuskback: post, pikeman: post, training_dummy: post, pebbler: post };
const OVR = sigFixture({ units: { mammoth_matriarch: mammoth([OVERRUN()]), ...FOES } });
const STILL_OVR = sigFixture({ units: { mammoth_matriarch: mammoth([OVERRUN()], 0), ...FOES } });
const SMALL_ONLY = sigFixture({ units: { mammoth_matriarch: mammoth([OVERRUN('small')]), ...FOES } });
const PLAIN = sigFixture({ units: { mammoth_matriarch: mammoth([]), ...FOES } });

/** Own-side p of a side-1 troop whose world x is `x` lu. */
const at = (x: number): number => 2000 - x;

describe('Overrun: who stops it (A18.17.17)', () => {
  it('walks through small and medium foes, trampling each, and stops at a large one', () => {
    const sim = arena({ content: OVR });
    const m = devSpawn(sim, 0, 'mammoth_matriarch', { p: 400 }).id;
    const bonk = devSpawn(sim, 1, 'bonker', { p: at(600) }).id;
    const spear = devSpawn(sim, 1, 'spear_hunter', { p: at(800) }).id;
    const tusk = devSpawn(sim, 1, 'tuskback', { p: at(1100) }).id;
    const ev = stepN(sim, 400);
    const by = ofKind(ev, 'trampled').filter((t) => t.by === m);
    expect(new Set(by.map((t) => t.id))).toEqual(new Set([bonk, spear]));
    expect(rt(sim, m).x).toBeGreaterThan(rt(sim, spear).x);
    // the Tuskback (large) stops it, edge to edge
    const mr = unitRules(simCtx(sim), rt(sim, m));
    const tr = unitRules(simCtx(sim), rt(sim, tusk));
    expect(rt(sim, tusk).x - rt(sim, m).x).toBe(mr.half + tr.half);
  });

  it('keeps walking while it fights the foes it walks through', () => {
    const sim = arena({ content: OVR });
    const m = devSpawn(sim, 0, 'mammoth_matriarch', { p: 400 }).id;
    const bonk = devSpawn(sim, 1, 'bonker', { p: at(520) }).id;
    const ev: ReturnType<typeof stepN> = [];
    let lastP = pLu(sim, m);
    for (let t = 0; t < 60; t += 1) {
      const step = stepN(sim, 1);
      ev.push(...step);
      // engaged (its target in range) and still moving forward
      if (ofKind(step, 'attackStarted').some((a) => a.id === m)) {
        expect(pLu(sim, m)).toBeGreaterThan(lastP);
        expect(rt(sim, m).mode).toBe('attack');
      }
      lastP = pLu(sim, m);
    }
    const swings = ofKind(ev, 'attackStarted').filter((a) => a.id === m && a.targetId === bonk);
    expect(swings.length).toBeGreaterThan(0);
    // it moved on every tick of the fight
    expect(pLu(sim, m)).toBeGreaterThan(400 + 50);
  });

  it('a foe braced by Phalanx (item 12 upgrade paths) stops it like a Brace', () => {
    const sim = arena({ content: withUpgradePaths(OVR as Parameters<typeof withUpgradePaths>[0]) as typeof OVR });
    const m = devSpawn(sim, 0, 'mammoth_matriarch', { p: 400 }).id;
    const ctx = simCtx(sim);
    const mr = unitRules(ctx, rt(sim, m));
    const before = rt(sim, devSpawn(sim, 1, 'bonker', { p: 100 }).id);
    expect(overrunPassable(mr, before, unitRules(ctx, before))).toBe(true);
    devGrantResearch(sim, 1, 'troops.infantry.phalanx');
    const braced = rt(sim, devSpawn(sim, 1, 'bonker', { p: 120 }).id);
    expect(pathBraced(braced)).toBe(true);
    expect(overrunPassable(mr, braced, unitRules(ctx, braced))).toBe(false);
  });

  it('a braced foe (Brace, or a Square) stops it; so does a larger one with maxSize small', () => {
    const sim = arena({ content: OVR });
    const m = devSpawn(sim, 0, 'mammoth_matriarch', { p: 400 }).id;
    const pike = devSpawn(sim, 1, 'pikeman', { p: at(600) }).id;
    stepN(sim, 200);
    expect(rt(sim, m).x).toBeLessThan(rt(sim, pike).x);
    const ctx = simCtx(sim);
    const mr = unitRules(ctx, rt(sim, m));
    const bonk = rt(sim, devSpawn(sim, 1, 'bonker', { p: 100 }).id);
    expect(overrunPassable(mr, bonk, unitRules(ctx, bonk))).toBe(true);
    bonk.form = FORM_SQUARE;
    expect(overrunPassable(mr, bonk, unitRules(ctx, bonk))).toBe(false);
    const sim2 = arena({ content: SMALL_ONLY });
    const m2 = devSpawn(sim2, 0, 'mammoth_matriarch', { p: 400 }).id;
    const bonk2 = devSpawn(sim2, 1, 'bonker', { p: at(600) }).id;
    const spear2 = devSpawn(sim2, 1, 'spear_hunter', { p: at(800) }).id;
    stepN(sim2, 300);
    expect(rt(sim2, m2).x).toBeGreaterThan(rt(sim2, bonk2).x);
    expect(rt(sim2, m2).x).toBeLessThan(rt(sim2, spear2).x);
  });

  it('another Overrun troop stops it, whatever its size: two of a kind fight (drop 3, the Board Bandit)', () => {
    const rider = (u: UnitDef): UnitDef => ({ ...u, hp: 20000, abilities: [OVERRUN('small')] });
    const sim = arena({ content: sigFixture({ units: { bonker: rider } }) });
    const a = devSpawn(sim, 0, 'bonker', { p: 700 }).id;
    const b = devSpawn(sim, 1, 'bonker', { p: 700 }).id;
    const ev = stepN(sim, 400);
    expect(rt(sim, a).x).toBeLessThan(rt(sim, b).x);
    expect(ofKind(ev, 'trampled')).toEqual([]);
    expect(ofKind(ev, 'hit').length).toBeGreaterThan(0);
    const ctx = simCtx(sim);
    expect(overrunPassable(unitRules(ctx, rt(sim, a)), rt(sim, b), unitRules(ctx, rt(sim, b)))).toBe(false);
  });

  it('the overrunner rule moves nothing before drop 3: no earlier overrunner could pass another', () => {
    const rank = ['small', 'medium', 'large', 'huge'];
    for (const signatures of [0, 1, 2]) {
      const over = Object.values(contentFor({ signatures }).units).flatMap((u) => u.abilities.flatMap((a) => (a.kind === 'overrun' ? [{ u, max: a.maxSize }] : [])));
      for (const x of over) for (const y of over) expect(rank.indexOf(y.u.size), `${x.u.id} and ${y.u.id}`).toBeGreaterThan(rank.indexOf(x.max));
    }
  });

  it('a fort stops it, and the base', () => {
    const sim = arena({ content: OVR });
    const m = devSpawn(sim, 0, 'mammoth_matriarch', { p: 400 }).id;
    const wall = devPlaceFort(sim, 1, 'palisade', { p: at(700), done: true });
    stepN(sim, 200);
    expect(rt(sim, m).x).toBeLessThan(rt(sim, wall).x);
    const sim2 = arena({ content: OVR });
    const m2 = devSpawn(sim2, 0, 'mammoth_matriarch', { p: 1800 }).id;
    const ev = stepN(sim2, 200);
    const r = unitRules(simCtx(sim2), rt(sim2, m2));
    expect(rt(sim2, m2).x).toBe(2000000 - r.half);
    expect(ofKind(ev, 'baseDamaged').some((b) => b.sourceId === m2)).toBe(true);
  });

  it('without the field a small foe blocks it as before', () => {
    const sim = arena({ content: PLAIN });
    const m = devSpawn(sim, 0, 'mammoth_matriarch', { p: 400 }).id;
    const bonk = devSpawn(sim, 1, 'bonker', { p: at(600) }).id;
    const ev = stepN(sim, 200);
    expect(rt(sim, m).x).toBeLessThan(rt(sim, bonk).x);
    expect(ofKind(ev, 'trampled')).toHaveLength(0);
    expect(rt(sim, m).trampled).toBeUndefined();
  });
});

describe('Overrun: the trample (A18.17.17)', () => {
  it('half its attack damage, once per 2 s per foe it overlaps, credited to it', () => {
    const sim = arena({ content: STILL_OVR });
    const ctx = simCtx(sim);
    const m = devSpawn(sim, 0, 'mammoth_matriarch', { p: 1000 }).id;
    // a foe standing inside its body (a dummy that cannot reach its riders' range: they are gone)
    const d = devSpawn(sim, 1, 'training_dummy', { p: at(1005) }).id;
    const ev = stepN(sim, 125);
    const tr = ofKind(ev, 'trampled');
    expect(tr.map((t) => [t.id, t.by])).toEqual([
      [d, m],
      [d, m],
      [d, m],
      [d, m],
    ]);
    expect(tr.map((t) => t.tick)).toEqual([1, 41, 81, 121]);
    const want = Math.trunc(((rt(sim, m).dmg[0] ?? 0) * 5000) / BP);
    const hits = ofKind(ev, 'hit').filter((h) => h.targetId === d && h.sourceId === m && h.tick === 1);
    expect(hits.map((h) => h.damage)).toContain(want);
    // the list holds the foe and its next tick only while it waits
    expect(rt(sim, m).trampled).toEqual([d, 161]);
    expect(ctx.s.units.find((u) => u.id === m)?.trampled).toHaveLength(2);
  });

  it('the trampled foe loses its windup', () => {
    const sim = arena({ content: STILL_OVR });
    devSpawn(sim, 0, 'mammoth_matriarch', { p: 1000 });
    const d = rt(sim, devSpawn(sim, 1, 'training_dummy', { p: at(1005) }).id);
    const st = d.attacks[0] as { impactTick: number; targetId: number };
    st.impactTick = 5;
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'trampled')).toHaveLength(1);
    expect(st.impactTick).toBe(0);
  });

  it('only foes it can walk through, overlapping its body; a stunned Mammoth tramples nobody', () => {
    const sim = arena({ content: STILL_OVR });
    const m = devSpawn(sim, 0, 'mammoth_matriarch', { p: 1000 }).id;
    // a large foe overlapping it, a small one just outside its body
    devSpawn(sim, 1, 'tuskback', { p: at(1010) });
    const r = unitRules(simCtx(sim), rt(sim, m));
    devSpawn(sim, 1, 'training_dummy', { p: at(1000 - Math.ceil(r.half / 1000) - 12) });
    expect(ofKind(stepN(sim, 40), 'trampled')).toHaveLength(0);
    const sim2 = arena({ content: STILL_OVR });
    const m2 = devSpawn(sim2, 0, 'mammoth_matriarch', { p: 1000 }).id;
    stun(sim2, m2, 30);
    devSpawn(sim2, 1, 'training_dummy', { p: at(1005) });
    const ev = stepN(sim2, 31);
    expect(ofKind(ev, 'trampled').map((t) => t.tick)).toEqual([30]);
  });

  it('the trampled list is hashed on Overrun troops only', () => {
    const sim = arena({ content: OVR });
    const ctx = simCtx(sim);
    const m = rt(sim, devSpawn(sim, 0, 'mammoth_matriarch', { p: 400 }).id);
    const b = rt(sim, devSpawn(sim, 0, 'bonker', { p: 300 }).id);
    expect(m.trampled).toEqual([]);
    expect(b.trampled).toBeUndefined();
    const h0 = hashState(ctx.s);
    m.trampled = [5, 40];
    expect(hashState(ctx.s)).not.toBe(h0);
  });
});

describe('Overrun and the stance (A18.17.17)', () => {
  it('engaged beyond its Hold flag it fights on and never walks back', () => {
    const sim = arena({ content: OVR });
    const ctx = simCtx(sim);
    ctx.s.sides[0].stance = 'hold';
    const m = devSpawn(sim, 0, 'mammoth_matriarch', { p: 900 }).id;
    devSpawn(sim, 1, 'pikeman', { p: at(960) });
    const ev = stepN(sim, 40);
    expect(ofKind(ev, 'attackStarted').some((a) => a.id === m)).toBe(true);
    expect(pLu(sim, m)).toBe(900);
    // with nothing to fight it walks back to its flag
    const sim2 = arena({ content: OVR });
    simCtx(sim2).s.sides[0].stance = 'hold';
    const m2 = devSpawn(sim2, 0, 'mammoth_matriarch', { p: 900 }).id;
    stepN(sim2, 40);
    expect(pLu(sim2, m2)).toBeLessThan(900);
  });
});
