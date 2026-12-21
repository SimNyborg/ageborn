/**
 * Siege range (DESIGN A18.17.3, item 5's family) is data: range 560-600, `minRange` 150, one shot every 5 s, a
 * quarter of the damage to bases, ground only; the Scorpion's piercing bolt also has `coverPass` (A18.17.4: it passes
 * every shield). These checks hold the data's promises in the sim: the minimum range, `coverPass` against every
 * shield, and the ranks keeping siege range 40% of its range behind its melee front.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, UnitDef } from '@/contracts';
import { BP } from '@/core';
import { makeImpact, unitDamage } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import type { AttackRules } from '../rules';
import { arena, ofKind, pLu } from './helpers';
import { LINKS, rt, sigFixture } from './sigHelpers';

/** The Scorpion's drop-1 row on the Pebbler: range 560, minimum 150, a bolt every 5 s piercing 3, `coverPass`. */
const scorpion = (u: UnitDef): UnitDef => ({
  ...u,
  hp: 5000,
  attacks: [
    {
      damage: 64, intervalMs: 5000, windupPct: 50, range: 560, minRange: 150, hitsGround: true, hitsAir: false,
      projectile: { speed: 900, visualId: 'proj.bolt' }, dmgType: 'pierce', sfx: 'shot_bow',
      pierce: { count: 3, length: 80 }, vsBaseDamage: 16, coverPass: true,
    },
  ],
});
const shield = (u: UnitDef): UnitDef => ({
  ...u,
  speed: 0,
  hp: 5000,
  formation: 'cover',
  abilities: [{ kind: 'cover', behindLu: 60, bp: 2500, stops: ['blunt', 'pierce', 'slash'] }],
});
const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0, hp: 100000 });

const SIEGE = sigFixture({ units: { pebbler: scorpion, bonker: shield, training_dummy: still }, links: LINKS });

/** One shot of the Scorpion's bolt at unit `target` from 300 lu ahead (`patch` changes the attack). */
function bolt(sim: Sim, target: number, patch: Partial<AttackRules> = {}): number {
  const ctx = simCtx(sim);
  const a: AttackRules = { ...(ctx.rules.units.pebbler?.attacks[0] as AttackRules), ...patch };
  const t = rt(sim, target);
  const imp = makeImpact(t.side === 0 ? 1 : 0, 9999, 'pebbler');
  imp.atk = a;
  imp.dmg = a.damage * 100;
  imp.srcRange = a.range;
  imp.dmgType = a.dmgType;
  imp.area = a.area;
  imp.targetId = t.id;
  imp.srcX = t.x + (t.side === 0 ? 300000 : -300000);
  return unitDamage(ctx, imp, t, true).dmg;
}

describe('Siege range: the minimum range (A18.17.3)', () => {
  it('never targets a troop closer than 150 lu; fires at one beyond it', () => {
    // The foe stands 76 lu away (edge to edge); the siege engine walks up to it and is blocked, never firing.
    const near = arena({ content: SIEGE });
    const s = devSpawn(near, 0, 'pebbler', { p: 300 }).id;
    devSpawn(near, 1, 'training_dummy', { p: 2000 - 400 });
    const evNear = stepN(near, 120);
    expect(ofKind(evNear, 'attackStarted').filter((a) => a.id === s)).toHaveLength(0);

    const far = arena({ content: SIEGE });
    const s2 = devSpawn(far, 0, 'pebbler', { p: 300 }).id;
    devSpawn(far, 1, 'training_dummy', { p: 2000 - 700 });
    const evFar = stepN(far, 120);
    expect(ofKind(evFar, 'attackStarted').filter((a) => a.id === s2).length).toBeGreaterThan(0);
  });

  it('a target that comes within 150 lu is dropped: no new aim at it', () => {
    const sim = arena({ content: SIEGE });
    const s = devSpawn(sim, 0, 'pebbler', { p: 300 }).id;
    const foe = devSpawn(sim, 1, 'training_dummy', { p: 2000 - 700 }).id;
    stepN(sim, 30);
    expect(rt(sim, s).attacks[0]?.targetId).toBe(foe);
    rt(sim, foe).x = rt(sim, s).x + 100000;
    const ev = stepN(sim, 150);
    expect(ofKind(ev, 'attackStarted').filter((a) => a.id === s)).toHaveLength(0);
    expect(rt(sim, s).attacks[0]?.targetId).not.toBe(foe);
  });
});

describe('Siege range: `coverPass` passes every shield (A18.17.4)', () => {
  it('a lone Cover troop and a Shield Wall stop a plain bolt, never a `coverPass` one', () => {
    const sim = arena({ content: SIEGE });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const lone = devSpawn(sim, 0, 'bonker', { p: 600 }).id;
    devSpawn(sim, 0, 'bonker', { p: 270 });
    stepN(sim, 1);
    expect(rt(sim, a).coverBp).toBe(3500);
    expect(rt(sim, lone).coverBp).toBe(2500);
    for (const id of [a, lone]) expect(bolt(sim, id)).toBe(6400);
    expect(bolt(sim, a, { coverPass: false })).toBe(Math.trunc((6400 * (BP - 3500)) / BP));
    expect(bolt(sim, lone, { coverPass: false })).toBe(Math.trunc((6400 * (BP - 2500)) / BP));
  });

  it('in a match the bolt skewers three troops of a wall and never glances', () => {
    const sim = arena({ content: SIEGE });
    const wall = [1500, 1470, 1440].map((p) => devSpawn(sim, 1, 'bonker', { p }).id);
    devSpawn(sim, 0, 'pebbler', { p: 300 });
    const ev = stepN(sim, 200);
    const hits = ofKind(ev, 'hit').filter((h) => wall.includes(h.targetId));
    expect(new Set(hits.map((h) => h.targetId)).size).toBe(3);
    expect(ofKind(ev, 'glanced')).toHaveLength(0);
  });
});

describe('Siege range and the ranks (A2.7)', () => {
  it('keeps 40% of its range (± the per-unit variation) behind its melee front', () => {
    const sim = arena({ content: SIEGE });
    devSpawn(sim, 0, 'training_dummy', { p: 700 });
    const s = devSpawn(sim, 0, 'pebbler', { p: 100 }).id;
    stepN(sim, 200);
    const gap = 700 - pLu(sim, s);
    // 40% of 560 lu = 224 lu, ± 15% of it
    expect(gap).toBeGreaterThanOrEqual(190);
    expect(gap).toBeLessThanOrEqual(258);
  });
});
