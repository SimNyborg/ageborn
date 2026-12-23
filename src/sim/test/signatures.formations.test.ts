/**
 * The formation pass (DESIGN A18.17.5, queue item 52): links between neighbours in a side's ground file,
 * memberships by priority (Shield Wall, Phalanx, Pack here; the Wedge with Momentum), bonuses that never grow
 * with size, the grace (F1) and the `formed` / `unformed` events. Off on content without signatures.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, UnitDef } from '@/contracts';
import { unitDamageBonusBp } from '../damage';
import { devMove, devSpawn, simCtx, stepN } from '../debug';
import { rulesFor } from '../rules';
import { FORM_NONE, FORM_PACK, FORM_PHALANX, FORM_WALL } from '../sigRules';
import { arena, fixture, ofKind, stun } from './helpers';
import { LINKS, rt, sigFixture } from './sigHelpers';

const cover = (u: UnitDef): UnitDef => ({
  ...u,
  formation: 'cover',
  abilities: [{ kind: 'cover', behindLu: 60, bp: 2500, stops: ['blunt', 'pierce', 'slash'] }],
});
const role = (r: UnitDef['formation']) => (u: UnitDef): UnitDef => ({ ...u, formation: r });

const PATCHES = { bonker: cover, footman: role('shove'), spear_hunter: role('reach'), sabertooth: role('beast') };
const WALLS = sigFixture({ units: PATCHES, links: LINKS });
/** The same cards with drop 1's grace (F1): a member keeps its formation 500 ms (10 ticks) after it last qualified. */
const GRACE = sigFixture({ units: PATCHES, links: { ...LINKS, graceMs: 500 } });
/** A side-0 unit's progress, lu. */
const pLu = (sim: Sim, id: number): number => Math.trunc(rt(sim, id).x / 1000);
const NO_LINKS = sigFixture({ units: { bonker: cover } });

describe('formation pass: inert without signatures (A18.17.13)', () => {
  it('the frozen fixture has no signature rule, so the pass is skipped', () => {
    expect(rulesFor(fixture).sigActive).toBe(false);
    expect(rulesFor(fixture).econ.links).toBeNull();
    const sim = arena();
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    devSpawn(sim, 0, 'bonker', { p: 270 });
    const ev = stepN(sim, 3);
    expect(ofKind(ev, 'formed')).toHaveLength(0);
    expect(rt(sim, a).form).toBe(FORM_NONE);
    expect(simCtx(sim).coverers[0]).toHaveLength(0);
  });

  it('Cover without the formation table: each troop covers alone, no formation forms', () => {
    const sim = arena({ content: NO_LINKS });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const b = devSpawn(sim, 0, 'bonker', { p: 270 }).id;
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'formed')).toHaveLength(0);
    for (const id of [a, b]) {
      expect(rt(sim, id).form).toBe(FORM_NONE);
      expect(rt(sim, id).coverBp).toBe(2500);
      expect(rt(sim, id).coverBehind).toBe(60000);
    }
    expect(simCtx(sim).coverers[0].map((u) => u.id)).toEqual([a, b]);
  });
});

describe('Shield Wall (A18.17.5)', () => {
  it('two linked Cover troops form a wall: 100 lu and 3,500 bp, formed front first', () => {
    const sim = arena({ content: WALLS });
    const back = devSpawn(sim, 0, 'bonker', { p: 260 }).id;
    const front = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const ev = stepN(sim, 1);
    for (const id of [front, back]) {
      expect(rt(sim, id).form).toBe(FORM_WALL);
      expect(rt(sim, id).coverBehind).toBe(100000);
      expect(rt(sim, id).coverBp).toBe(3500);
    }
    expect(ofKind(ev, 'formed')).toEqual([expect.objectContaining({ side: 0, kind: 'shieldWall', ids: [front, back] })]);
    const seen = sim.observe(0).units.filter((u) => u.formation === 'shieldWall').map((u) => u.id);
    expect(seen.sort()).toEqual([front, back].sort());
  });

  it('a gap over 48 lu leaves two lone shields (60 lu, 2,500 bp)', () => {
    const sim = arena({ content: WALLS });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const b = devSpawn(sim, 0, 'bonker', { p: 250 }).id;
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'formed')).toHaveLength(0);
    for (const id of [a, b]) {
      expect(rt(sim, id).form).toBe(FORM_NONE);
      expect(rt(sim, id).coverBp).toBe(2500);
    }
  });

  it('a stunned member breaks the link, and the wall reports `unformed`', () => {
    const sim = arena({ content: WALLS });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const b = devSpawn(sim, 0, 'bonker', { p: 270 }).id;
    expect(ofKind(stepN(sim, 1), 'formed')).toHaveLength(1);
    stun(sim, b, 40);
    const ev = stepN(sim, 1);
    expect(rt(sim, a).form).toBe(FORM_NONE);
    expect(rt(sim, b).form).toBe(FORM_NONE);
    // A stunned troop holds no shield up; the other covers alone.
    expect(rt(sim, b).coverBp).toBe(0);
    expect(rt(sim, a).coverBp).toBe(2500);
    expect(ofKind(ev, 'unformed')).toEqual([expect.objectContaining({ side: 0, kind: 'shieldWall', ids: [a, b] })]);
  });

  it('a knockback that opens the gap breaks it at once', () => {
    const sim = arena({ content: WALLS });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const b = devSpawn(sim, 0, 'bonker', { p: 270 }).id;
    stepN(sim, 1);
    devMove(sim, b, 200);
    const ev = stepN(sim, 1);
    expect(rt(sim, a).form).toBe(FORM_NONE);
    expect(ofKind(ev, 'unformed')).toHaveLength(1);
  });

  it('the bonus does not grow with size: four in a wall each get 3,500 bp', () => {
    const sim = arena({ content: WALLS });
    const ids = [300, 270, 240, 210].map((p) => devSpawn(sim, 0, 'bonker', { p }).id);
    stepN(sim, 1);
    for (const id of ids) {
      expect(rt(sim, id).form).toBe(FORM_WALL);
      expect(rt(sim, id).coverBp).toBe(3500);
    }
  });

  it('a non-member between two shields splits them (neighbours in the file only)', () => {
    const sim = arena({ content: WALLS });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    devSpawn(sim, 0, 'pebbler', { p: 280 });
    const b = devSpawn(sim, 0, 'bonker', { p: 260 }).id;
    stepN(sim, 1);
    expect(rt(sim, a).form).toBe(FORM_NONE);
    expect(rt(sim, b).form).toBe(FORM_NONE);
  });
});

describe('Phalanx (A18.17.5)', () => {
  it('a Reach troop linked directly behind a Shove troop: +2,500 bp damage on the spear', () => {
    const sim = arena({ content: WALLS });
    const shield = devSpawn(sim, 0, 'footman', { p: 300 }).id;
    const spear = devSpawn(sim, 0, 'spear_hunter', { p: 270 }).id;
    const ev = stepN(sim, 1);
    expect(rt(sim, spear).form).toBe(FORM_PHALANX);
    expect(rt(sim, shield).form).toBe(FORM_NONE);
    expect(unitDamageBonusBp(simCtx(sim), rt(sim, spear))).toBe(2500);
    expect(ofKind(ev, 'formed')).toEqual([expect.objectContaining({ kind: 'phalanx', ids: [shield, spear] })]);
  });

  it('behind a Cover troop in a wall too; never with the spear in front', () => {
    const sim = arena({ content: WALLS });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const b = devSpawn(sim, 0, 'bonker', { p: 270 }).id;
    const spear = devSpawn(sim, 0, 'spear_hunter', { p: 240 }).id;
    stepN(sim, 1);
    expect(rt(sim, a).form).toBe(FORM_WALL);
    expect(rt(sim, b).form).toBe(FORM_WALL);
    expect(rt(sim, spear).form).toBe(FORM_PHALANX);

    const sim2 = arena({ content: WALLS });
    const ahead = devSpawn(sim2, 0, 'spear_hunter', { p: 300 }).id;
    devSpawn(sim2, 0, 'footman', { p: 270 });
    stepN(sim2, 1);
    expect(rt(sim2, ahead).form).toBe(FORM_NONE);
    expect(unitDamageBonusBp(simCtx(sim2), rt(sim2, ahead))).toBe(0);
  });
});

describe('Pack (A18.17.5)', () => {
  it('three linked beasts move and attack 15% faster; two are not a pack', () => {
    const sim = arena({ content: WALLS });
    const ids = [300, 270, 240].map((p) => devSpawn(sim, 0, 'sabertooth', { p }).id);
    const ev = stepN(sim, 1);
    for (const id of ids) {
      expect(rt(sim, id).form).toBe(FORM_PACK);
      expect(rt(sim, id).formSpeedBp).toBe(1500);
      expect(rt(sim, id).formAttackSpeedBp).toBe(1500);
    }
    expect(ofKind(ev, 'formed')).toEqual([expect.objectContaining({ kind: 'pack', ids })]);

    const sim2 = arena({ content: WALLS });
    const two = [300, 270].map((p) => devSpawn(sim2, 0, 'sabertooth', { p }).id);
    stepN(sim2, 1);
    for (const id of two) expect(rt(sim2, id).form).toBe(FORM_NONE);
  });

  it('a pack walks faster than a lone beast (inside the +20% cap)', () => {
    const lone = arena({ content: WALLS });
    const l = devSpawn(lone, 0, 'sabertooth', { p: 300 }).id;
    stepN(lone, 1);
    const sim = arena({ content: WALLS });
    const lead = [300, 270, 240].map((p) => devSpawn(sim, 0, 'sabertooth', { p }).id)[0] as number;
    stepN(sim, 1);
    expect(rt(sim, lead).moved).toBeGreaterThan(rt(lone, l).moved);
    expect(rt(sim, lead).moved).toBe(Math.trunc((rt(lone, l).moved * 11500) / 10000));
  });
});

describe('the grace (F1, A18.17.5)', () => {
  it('a Shield Wall keeps its members, share and glyph through a 300 ms gap: no `unformed`, no second `formed`', () => {
    const sim = arena({ content: GRACE });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const b = devSpawn(sim, 0, 'bonker', { p: 270 }).id;
    expect(ofKind(stepN(sim, 1), 'formed')).toHaveLength(1);
    devMove(sim, b, pLu(sim, a) - 150);
    const gap = stepN(sim, 6);
    for (const id of [a, b]) {
      expect(rt(sim, id).form).toBe(FORM_WALL);
      expect(rt(sim, id).coverBp).toBe(3500);
      expect(rt(sim, id).coverBehind).toBe(100000);
    }
    expect(sim.observe(0).units.filter((u) => u.formation === 'shieldWall')).toHaveLength(2);
    devMove(sim, b, pLu(sim, a) - 30);
    const back = stepN(sim, 20);
    expect(ofKind([...gap, ...back], 'unformed')).toHaveLength(0);
    expect(ofKind([...gap, ...back], 'formed')).toHaveLength(0);
    for (const id of [a, b]) expect(rt(sim, id).form).toBe(FORM_WALL);
  });

  it('a lasting break ends the wall 500 ms after it last held', () => {
    const sim = arena({ content: GRACE });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const b = devSpawn(sim, 0, 'bonker', { p: 270 }).id;
    stepN(sim, 1);
    devMove(sim, b, pLu(sim, a) - 200);
    const held = stepN(sim, 10);
    expect(ofKind(held, 'unformed')).toHaveLength(0);
    for (const id of [a, b]) expect(rt(sim, id).form).toBe(FORM_WALL);
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'unformed')).toEqual([expect.objectContaining({ side: 0, kind: 'shieldWall', ids: [a, b] })]);
    for (const id of [a, b]) {
      expect(rt(sim, id).form).toBe(FORM_NONE);
      expect(rt(sim, id).coverBp).toBe(2500);
      expect(rt(sim, id).graceUntil).toBeUndefined();
    }
  });

  it('a Phalanx spear keeps its +25% through a 300 ms step back and leaves 500 ms after a lasting one', () => {
    const sim = arena({ content: GRACE });
    const shield = devSpawn(sim, 0, 'footman', { p: 300 }).id;
    const spear = devSpawn(sim, 0, 'spear_hunter', { p: 270 }).id;
    stepN(sim, 1);
    devMove(sim, spear, pLu(sim, shield) - 120);
    const ev = stepN(sim, 6);
    expect(rt(sim, spear).form).toBe(FORM_PHALANX);
    expect(unitDamageBonusBp(simCtx(sim), rt(sim, spear))).toBe(2500);
    expect(ofKind(ev, 'unformed')).toHaveLength(0);
    const later = stepN(sim, 5);
    expect(ofKind(later, 'unformed')).toEqual([expect.objectContaining({ kind: 'phalanx', ids: [spear] })]);
    expect(rt(sim, spear).form).toBe(FORM_NONE);
    expect(unitDamageBonusBp(simCtx(sim), rt(sim, spear))).toBe(0);
  });

  it('a Pack keeps its pace through a gap', () => {
    const sim = arena({ content: GRACE });
    const ids = [300, 270, 240].map((p) => devSpawn(sim, 0, 'sabertooth', { p }).id);
    stepN(sim, 1);
    devMove(sim, ids[2] as number, pLu(sim, ids[0] as number) - 200);
    const ev = stepN(sim, 6);
    expect(ofKind(ev, 'unformed')).toHaveLength(0);
    for (const id of ids) {
      expect(rt(sim, id).form).toBe(FORM_PACK);
      expect(rt(sim, id).formSpeedBp).toBe(1500);
      expect(rt(sim, id).formAttackSpeedBp).toBe(1500);
    }
  });

  it('a stunned member leaves at once; its partner keeps the wall for the grace', () => {
    const sim = arena({ content: GRACE });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const b = devSpawn(sim, 0, 'bonker', { p: 270 }).id;
    stepN(sim, 1);
    stun(sim, b, 100);
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'unformed')).toEqual([expect.objectContaining({ kind: 'shieldWall', ids: [b] })]);
    expect(rt(sim, b).form).toBe(FORM_NONE);
    expect(rt(sim, b).coverBp).toBe(0);
    expect(rt(sim, b).graceUntil).toBeUndefined();
    expect(rt(sim, a).form).toBe(FORM_WALL);
    expect(rt(sim, a).coverBp).toBe(3500);
    const later = stepN(sim, 10);
    expect(ofKind(later, 'unformed')).toEqual([expect.objectContaining({ kind: 'shieldWall', ids: [a] })]);
  });

  it('a member that dies leaves at once', () => {
    const sim = arena({ content: GRACE });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const b = devSpawn(sim, 0, 'bonker', { p: 270 }).id;
    stepN(sim, 1);
    rt(sim, b).hp = 0;
    const ev = stepN(sim, 1);
    expect(ofKind(ev, 'unformed')).toEqual([expect.objectContaining({ kind: 'shieldWall', ids: [b] })]);
    expect(rt(sim, a).form).toBe(FORM_WALL);
  });

  it('without `graceMs` no grace state is kept and a break ends the formation at once', () => {
    const sim = arena({ content: WALLS });
    const a = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const b = devSpawn(sim, 0, 'bonker', { p: 270 }).id;
    stepN(sim, 1);
    expect(rt(sim, a).graceUntil).toBeUndefined();
    devMove(sim, b, pLu(sim, a) - 150);
    expect(ofKind(stepN(sim, 1), 'unformed')).toHaveLength(1);
  });
});
