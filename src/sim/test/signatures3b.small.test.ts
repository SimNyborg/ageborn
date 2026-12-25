/**
 * Drop 3's small kinds of track B (DESIGN A18.17.18; PLAN-3 6.3 items 2-5): heal tags, the pulse status, the volley row
 * and the splash stagger, each on a fixture copy that carries its field, against a control that does not.
 */
import { describe, expect, it } from 'vitest';
import type { CompiledContent, Sim, SimEvent, UnitDef } from '@/contracts';
import { contentFor } from '@/content/drops';
import { makeImpact, unitDamage } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import { rulesFor, type AttackRules } from '../rules';
import { splashStagger } from '../sig3bRules';
import type { Impact, ProjectileRt } from '../state';
import { isSpotted } from '../systems/spotting';
import { arena, fixture, fixtureSig1, sideConfig } from './helpers';
import { rt } from './sigHelpers';
import { all, evs, facing, HERMIT_PULSE, sig3bFixture, still, withAbility } from './signatures3bHelpers';

const sim2 = (c: CompiledContent): Sim => arena({ content: c, sides: [sideConfig(c), sideConfig(c, { isBot: true })] });

// ---------------------------------------------------------------------------------------------
// Heal tags

const healer = (tags?: ('mech' | 'bio')[]) => (u: UnitDef): UnitDef => ({
  ...u,
  speed: 0,
  abilities: u.abilities.map((a) => (a.kind === 'heal' ? { ...a, ...(tags ? { tags } : {}) } : a)),
});

/** A Friar with the given tags beside a hurt mech (Battering Ram) and a hurt bio troop (Footman); the heals per id. */
function heals(tags: ('mech' | 'bio')[] | undefined, o: { burnMech?: boolean } = {}): { mech: number; bio: number } {
  const c = sig3bFixture({ units: { friar: healer(tags), battering_ram: still, footman: still }, ...(o.burnMech ? { burn: { healBp: 5000 } } : {}) });
  const sim = sim2(c);
  const friar = devSpawn(sim, 0, 'friar', { p: 300 }).id;
  const mech = devSpawn(sim, 0, 'battering_ram', { p: 330 }).id;
  const bio = devSpawn(sim, 0, 'footman', { p: 320 }).id;
  for (const id of [mech, bio]) rt(sim, id).hp = Math.trunc(rt(sim, id).maxHp / 2);
  if (o.burnMech) {
    // burning, with an amount of 0 so the ticks deal nothing (the heals alone are compared)
    const m = rt(sim, mech);
    m.burnBy = { id: friar, card: 'friar', kind: 'unit', side: 1, dmgType: 'blunt' };
    m.statuses.push({ kind: 'burn', magnitudeBp: 0, untilTick: 10000, amount: 0, frozen: false, sourceId: friar });
  }
  const ev = stepN(sim, 40);
  const sum = (id: number) => evs(ev, 'healed').filter((h) => h.id === id).reduce((a, h) => a + h.amount, 0);
  return { mech: sum(mech), bio: sum(bio) };
}

describe('heal tags (A18.17.18)', () => {
  it('without tags the healer treats every ally (the built rule)', () => {
    const h = heals(undefined);
    expect(h.mech).toBeGreaterThan(0);
    expect(h.bio).toBeGreaterThan(0);
  });

  it('the Repair Drone (`mech`) passes a bio ally; the Tendril Nurse (`bio`) passes a mech one', () => {
    const repair = heals(['mech']);
    expect(repair.bio).toBe(0);
    expect(repair.mech).toBeGreaterThan(0);
    const mend = heals(['bio']);
    expect(mend.mech).toBe(0);
    expect(mend.bio).toBeGreaterThan(0);
  });

  it('only who is picked changes: the one tagged ally takes the whole pool, as a lone hurt ally does today', () => {
    // two picks (`targets` 2) split the pool; with tags the mech is the only pick, so it gets all of it
    const both = heals(undefined);
    const repair = heals(['mech']);
    expect(repair.mech).toBe(2 * both.mech);
  });

  it('Burn still halves the heal', () => {
    const plain = heals(['mech']);
    const burnt = heals(['mech'], { burnMech: true });
    expect(burnt.mech * 2).toBe(plain.mech);
  });
});

// ---------------------------------------------------------------------------------------------
// The pulse status

/** A still mortar: range 200, minimum 50, a shell every 1.0 s (drop 2's Spotting tests). */
const mortar = (u: UnitDef): UnitDef => ({
  ...u,
  speed: 0,
  hp: 100000,
  abilities: [],
  attacks: u.attacks.map((a) => ({ ...a, damage: 10, intervalMs: 1000, windupPct: 10, range: 200, minRange: 50, onHit: [] })),
});
/** A still foe that never fights back. */
const post = (u: UnitDef): UnitDef => ({ ...u, hp: 100000, speed: 0, attacks: [], abilities: [] });

const HERMIT = sig3bFixture({
  units: { chrono_titan: all(still, withAbility(HERMIT_PULSE)), bonker: post, gyrocopter: still, ursa_paladin: still, footman: still, pebbler: mortar },
  spotting: { extraLu: 100, marks: ['mark'] },
});

/** A Sky Hermit (the Clock Titan's body) at p 300 and side-1 foes at the given gaps (lu, edge to edge). */
function hermit(c: CompiledContent, foes: [string, number][]): { sim: Sim; h: number; ids: number[]; ev: SimEvent[] } {
  const sim = sim2(c);
  const h = devSpawn(sim, 0, 'chrono_titan', { p: 300 }).id;
  const ids = foes.map(([card, gap]) => devSpawn(sim, 1, card, { p: facing(sim, h, card, gap) }).id);
  const ev = stepN(sim, 1);
  return { sim, h, ids, ev };
}

describe('the pulse status (A18.17.18)', () => {
  it('marks every enemy in the radius, air and Legendaries at full, and stuns nobody', () => {
    const { sim, h, ids, ev } = hermit(HERMIT, [
      ['bonker', 50],
      ['gyrocopter', 80],
      ['ursa_paladin', 110],
      ['footman', 130],
    ]);
    const t = sim.state.tick;
    expect(evs(ev, 'abilityUsed').filter((e) => e.id === h).map((e) => e.ability)).toEqual(['timeStop']);
    for (const id of ids.slice(0, 3)) {
      const marks = rt(sim, id).statuses.filter((s) => s.kind === 'mark');
      expect(marks, `unit ${id}`).toEqual([{ kind: 'mark', magnitudeBp: 2000, untilTick: t + 80, amount: 0, frozen: false, sourceId: h }]);
    }
    expect(rt(sim, ids[3] as number).statuses).toEqual([]);
    for (const id of ids) expect(rt(sim, id).statuses.some((s) => s.kind === 'stun')).toBe(false);
    expect(evs(ev, 'statusApplied').map((e) => [e.id, e.kind, e.ms])).toEqual(ids.slice(0, 3).map((id) => [id, 'mark', 4000]));
    // the cooldown runs: 14 s
    expect(rt(sim, h).timers[0]).toBe(t + 280);
  });

  it('the built Time Stop still freezes (no statuses)', () => {
    const c = sig3bFixture({ units: { chrono_titan: still, bonker: still } });
    const { sim, ids } = hermit(c, [['bonker', 50]]);
    expect(rt(sim, ids[0] as number).statuses.map((s) => s.kind)).toEqual(['stun']);
  });

  it('compiles both freezes 0 to no stun, not to one tick', () => {
    const r = rulesFor(HERMIT).units.chrono_titan!;
    expect(r.pulseStatuses).toEqual([{ kind: 'mark', magnitudeBp: 2000, ticks: 80, amount: 0, frozen: false }]);
    const { sim, ids } = hermit(HERMIT, [['bonker', 50]]);
    stepN(sim, 1);
    expect(rt(sim, ids[0] as number).statuses.some((s) => s.kind === 'stun')).toBe(false);
  });

  it('Spotting reads the mark: a mortar of the Hermit\'s side shoots the marked foe from beyond its range', () => {
    const sim = sim2(HERMIT);
    const ctx = simCtx(sim);
    const h = devSpawn(sim, 0, 'chrono_titan', { p: 300 }).id;
    const foe = devSpawn(sim, 1, 'bonker', { p: facing(sim, h, 'bonker', 60) }).id;
    // a still mortar (range 200, minimum 50) 250 lu behind the foe, edge to edge
    const f = rt(sim, foe);
    const gun = devSpawn(sim, 0, 'pebbler', { p: (f.x - ctx.rules.units.bonker!.half - 250000 - ctx.rules.units.pebbler!.half) / 1000 }).id;
    const shots: boolean[] = [];
    for (let i = 0; i < 60; i += 1) for (const e of evs(stepN(sim, 1), 'projectileFired')) if (e.from === gun && e.targetId === foe) shots.push(e.spotted === true);
    expect(isSpotted(ctx, rt(sim, foe))).toBe(true);
    expect(shots.length).toBeGreaterThanOrEqual(2);
    expect(shots.every((x) => x)).toBe(true);
    // without the pulse's mark the foe is out of the mortar's reach
    const c = sig3bFixture({ units: { chrono_titan: still, pebbler: mortar, bonker: post }, spotting: { extraLu: 100, marks: ['mark'] } });
    const s2 = sim2(c);
    const h2 = devSpawn(s2, 0, 'chrono_titan', { p: 300 }).id;
    const foe2 = devSpawn(s2, 1, 'bonker', { p: facing(s2, h2, 'bonker', 60) }).id;
    const f2 = rt(s2, foe2);
    const gun2 = devSpawn(s2, 0, 'pebbler', { p: (f2.x - ctx.rules.units.bonker!.half - 250000 - ctx.rules.units.pebbler!.half) / 1000 }).id;
    expect(evs(stepN(s2, 60), 'projectileFired').filter((e) => e.from === gun2)).toEqual([]);
  });

  it('a marked troop takes 20% more from a power hit (pipeline step 6)', () => {
    const { sim, ids } = hermit(HERMIT, [
      ['bonker', 50],
      ['bonker', 200],
    ]);
    const ctx = simCtx(sim);
    const hit = (id: number) => {
      const imp = makeImpact(0, 0, 'power');
      imp.power = true;
      imp.dmg = 10000;
      imp.dmgType = 'blast';
      imp.sourceKind = 'power';
      return unitDamage(ctx, imp, rt(sim, id), true).dmg;
    };
    const [marked, plain] = ids as [number, number];
    expect(rt(sim, plain).statuses).toEqual([]);
    expect(hit(marked)).toBe(Math.trunc((hit(plain) * 12000) / 10000));
  });
});

// ---------------------------------------------------------------------------------------------
// The volley row

const lobber = (o: { step?: number; shoveEvery?: number; volley?: number }) => (u: UnitDef): UnitDef => ({
  ...u,
  speed: 0,
  attacks: u.attacks.map((a, i) =>
    i === 0
      ? {
          ...a,
          ...(o.volley !== undefined ? { volley: o.volley } : {}),
          ...(o.step !== undefined ? { volleyStepLu: o.step } : {}),
          ...(o.shoveEvery !== undefined ? { shove: { every: o.shoveEvery, knockback: 0 } } : {}),
        }
      : a,
  ),
});

/** A side-`side` Grenadier and a row of foes 0, 40 and 80 lu behind the first; the first volley's shells and hits. */
function volleyRun(c: CompiledContent, side: 0 | 1): { aims: number[]; hit: number[]; rng: string } {
  const sim = sim2(c);
  const foe = side === 0 ? 1 : 0;
  const g = devSpawn(sim, side, 'grenadier', { p: 300 }).id;
  const gap = 100;
  const first = devSpawn(sim, foe, 'training_dummy', { p: 2000 - 300 - gap - 30 }).id;
  const row = [first, ...[40, 80].map((d) => devSpawn(sim, foe, 'training_dummy', { p: 2000 - 300 - gap - 30 - d }).id)];
  const fired: (SimEvent & { e: 'projectileFired' })[] = [];
  const hit: number[] = [];
  // the first volley, then every hit until its last shell has landed
  for (let i = 0; i < 200 && fired.length === 0; i += 1) fired.push(...evs(stepN(sim, 1), 'projectileFired').filter((e) => e.from === g));
  const last = sim.state.tick + Math.max(...fired.map((e) => e.travelTicks));
  while (sim.state.tick < last) hit.push(...evs(stepN(sim, 1), 'hit').filter((e) => e.sourceId === g).map((e) => e.targetId));
  const x0 = rt(sim, first).x;
  return { aims: fired.map((e) => (e.toX - x0) / 1000), hit: hit.map((id) => row.indexOf(id)).sort(), rng: JSON.stringify(simCtx(sim).s.rng) };
}

describe('the volley row (A18.17.18)', () => {
  const ROW = sig3bFixture({ units: { grenadier: lobber({ volley: 3, step: 40 }), training_dummy: post } });
  const HEAP = sig3bFixture({ units: { grenadier: lobber({ volley: 3 }), training_dummy: post } });

  it('lands three shells at the aim point, +40 and +80 lu away from the shooter, each its own splash', () => {
    const r = volleyRun(ROW, 0);
    expect(r.aims).toEqual([0, 40, 80]);
    expect(r.hit).toEqual([0, 1, 2]);
    // the same volley without the row: three shells on one point, the far two out of its 35 lu
    const heap = volleyRun(HEAP, 0);
    expect(heap.aims).toEqual([0, 0, 0]);
    expect(heap.hit).toEqual([0, 0, 0]);
  });

  it('mirrors on side 1 and draws no RNG', () => {
    const r = volleyRun(ROW, 1);
    expect(r.aims).toEqual([0, -40, -80]);
    expect(r.hit).toEqual([0, 1, 2]);
    expect(r.rng).toBe(volleyRun(HEAP, 1).rng);
  });

  it('compiles only with a volley of two or more', () => {
    const one = sig3bFixture({ units: { grenadier: lobber({ step: 40 }) } });
    expect(rulesFor(one).units.grenadier!.attacks[0]!.volleyStep).toBe(0);
    expect(rulesFor(ROW).units.grenadier!.attacks[0]!.volleyStep).toBe(40000);
  });
});

// ---------------------------------------------------------------------------------------------
// The splash stagger

/**
 * A side-0 Grenadier lobs at two side-1 foes 0 and 20 lu apart (both inside its 35 lu splash), each with a swing
 * under way when a shell lands; per shell: who was knocked back (spoiled or not), whose windup survived, the x moves.
 */
function staggerRun(c: CompiledContent, shells: number): { knocks: { id: string; spoiled: boolean; moved: boolean }[]; kept: string[]; focus: string[] } {
  const sim = sim2(c);
  const g = devSpawn(sim, 0, 'grenadier', { p: 300 }).id;
  const near = devSpawn(sim, 1, 'bonker', { p: 2000 - 300 - 100 - 30 }).id;
  const far = devSpawn(sim, 1, 'bonker', { p: 2000 - 300 - 100 - 30 - 20 }).id;
  const name = (id: number) => (id === near ? 'near' : id === far ? 'far' : `#${id}`);
  const knocks: { id: string; spoiled: boolean; moved: boolean }[] = [];
  const kept: string[] = [];
  const focus: string[] = [];
  let landed = 0;
  for (let i = 0; i < 2000 && landed < shells; i += 1) {
    // a swing and a run of Focus under way on both foes before every tick
    for (const id of [near, far]) {
      const a = rt(sim, id).attacks[0]!;
      a.impactTick = sim.state.tick + 5;
      a.focusStep = 2;
    }
    const ev = stepN(sim, 1);
    if (!evs(ev, 'hit').some((e) => e.sourceId === g)) continue;
    landed += 1;
    for (const k of evs(ev, 'knockback')) knocks.push({ id: name(k.id), spoiled: k.spoiled === true, moved: k.fromX !== k.toX });
    for (const id of [near, far]) {
      if (rt(sim, id).attacks[0]!.impactTick > 0) kept.push(name(id));
      if (rt(sim, id).attacks[0]!.focusStep === 2) focus.push(name(id));
    }
  }
  expect(landed).toBe(shells);
  return { knocks, kept, focus };
}

describe('the splash stagger (A18.17.18)', () => {
  it('a shove on a splash shell staggers the primary only: windup spoiled, Focus reset, no push', () => {
    const c = sig3bFixture({ units: { grenadier: lobber({ shoveEvery: 1 }), bonker: still } });
    const r = staggerRun(c, 1);
    expect(r.knocks).toEqual([{ id: 'near', spoiled: true, moved: false }]);
    expect(r.kept).toEqual(['far']);
    expect(r.focus).toEqual(['far']);
  });

  it('every third shell of the Assault Gun\'s shove', () => {
    const c = sig3bFixture({ units: { grenadier: lobber({ shoveEvery: 3 }), bonker: still } });
    const r = staggerRun(c, 6);
    expect(r.knocks).toEqual([
      { id: 'near', spoiled: true, moved: false },
      { id: 'near', spoiled: true, moved: false },
    ]);
  });

  it('a splash shell without a shove staggers nobody (the built rule)', () => {
    const c = sig3bFixture({ units: { grenadier: lobber({}), bonker: still } });
    const r = staggerRun(c, 2);
    expect(r.knocks).toEqual([]);
    expect(r.kept).toEqual(['near', 'far', 'near', 'far']);
  });

  it('a shove on a line or gate-zone shot is left alone (A18.17.18 names a splash shot)', () => {
    const shot = { shove: true, shoveKb: 7000 } as ProjectileRt;
    for (const area of ['line', 'gateZone', 'splash'] as const) {
      const imp = { area, shove: false, shoveKb: 0 } as unknown as Impact;
      splashStagger(imp, shot);
      expect([area, imp.shove, imp.shoveKb]).toEqual(area === 'splash' ? [area, true, 7000] : [area, false, 0]);
    }
  });

  it('no live, drop-1 or drop-2 attack is a splash shover, so the rule is inert before drop 3', () => {
    const contents: [string, CompiledContent][] = [
      ['live', contentFor({ signatures: 0 })],
      ['drop 1', contentFor({ signatures: 1 })],
      ['drop 2', contentFor({ signatures: 2 })],
      ['fixture', fixture],
      ['fixture signatures-1', fixtureSig1],
    ];
    for (const [name, c] of contents) {
      const r = rulesFor(c);
      const bad: string[] = [];
      for (const u of r.unitList) u.attacks.forEach((a: AttackRules, i) => a.area === 'splash' && a.shove !== null && bad.push(`${u.id}#${i}`));
      for (const t of r.turretList) if (t.attack.area === 'splash' && t.attack.shove !== null) bad.push(t.id);
      expect(bad, name).toEqual([]);
    }
  });
});
