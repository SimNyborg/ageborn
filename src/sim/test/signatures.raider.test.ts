/**
 * Raider (DESIGN A18.17.3): enemy shooters (a first attack reaching ≥ 100 lu) and support followers never block a
 * raider and it never targets them; melee troops, forts and the base stop it, and it fights only what stops it.
 * `raidPast` marks each pass; the Brigand's Plunder moves whole gold from the enemy on each base hit (`plundered`).
 * A raider never anchors its side's ranks. Off without the field.
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, UnitDef } from '@/contracts';
import { contentFor } from '@/content/drops';
import { MILLI } from '@/core';
import { createSim } from '../createSim';
import { makeImpact } from '../damage';
import { devPlaceFort, devSetGold, devSpawn, simCtx, stepN } from '../debug';
import { rulesFor } from '../rules';
import { raidPassable, plunder } from '../signatures';
import { BASE_TARGET } from '../state';
import { Stamper, arena, matchConfig, ofKind, pLu, sideConfig } from './helpers';
import { sigFixture } from './sigHelpers';

const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0 });
/** A sturdy runner (it must outlive the shooters it passes), a raider when `raid`. */
const runner = (raid: boolean, plunderGold?: number) => (u: UnitDef): UnitDef => ({
  ...u,
  hp: 2000,
  attacks: u.attacks.map((a, i) => (i === 0 ? { ...a, vsBaseDamage: 40 } : a)),
  abilities: raid ? [plunderGold === undefined ? { kind: 'raider' } : { kind: 'raider', plunderGold }] : [],
});

const STILL = { pebbler: still, drum_shaman: still, spear_hunter: still, training_dummy: still };
const RAID = sigFixture({ units: { bonker: runner(true), ...STILL } });
const PLAIN = sigFixture({ units: { bonker: runner(false), ...STILL } });
const BRIGAND = sigFixture({ units: { bonker: runner(true, 3), ...STILL } });

/** World x of a side-1 unit placed `lu` from side 0's gate (side 1's p = 2,000 − lu). */
const at = (lu: number): number => 2000 - lu;

describe('Raider: who stops it (A18.17.3)', () => {
  it('runs past an enemy shooter and a support (`raidPast` once each) and stops at a melee troop', () => {
    const sim = arena({ content: RAID });
    const r = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const peb = devSpawn(sim, 1, 'pebbler', { p: at(500) }).id;
    const drum = devSpawn(sim, 1, 'drum_shaman', { p: at(600) }).id;
    const spear = devSpawn(sim, 1, 'spear_hunter', { p: at(900) }).id;
    const ev = stepN(sim, 200);
    const passes = ofKind(ev, 'raidPast');
    expect(passes.map((p) => [p.id, p.pastId])).toEqual([
      [r, peb],
      [r, drum],
    ]);
    // it fights only what stops it: every swing at the spear, none at the shooter or the support
    const swings = ofKind(ev, 'attackStarted').filter((a) => a.id === r);
    expect(swings.length).toBeGreaterThan(0);
    expect(swings.every((a) => a.targetId === spear)).toBe(true);
    // stopped by the melee troop (edge to edge it never passes it)
    expect(pLu(sim, r)).toBeLessThan(900);
    expect(pLu(sim, r)).toBeGreaterThan(800);
  });

  it('without the field the same troop is blocked by the shooter and fights it', () => {
    const sim = arena({ content: PLAIN });
    const b = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const peb = devSpawn(sim, 1, 'pebbler', { p: at(500) }).id;
    const ev = stepN(sim, 80);
    expect(ofKind(ev, 'raidPast')).toHaveLength(0);
    expect(ofKind(ev, 'attackStarted').find((a) => a.id === b)?.targetId).toBe(peb);
    expect(pLu(sim, b)).toBeLessThan(500);
  });

  it('a fort stops it, and it attacks the fort', () => {
    const sim = arena({ content: RAID });
    const r = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    const wall = devPlaceFort(sim, 1, 'palisade', { p: at(600), done: true });
    const ev = stepN(sim, 120);
    expect(pLu(sim, r)).toBeLessThan(600);
    expect(ofKind(ev, 'attackStarted').find((a) => a.id === r)?.targetId).toBe(wall);
  });

  it('shooters and supports are passable; melee troops (a 60 lu spear too), troops with no attack and forts are not', () => {
    const content = sigFixture({ units: { bonker: runner(true), training_dummy: (u) => ({ ...u, attacks: [] }) } });
    const ctx = simCtx(arena({ content }));
    expect(ctx.econ.raidLine).toBe(100000);
    const passable = (id: string): boolean => {
      const r = ctx.rules.units[id];
      if (!r) throw new Error(`no card ${id}`);
      return raidPassable(ctx, r);
    };
    expect(['pebbler', 'drum_shaman', 'longbowman'].map(passable)).toEqual([true, true, true]);
    expect(['spear_hunter', 'tuskback', 'bonker', 'training_dummy', 'palisade'].map(passable)).toEqual([false, false, false, false, false]);
  });
});

describe('Raider: the base and Plunder (A18.17.3)', () => {
  it('reaches the base and hits it with its double base damage', () => {
    const sim = arena({ content: RAID });
    const r = devSpawn(sim, 0, 'bonker', { p: 1700 }).id;
    devSpawn(sim, 1, 'pebbler', { p: at(1800) });
    const ev = stepN(sim, 120);
    const base = ofKind(ev, 'baseDamaged').filter((b) => b.sourceId === r);
    expect(base.length).toBeGreaterThan(0);
    expect(base[0]?.damage).toBe(4000);
    // no Plunder without `plunderGold`
    expect(ofKind(ev, 'plundered')).toHaveLength(0);
  });

  it('the Brigand takes 3 whole gold per base hit (`plundered`)', () => {
    const sim = arena({ content: BRIGAND });
    devSetGold(sim, 1, 500);
    const r = devSpawn(sim, 0, 'bonker', { p: 1900 }).id;
    const ev = stepN(sim, 60);
    const hits = ofKind(ev, 'baseDamaged').filter((b) => b.sourceId === r);
    const loot = ofKind(ev, 'plundered');
    expect(hits.length).toBeGreaterThan(1);
    expect(loot).toHaveLength(hits.length);
    expect(loot[0]).toEqual(expect.objectContaining({ id: r, from: 1, gold: 3 }));
    // each plunder lands on its base hit's tick
    expect(loot.map((l) => l.tick)).toEqual(hits.map((h) => h.tick));
  });

  it('never below zero: it takes what whole gold there is, and nothing from an empty purse', () => {
    const sim = arena({ content: BRIGAND });
    const ctx = simCtx(sim);
    const r = devSpawn(sim, 0, 'bonker', { p: 1900 }).id;
    const imp = makeImpact(0, r, 'bonker');
    imp.atk = ctx.rules.units.bonker?.attacks[0] ?? null;
    imp.targetId = BASE_TARGET;
    ctx.s.sides[1].gold = 2500;
    const mine = ctx.s.sides[0].gold;
    plunder(ctx, imp);
    expect(ctx.s.sides[1].gold).toBe(500);
    expect(ctx.s.sides[0].gold).toBe(mine + 2 * MILLI);
    expect(ofKind(ctx.ev, 'plundered')).toEqual([expect.objectContaining({ gold: 2, from: 1 })]);
    plunder(ctx, imp);
    expect(ctx.s.sides[1].gold).toBe(500);
    expect(ofKind(ctx.ev, 'plundered')).toHaveLength(1);
  });
});

describe('Raider and the ranks (A2.7)', () => {
  it('a raider running ahead never pulls its own shooters past their melee front', () => {
    // A still melee front at p 200, a (walking) Longbowman at p 300 and a runner at p 700, on an empty lane.
    const walk = (content: typeof RAID): number => {
      const sim = arena({ content });
      devSpawn(sim, 0, 'training_dummy', { p: 200 });
      devSpawn(sim, 0, 'bonker', { p: 700 });
      const bow = devSpawn(sim, 0, 'longbowman', { p: 300 }).id;
      stepN(sim, 100);
      return pLu(sim, bow);
    };
    // The raider is no front: the Longbowman keeps its place behind the dummy (it never walks back for it) ...
    expect(walk(RAID)).toBe(300);
    // ... while a plain runner ahead is the front and the Longbowman follows it up the lane.
    expect(walk(PLAIN)).toBeGreaterThan(400);
  });
});

describe('the vanguard is a front-line fighter (A2.4; F1d, 2026-12-24)', () => {
  const drop = contentFor({ signatures: 1 });
  const live = contentFor({ signatures: 0 });

  it("is never a raider: drop 1's raider Brigand gives way to the Footman, the age's starter Infantry; live unchanged", () => {
    const d = rulesFor(drop);
    const l = rulesFor(live);
    expect(d.units.brigand?.sig?.raider).not.toBeNull();
    expect(d.vanguard.medieval).toBe('footman');
    expect(l.vanguard.medieval).toBe('brigand');
    for (const age of Object.keys(l.vanguard) as AgeId[]) {
      const id = d.vanguard[age];
      expect(id === null || (d.units[id]?.sig?.raider ?? null) === null, age).toBe(true);
      // an age whose first Common Infantry is no raider keeps it
      if (id !== l.vanguard[age]) expect(d.units[l.vanguard[age] ?? '']?.sig?.raider, age).not.toBeNull();
    }
    // the Mail research's scale stays the age's first Common Infantry's damage (A18.5.2): the Brigand's, as live
    expect(d.research.infantryDamage.medieval).toBe(l.research.infantryDamage.medieval);
  });

  it('an age-up into Medieval on drop content sends two Footmen', () => {
    const sim = createSim(matchConfig({ seed: 7, format: 'w2.bronze', content: drop, sides: [sideConfig(drop), sideConfig(drop, { label: 'AI Test', isBot: true })] }));
    const st = new Stamper(sim);
    stepN(sim, 5);
    simCtx(sim).s.sides[0].xp = 100000 * MILLI;
    const ev = [...st.step({ t: 'evolve', side: 0 }), ...stepN(sim, 60)];
    const vanguard = ofKind(ev, 'unitSpawned').filter((u) => u.summoned && u.side === 0);
    expect(vanguard.map((v) => v.card)).toEqual(['footman', 'footman']);
  });
});
