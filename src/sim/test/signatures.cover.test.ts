/**
 * Cover and the coverage rule (DESIGN A18.17.3-A18.17.5): a Cover troop's shield stops part of the straight
 * shots of its damage types for itself and its side's troops up to 60 lu behind it (the Shield Wall: 100 lu and
 * 35%); arcs, splash, melee, `coverPass` shots, shots from behind and other damage types pass; the largest of
 * the shield and the resists applies, never their sum; `glanced` marks a stopped shot.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, UnitDef } from '@/contracts';
import { BP } from '@/core';
import { makeImpact, unitDamage, type UnitHit } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import type { AttackRules } from '../rules';
import { arena, ofKind, stun } from './helpers';
import { LINKS, rt, sigFixture } from './sigHelpers';

const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0 });
const shield = (stops: ('blunt' | 'pierce' | 'slash' | 'bullet')[]) => (u: UnitDef): UnitDef => ({
  ...u,
  speed: 0,
  formation: 'cover',
  abilities: [...u.abilities, { kind: 'cover', behindLu: 60, bp: 2500, stops }],
});
const arcing = (u: UnitDef): UnitDef => ({
  ...u,
  attacks: u.attacks.map((a) => ({ ...a, projectile: { speed: 400, arc: true, visualId: 'proj.rock' } })),
});

const COV = sigFixture({ units: { bonker: shield(['blunt', 'pierce', 'slash']), footman: shield(['blunt', 'pierce', 'slash']), training_dummy: still, pebbler: arcing } });
const WALL = sigFixture({ units: { bonker: shield(['blunt', 'pierce', 'slash']), footman: shield(['blunt', 'pierce', 'slash']), training_dummy: still }, links: LINKS });
const STEEL = sigFixture({ units: { bonker: shield(['bullet']), training_dummy: still } });

/**
 * The hit one shot of `card`'s first attack would do to unit `target` (2,400 centi for the Longbowman's 24),
 * fired from world x `fromLu` (default 250 lu ahead of the target). `patch` changes the attack (splash, pass).
 */
function shot(sim: Sim, card: string, target: number, o: { fromLu?: number; patch?: Partial<AttackRules> } = {}): UnitHit {
  const ctx = simCtx(sim);
  const a0 = ctx.rules.units[card]?.attacks[0] as AttackRules;
  const a: AttackRules = { ...a0, ...o.patch };
  const t = rt(sim, target);
  const imp = makeImpact(t.side === 0 ? 1 : 0, 9999, card);
  imp.atk = a;
  imp.dmg = a.damage * 100;
  imp.srcRange = a.range;
  imp.dmgType = a.dmgType;
  imp.area = a.area;
  imp.radius = a.radius;
  imp.targetId = t.id;
  imp.srcX = o.fromLu !== undefined ? o.fromLu * 1000 : t.x + (t.side === 0 ? 250000 : -250000);
  return unitDamage(ctx, imp, t, true);
}

/** A Cover troop at p 300 and allies at the given p, after one tick (the formation pass ran). */
function line(content = COV, allies: number[] = []): { sim: Sim; s: number; ally: number[] } {
  const sim = arena({ content });
  const s = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
  const ally = allies.map((p) => devSpawn(sim, 0, 'training_dummy', { p }).id);
  stepN(sim, 1);
  return { sim, s, ally };
}

describe('Cover: what the shield covers (A18.17.3)', () => {
  it('itself and allies up to 60 lu behind it: 25% less from a straight arrow', () => {
    const { sim, s, ally } = line(COV, [260, 230, 310]);
    expect(shot(sim, 'longbowman', s).dmg).toBe(1800);
    expect(shot(sim, 'longbowman', ally[0] as number).dmg).toBe(1800);
    // 70 lu behind: out of its reach; 10 lu ahead of it: not behind the shield
    expect(shot(sim, 'longbowman', ally[1] as number).dmg).toBe(2400);
    expect(shot(sim, 'longbowman', ally[2] as number).dmg).toBe(2400);
    expect(shot(sim, 'longbowman', s).glance?.id).toBe(s);
  });

  it('a stunned troop holds no shield up', () => {
    const { sim, s } = line();
    stun(sim, s, 20);
    stepN(sim, 1);
    expect(shot(sim, 'longbowman', s).dmg).toBe(2400);
  });
});

describe('The coverage rule (A18.17.4): what passes a shield', () => {
  it('arcs pass (`projectile.arc`, which the sim now reads)', () => {
    const { sim, s } = line();
    const h = shot(sim, 'pebbler', s);
    expect(h.dmg).toBe(1800 /* 18 whole, uncovered */);
    expect(h.glance).toBeNull();
  });

  it('melee, splash and `coverPass` shots pass', () => {
    const { sim, s } = line();
    expect(shot(sim, 'bonker', s).glance).toBeNull();
    expect(shot(sim, 'longbowman', s, { patch: { area: 'splash', radius: 30000 } }).dmg).toBe(2400);
    expect(shot(sim, 'longbowman', s, { patch: { coverPass: true } }).dmg).toBe(2400);
  });

  it('a damage type the material does not stop passes (a steel shield against an arrow stops only bullets here)', () => {
    const { sim, s } = line(STEEL);
    expect(shot(sim, 'longbowman', s).dmg).toBe(2400);
  });

  it('a shot from behind the shield passes', () => {
    const { sim, s } = line();
    expect(shot(sim, 'longbowman', s, { fromLu: 100 }).dmg).toBe(2400);
  });
});

describe('Shield Wall and the largest-of rule (A18.17.3, A18.17.5)', () => {
  it('two linked shields: 35% and 100 lu', () => {
    const sim = arena({ content: WALL });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    devSpawn(sim, 0, 'bonker', { p: 270 });
    const behind = devSpawn(sim, 0, 'training_dummy', { p: 205 }).id;
    stepN(sim, 1);
    expect(shot(sim, 'longbowman', a).dmg).toBe(Math.trunc((2400 * (BP - 3500)) / BP));
    // 95 lu behind the front shield: inside the wall's reach (and 65 lu behind the second)
    expect(shot(sim, 'longbowman', behind).dmg).toBe(1560);
  });

  it('the shield and a resist never add up: the larger applies', () => {
    // The Footman keeps its card resist (25% from range ≥ 100) and gets a 25% shield: 25%, not 50%.
    const sim = arena({ content: COV });
    const f = devSpawn(sim, 0, 'footman', { p: 300 }).id;
    stepN(sim, 1);
    expect(shot(sim, 'longbowman', f).dmg).toBe(1800);
    // In a wall the 35% shield is the larger.
    const sim2 = arena({ content: WALL });
    const f2 = devSpawn(sim2, 0, 'footman', { p: 300 }).id;
    devSpawn(sim2, 0, 'bonker', { p: 270 });
    stepN(sim2, 1);
    expect(shot(sim2, 'longbowman', f2).dmg).toBe(1560);
  });
});

describe('Cover in a match: `glanced`', () => {
  it('a Longbowman shooting a Cover troop: each stopped arrow glances off it', () => {
    const sim = arena({ content: COV });
    const s = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    // 180 lu ahead of the shield (world x 480): in the Longbowman's range at once.
    const bow = devSpawn(sim, 1, 'longbowman', { p: 2000 - 480 }).id;
    const ev = stepN(sim, 60);
    const hits = ofKind(ev, 'hit').filter((h) => h.targetId === s && h.sourceId === bow);
    const glances = ofKind(ev, 'glanced').filter((g) => g.id === s);
    expect(hits.length).toBeGreaterThan(0);
    expect(glances).toHaveLength(hits.length);
    expect(glances[0]).toEqual(expect.objectContaining({ by: s, sourceId: bow, kind: 'cover' }));
  });
});
