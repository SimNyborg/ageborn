/**
 * The Legion's testudo (DESIGN A18.17.6, queue item 45 Option A): the shell's phases (open, closing, closed, opening,
 * dropped), "aimed at" from windups and from unit, turret and field tower projectiles, the link (one alone cannot
 * close), the open triggers, the relock wait, ×0.30 on covered shots in place of step 4 and Mail, half pace, no attacks,
 * Fall back, the shell opening at the gate in Siege, the `testudo` / `formed` / `unformed` events and the observation;
 * item 45's static checks (5.6). Squads of four: `signatures.squads.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, SimEvent, TestudoPhase, UnitDef } from '@/contracts';
import { contentFor } from '@/content/drops';
import { BP } from '@/core';
import { makeImpact, unitDamage, type UnitHit } from '../damage';
import { devPlaceFort, devPlaceTurret, devSpawn, simCtx, stepN } from '../debug';
import { hashState } from '../hashState';
import { rulesFor, type AttackRules } from '../rules';
import { coverable } from '../signatures';
import { DMG_BIT } from '../sigRules';
import { unitSpeed } from '../systems/movement';
import { SHELL_DWELL_TICKS, roofStops } from '../systems/testudo';
import { unitRules } from '../units';
import { L, arena, fixture, ofKind, stun } from './helpers';
import { LEGION, phase, shellOf, still } from './legionHelpers';
import { rt, sigFixture } from './sigHelpers';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const live = contentFor({ signatures: 0 });

/** The Longbowman's arrow as an arc with a splash of `r` lu (a Cretan Archer's shot is an arc with r 35). */
const arcSplash = (r: number) => (u: UnitDef): UnitDef => ({
  ...u,
  attacks: u.attacks.map((a) => ({ ...a, projectile: { speed: 400, arc: true, visualId: 'proj.arrow' }, splashRadius: r })),
});

/** Walking legionaries (and a still Training Dummy as a blocker). */
const LEG = sigFixture({ add: [LEGION], units: { training_dummy: still } });
/** Legionaries that stand where they are put (speed 0), for the phase tests. */
const STILL = sigFixture({ add: [still(LEGION)], units: { training_dummy: still } });
/** Still legionaries with a card resist (25% from range ≥ 100) and a Cover troop: the factor test. */
const RESIST = sigFixture({
  add: [{ ...still(LEGION), abilities: [...LEGION.abilities, { kind: 'resist', minSourceRange: 100, bp: 2500 }] }],
  units: {
    training_dummy: still,
    bonker: (u) => ({ ...u, speed: 0, abilities: [{ kind: 'cover', behindLu: 60, bp: 2500, stops: ['blunt', 'pierce', 'slash'] }] }),
  },
});
const ARC35 = sigFixture({ add: [still(LEGION)], units: { longbowman: arcSplash(35) } });
const ARC50 = sigFixture({ add: [still(LEGION)], units: { longbowman: arcSplash(50) } });

/** Two linked legionaries (side 0, p 320 and 300) and a Longbowman whose arrows reach the front one (176 lu, edge). */
function underFire(content = STILL): { sim: Sim; a: number; b: number; bow: number } {
  const sim = arena({ content });
  const a = devSpawn(sim, 0, 'legion', { p: 320 }).id;
  const b = devSpawn(sim, 0, 'legion', { p: 300 }).id;
  const bow = devSpawn(sim, 1, 'longbowman', { p: L - 520 }).id;
  return { sim, a, b, bow };
}

/** Steps until the tick `t` has run; returns the events. */
function stepTo(sim: Sim, t: number): SimEvent[] {
  return stepN(sim, t - sim.state.tick);
}

/**
 * The hit one shot of `card`'s first attack (the Longbowman's: 2,400 centi) would do to unit `target`, from 250 lu
 * ahead of it unless `fromLu` (world x) says otherwise; `patch` changes the attack, `imp` the impact.
 */
function shot(sim: Sim, card: string, target: number, o: { fromLu?: number; patch?: Partial<AttackRules>; dmg?: number; power?: boolean; turret?: boolean } = {}): UnitHit {
  const ctx = simCtx(sim);
  const a0 = ctx.rules.units[card]?.attacks[0] as AttackRules;
  const a: AttackRules = { ...a0, ...o.patch };
  const t = rt(sim, target);
  const imp = makeImpact(t.side === 0 ? 1 : 0, 9999, card);
  imp.atk = a;
  imp.dmg = o.dmg ?? a.damage * 100;
  imp.srcRange = a.range;
  imp.dmgType = a.dmgType;
  imp.area = a.area;
  imp.radius = a.radius;
  imp.targetId = t.id;
  imp.power = o.power === true;
  imp.turret = o.turret === true;
  imp.srcX = o.fromLu !== undefined ? o.fromLu * 1000 : t.x + (t.side === 0 ? 250000 : -250000);
  return unitDamage(ctx, imp, t, true);
}

describe('the testudo is inert without its ability (A18.17.13)', () => {
  it('only the drop-1 Legion carries it; live and fixture units never create the state', () => {
    for (const c of [live, fixture]) expect(rulesFor(c).unitList.some((r) => r.sig?.testudo)).toBe(false);
    const d1 = rulesFor(contentFor({ signatures: 1 })).unitList.filter((r) => r.sig?.testudo).map((r) => r.id);
    expect(d1).toEqual(['legion']);
    const sim = arena();
    const u = devSpawn(sim, 0, 'bonker', { p: 300 }).id;
    devSpawn(sim, 1, 'longbowman', { p: L - 500 });
    const ev = stepN(sim, 40);
    expect(rt(sim, u).testudo).toBeUndefined();
    expect(ofKind(ev, 'testudo')).toHaveLength(0);
    expect(sim.observe(0).units.every((x) => x.testudo === undefined)).toBe(true);
  });

  it('the drop-1 Legion compiles to the A18.17.6 numbers in runtime units', () => {
    const r = rulesFor(contentFor({ signatures: 1 })).units.legion;
    expect(r?.sig?.testudo).toEqual({
      bp: 7000,
      stops: 1 | 2 | 4,
      maxSplash: 35000,
      paceBp: 5000,
      link: 40000,
      open: 50000,
      closeTicks: 8,
      openTicks: 6,
      quietTicks: 30,
      relockTicks: 40,
    });
  });
});

describe('closing (A18.17.6)', () => {
  it('a shot its shields stop, aimed at a linked legionary, closes the group: 0.4 s closing, then closed', () => {
    const { sim, a, b, bow } = underFire();
    const ev = stepTo(sim, 20);
    // The arrow in flight (fired at tick 15) keeps the group aimed at once the windup is over
    expect(ofKind(ev, 'projectileFired')[0]?.tick).toBe(15);
    expect(rt(sim, b).testudo?.aimedTick).toBe(20);
    ev.push(...stepTo(sim, 30));
    // The bow's windup on the front legionary (tick 1) closes both: linked within 40 lu
    expect(ofKind(ev, 'attackStarted').find((e) => e.id === bow)).toEqual(expect.objectContaining({ tick: 1, targetId: a }));
    expect(shellOf(ev, a)).toEqual([
      [1, 'closing'],
      [9, 'closed'],
    ]);
    expect(shellOf(ev, b)).toEqual([
      [1, 'closing'],
      [9, 'closed'],
    ]);
    expect(ofKind(ev, 'formed')).toEqual([expect.objectContaining({ tick: 1, side: 0, kind: 'testudo', ids: [a, b] })]);
    // The arrow lands on the closed shell: ×0.30, glancing off it
    const hit = ofKind(ev, 'hit').find((h) => h.targetId === a && h.sourceId === bow);
    expect(hit?.damage).toBe(720);
    expect(ofKind(ev, 'glanced')).toEqual([expect.objectContaining({ id: a, by: a, sourceId: bow, kind: 'testudo', tick: hit?.tick })]);
    expect(rt(sim, a).testudo).toEqual(expect.objectContaining({ phase: 'closed', since: 9 }));
  });

  it('one legionary alone never closes, nor do two more than 40 lu apart', () => {
    const sim = arena({ content: STILL });
    const a = devSpawn(sim, 0, 'legion', { p: 320 }).id;
    const bow = devSpawn(sim, 1, 'longbowman', { p: L - 520 }).id;
    const ev = stepTo(sim, 40);
    expect(ofKind(ev, 'testudo')).toHaveLength(0);
    expect(ofKind(ev, 'hit').find((h) => h.targetId === a && h.sourceId === bow)?.damage).toBe(2400);
    const sim2 = arena({ content: STILL });
    devSpawn(sim2, 0, 'legion', { p: 320 });
    devSpawn(sim2, 0, 'legion', { p: 279 });
    devSpawn(sim2, 1, 'longbowman', { p: L - 520 });
    expect(ofKind(stepTo(sim2, 40), 'testudo')).toHaveLength(0);
  });

  it('an enemy ground troop within 50 lu (edge) keeps that legionary open; the linked one beyond it closes', () => {
    // A still dummy 50 lu (edge) ahead of the front legionary: it stays open; the one behind (70 lu) closes
    const { sim, a, b } = underFire();
    devSpawn(sim, 1, 'training_dummy', { p: L - 394 });
    const ev = stepTo(sim, 12);
    expect(shellOf(ev, a)).toEqual([]);
    expect(shellOf(ev, b)).toEqual([
      [1, 'closing'],
      [9, 'closed'],
    ]);
    expect(ofKind(ev, 'formed')).toEqual([expect.objectContaining({ ids: [b] })]);
    // 51 lu: both close
    const s2 = underFire();
    devSpawn(s2.sim, 1, 'training_dummy', { p: L - 395 });
    expect(shellOf(stepTo(s2.sim, 2), s2.a)).toEqual([[1, 'closing']]);
  });

  it('Fall back keeps it open', () => {
    const { sim } = underFire();
    simCtx(sim).s.sides[0].stance = 'fallback';
    expect(ofKind(stepTo(sim, 40), 'testudo')).toHaveLength(0);
  });

  it('a turret projectile in flight closes it', () => {
    const sim = arena({ content: STILL });
    const a = devSpawn(sim, 0, 'legion', { p: 1650 }).id;
    devSpawn(sim, 0, 'legion', { p: 1630 });
    devPlaceTurret(sim, 1, 0, 'crossbow_nest');
    const ev = stepTo(sim, 2);
    expect(ofKind(ev, 'turretFired')[0]).toEqual(expect.objectContaining({ tick: 1, targetId: a }));
    expect(shellOf(ev, a)).toEqual([[1, 'closing']]);
  });

  it("a field tower's shot closes it", () => {
    const sim = arena({ content: STILL });
    // The tower on side 1's pad at p 300 (world x 1,700); the legionaries 122 lu (edge) in front of it
    devPlaceFort(sim, 1, 'sling_perch', { pad: 2, done: true });
    const a = devSpawn(sim, 0, 'legion', { p: 1550 }).id;
    devSpawn(sim, 0, 'legion', { p: 1530 });
    const ev = stepTo(sim, 2);
    expect(ofKind(ev, 'projectileFired').length).toBeGreaterThan(0);
    expect(shellOf(ev, a)).toEqual([[1, 'closing']]);
  });

  it('the roof: an arc with a splash up to 35 lu closes it and is covered; a 50 lu splash neither', () => {
    const s35 = underFire(ARC35);
    const ev35 = stepTo(s35.sim, 40);
    expect(shellOf(ev35, s35.a)[0]).toEqual([1, 'closing']);
    const hit35 = ofKind(ev35, 'hit').find((h) => h.targetId === s35.a);
    expect(hit35?.damage).toBe(720);
    const s50 = underFire(ARC50);
    const ev50 = stepTo(s50.sim, 40);
    expect(ofKind(ev50, 'testudo')).toHaveLength(0);
    expect(ofKind(ev50, 'hit').find((h) => h.targetId === s50.a)?.damage).toBe(2400);
  });

  it("which shots the shields stop: the coverage rule with the roof, on the attack as on its impact", () => {
    const t = rulesFor(contentFor({ signatures: 1 })).units.legion?.sig?.testudo;
    expect(t).toBeTruthy();
    if (!t) return;
    const d1 = rulesFor(contentFor({ signatures: 1 }));
    const atk = (id: string): AttackRules => (d1.units[id]?.attacks[0] ?? d1.turrets[id]?.attack) as AttackRules;
    // Stopped: arrows, javelins, sling stones, bolts, nets; the Cretan Archer's arc (splash 35)
    for (const id of ['archer_tower', 'javelineer', 'cretan_archer', 'polybolos', 'net_caster', 'rhodian_slingers']) expect(roofStops(atk(id), t)).toBe(true);
    // Passed: the Scorpion's siege bolt (`coverPass`), the Onager's boulder (blast, splash 50), lasers (Sun Mirror,
    // Gorgon Bust), melee
    for (const id of ['scorpion', 'onager', 'sun_mirror', 'gorgon_bust', 'hoplite']) expect(roofStops(atk(id), t)).toBe(false);
    // The attack test agrees with the impact test (`coverable` with the roof, and the stopped types) on every attack
    const all: AttackRules[] = [...d1.unitList.flatMap((r) => r.attacks), ...d1.turretList.map((r) => r.attack)];
    for (const a of all) {
      const imp = makeImpact(1, 1, 'x');
      imp.atk = a;
      imp.srcRange = a.range;
      imp.area = a.area;
      imp.radius = a.radius;
      imp.dmgType = a.dmgType;
      const byImpact = coverable(imp, true, t.maxSplash) && (t.stops & DMG_BIT[a.dmgType]) !== 0;
      expect(roofStops(a, t)).toBe(byImpact);
    }
  });
});

describe('closed (A18.17.6)', () => {
  it('covered shots take ×0.30 in place of step 4 and Mail: nothing else stacks on it (item 45 static check)', () => {
    const sim = arena({ content: RESIST });
    // A Cover troop in front, a guard aura, Mail and the card's own resist: the open legionary takes the largest of them
    devSpawn(sim, 0, 'bonker', { p: 340 });
    const a = devSpawn(sim, 0, 'legion', { p: 320 }).id;
    devSpawn(sim, 0, 'legion', { p: 300 });
    stepN(sim, 1);
    const u = rt(sim, a);
    u.mail = 300;
    u.auraGuardBp = 1000;
    // Open: the largest reduction (25%), then Mail down to the −35% floor: 2,400 × 0.75 = 1,800; 1,800 − 300 < 1,560
    expect(shot(sim, 'longbowman', a).dmg).toBe(1560);
    if (u.testudo) u.testudo.phase = 'closed';
    const h = shot(sim, 'longbowman', a);
    expect(h.dmg).toBe(720);
    expect(h.glance?.id).toBe(a);
    // Mark (+20%) and the Siege turret factor (×0.5) still apply after it
    u.statuses.push({ kind: 'mark', magnitudeBp: 2000, untilTick: 1000, amount: 0, frozen: false, sourceId: 0 });
    expect(shot(sim, 'longbowman', a).dmg).toBe(864);
    u.statuses.length = 0;
    simCtx(sim).s.phase = 'siege';
    expect(shot(sim, 'longbowman', a, { turret: true }).dmg).toBe(360);
  });

  it('every covered hit deals at least 1 HP (item 45 static check)', () => {
    const { sim, a } = underFire();
    stepTo(sim, 9);
    expect(phase(sim, a)).toBe('closed');
    expect(shot(sim, 'longbowman', a, { dmg: 100 }).dmg).toBe(100);
    expect(shot(sim, 'longbowman', a, { dmg: 300 }).dmg).toBe(100);
    expect(shot(sim, 'longbowman', a, { dmg: 400 }).dmg).toBe(120);
  });

  it('closing, opening and open take the normal pipeline; so do uncovered hits on a closed shell', () => {
    const { sim, a } = underFire();
    stepTo(sim, 1);
    expect(phase(sim, a)).toBe('closing');
    expect(shot(sim, 'longbowman', a).dmg).toBe(2400);
    stepTo(sim, 9);
    expect(phase(sim, a)).toBe('closed');
    expect(shot(sim, 'longbowman', a).dmg).toBe(720);
    // melee, a blast, a power, `coverPass`, Shatter, a shot from behind, types the shields do not stop
    expect(shot(sim, 'bonker', a).dmg).toBe(2000);
    expect(shot(sim, 'longbowman', a, { patch: { area: 'splash', radius: 50000, dmgType: 'blast' } }).dmg).toBe(2400);
    expect(shot(sim, 'longbowman', a, { power: true }).dmg).toBe(2400);
    expect(shot(sim, 'longbowman', a, { patch: { coverPass: true } }).dmg).toBe(2400);
    expect(shot(sim, 'longbowman', a, { patch: { shatter: true } }).dmg).toBe(2400);
    expect(shot(sim, 'longbowman', a, { fromLu: 100 }).dmg).toBe(2400);
    expect(shot(sim, 'longbowman', a, { patch: { dmgType: 'bullet' } }).dmg).toBe(2400);
    expect(shot(sim, 'longbowman', a, { patch: { dmgType: 'laser' } }).dmg).toBe(2400);
    const u = rt(sim, a);
    if (u.testudo) u.testudo.phase = 'opening';
    expect(shot(sim, 'longbowman', a).dmg).toBe(2400);
  });

  it('half pace while closing or closed (after the slows, before the Siege march), standing while opening', () => {
    const sim = arena({ content: LEG });
    const id = devSpawn(sim, 0, 'legion', { p: 300 }).id;
    const ctx = simCtx(sim);
    const u = rt(sim, id);
    const r = unitRules(ctx, u);
    const v = unitSpeed(ctx, u, r);
    expect(v).toBe(r.speed);
    const set = (p: TestudoPhase): number => {
      if (u.testudo) u.testudo.phase = p;
      return unitSpeed(ctx, u, r);
    };
    expect(set('closing')).toBe(Math.trunc(v / 2));
    expect(set('closed')).toBe(Math.trunc(v / 2));
    expect(set('opening')).toBe(0);
    expect(set('open')).toBe(v);
    u.statuses.push({ kind: 'slow', magnitudeBp: 3000, untilTick: 1000, amount: 0, frozen: false, sourceId: 0 });
    const slowed = Math.trunc((v * 7000) / BP);
    expect(set('closed')).toBe(Math.trunc(slowed / 2));
    ctx.s.phase = 'siege';
    expect(set('closed')).toBe(Math.trunc((Math.trunc(slowed / 2) * 12000) / BP));
  });

  it('a legionary starts no attack while its shell closes, stands closed or opens (item 45 static check)', () => {
    const { sim, a, b } = underFire();
    const ev = stepTo(sim, 20);
    // A still enemy stands right at the front of the closed shell: in reach of the front legionary, within 50 lu of both
    devSpawn(sim, 1, 'training_dummy', { p: L - 344 });
    ev.push(...stepTo(sim, 60));
    for (const id of [a, b]) {
      expect(shellOf(ev, id)).toEqual([
        [1, 'closing'],
        [9, 'closed'],
        [21, 'opening'],
        [27, 'open'],
      ]);
      expect(ofKind(ev, 'attackStarted').every((e) => e.id !== id || e.tick > 27)).toBe(true);
    }
    // The front legionary had its target in reach from tick 21: its first swing comes once the shell is open
    expect(ofKind(ev, 'attackStarted').find((e) => e.id === a)?.tick).toBe(28);
  });
});

describe('opening (A18.17.6)', () => {
  it('no covered shot aimed at the group for 1.5 s opens it: 0.3 s standing, then open, then no closing for 2 s', () => {
    const { sim, a, b, bow } = underFire();
    stepTo(sim, 30);
    expect(rt(sim, a).testudo?.aimedTick).toBe(30);
    // The bow falls: nothing is aimed at the shell from tick 31
    rt(sim, bow).hp = 0;
    const ev = stepTo(sim, 70);
    for (const id of [a, b]) {
      expect(shellOf(ev, id)).toEqual([
        [60, 'opening'],
        [66, 'open'],
      ]);
      expect(rt(sim, id).testudo).toEqual({ phase: 'open', since: 66, aimedTick: 30, relockTick: 106 });
    }
    expect(ofKind(ev, 'unformed')).toEqual([expect.objectContaining({ tick: 60, side: 0, kind: 'testudo', ids: [a, b] })]);
    // A new bow aims at once: no closing before the relock wait ends, then the shell closes again
    devSpawn(sim, 1, 'longbowman', { p: L - 520 });
    const ev2 = stepTo(sim, 140);
    const again = shellOf(ev2, a);
    expect(again[0]?.[1]).toBe('closing');
    expect(again[0]?.[0]).toBeGreaterThanOrEqual(106);
    expect(again[0]?.[0]).toBeLessThan(130);
  });

  it('an enemy within 50 lu opens it, once it has held its phase 6 ticks', () => {
    const { sim, a } = underFire();
    stepTo(sim, 10);
    expect(phase(sim, a)).toBe('closed');
    // Closed since tick 9: the enemy arrives at tick 11; the rules wait until the shell has held 6 ticks (tick 15)
    devSpawn(sim, 1, 'training_dummy', { p: L - 380 });
    const ev = stepTo(sim, 30);
    expect(shellOf(ev, a)).toEqual([
      [15, 'opening'],
      [21, 'open'],
    ]);
    expect(SHELL_DWELL_TICKS).toBe(6);
  });

  it('alone opens it: the last of its group cannot stay closed', () => {
    const { sim, a, b } = underFire();
    stepTo(sim, 12);
    rt(sim, b).hp = 0;
    const ev = stepTo(sim, 30);
    expect(shellOf(ev, a)).toEqual([
      [15, 'opening'],
      [21, 'open'],
    ]);
    // The shell is renamed when its partner falls, then breaks
    expect(ofKind(ev, 'formed')).toEqual([expect.objectContaining({ tick: 13, ids: [a] })]);
    expect(ofKind(ev, 'unformed')).toEqual([expect.objectContaining({ tick: 13, ids: [b] }), expect.objectContaining({ tick: 15, ids: [a] })]);
  });

  it('Fall back opens it', () => {
    const { sim, a } = underFire();
    stepTo(sim, 20);
    simCtx(sim).s.sides[0].stance = 'fallback';
    expect(shellOf(stepTo(sim, 30), a)).toEqual([
      [21, 'opening'],
      [27, 'open'],
    ]);
  });

  it('something in reach opens it: in Siege the shell walks to the gate under turret fire and opens to hit the base', () => {
    const sim = arena({ content: LEG });
    const a = devSpawn(sim, 0, 'legion', { p: 1650 }).id;
    devSpawn(sim, 0, 'legion', { p: 1630 });
    devPlaceTurret(sim, 1, 0, 'crossbow_nest');
    simCtx(sim).s.phase = 'siege';
    const ev = stepTo(sim, 400);
    const shell = shellOf(ev, a);
    expect(shell.slice(0, 2)).toEqual([
      [1, 'closing'],
      [9, 'closed'],
    ]);
    // Turret damage in Siege: ×0.30 on the closed shell, then ×0.5 (4,000 → 600)
    const covered = ofKind(ev, 'glanced').filter((g) => g.id === a);
    expect(covered.length).toBeGreaterThan(0);
    const hit = ofKind(ev, 'hit').find((h) => h.targetId === a && h.tick === covered[0]?.tick);
    expect(hit?.damage).toBe(600);
    // At the gate the base comes in reach: the shell opens and the legionary strikes the base
    const opening = shell.find((s) => s[1] === 'opening');
    expect(opening).toBeDefined();
    const toBase = ofKind(ev, 'attackStarted').filter((e) => e.id === a && e.targetId === -1);
    expect(toBase.length).toBeGreaterThan(0);
    expect(toBase[0]?.tick).toBeGreaterThan((opening as [number, TestudoPhase])[0]);
    expect(ofKind(ev, 'baseDamaged').some((d) => d.sourceId === a)).toBe(true);
  });
});

describe('dropped (A18.17.6)', () => {
  it('a stun drops it open at once; it may not close again until 2 s after the stun ends', () => {
    const { sim, a, b } = underFire();
    stepTo(sim, 12);
    stun(sim, a, 20);
    // Dropped at once (between ticks, at tick 12); the stun ends at tick 32, the relock wait at 72
    expect(rt(sim, a).testudo).toEqual(expect.objectContaining({ phase: 'open', since: 12, relockTick: 72 }));
    const ev = stepTo(sim, 160);
    // Its partner, alone while it is stunned, opens once it has held closed 6 ticks
    expect(shellOf(ev, b).slice(0, 2)).toEqual([
      [15, 'opening'],
      [21, 'open'],
    ]);
    const again = shellOf(ev, a);
    expect(again[0]?.[1]).toBe('closing');
    expect(again[0]?.[0]).toBeGreaterThanOrEqual(72);
  });

  it('a knockback, a pull or a drag drops it open at once', () => {
    for (const k of [
      { dp: -30000, drag: false },
      { dp: 20000, drag: false },
      { dp: 30000, drag: true },
    ]) {
      const { sim, a } = underFire();
      stepTo(sim, 12);
      simCtx(sim).knocks.push({ id: a, ...k });
      const ev = stepTo(sim, 13);
      expect(ofKind(ev, 'knockback').map((e) => e.id)).toEqual([a]);
      expect(shellOf(ev, a)).toEqual([[13, 'open']]);
      expect(rt(sim, a).testudo?.relockTick).toBe(53);
    }
  });

  it('a scaffold completing on top of it pushes it out like a knockback: the shell drops', () => {
    const { sim, a } = underFire();
    stepTo(sim, 12);
    // A side-1 wall whose scaffold completes on the next tick, its centre 10 lu ahead of the legionary's
    const ctx = simCtx(sim);
    const wall = devPlaceFort(sim, 1, 'palisade', { p: L - 330 });
    const f = ctx.s.units.find((u) => u.id === wall)?.fort;
    if (f) f.doneTick = 13;
    const ev = stepTo(sim, 13);
    expect(ofKind(ev, 'knockback').map((e) => e.id)).toContain(a);
    expect(shellOf(ev, a)).toEqual([[13, 'open']]);
  });
});

describe('events and observation (A18.17.6)', () => {
  it('the phase and the formation are public; formed and unformed follow each shell, front first', () => {
    const { sim, a, b } = underFire();
    stepTo(sim, 1);
    for (const side of [0, 1] as const) {
      const seen = sim.observe(side).units.find((u) => u.id === a);
      expect(seen).toEqual(expect.objectContaining({ testudo: 'closing', formation: 'testudo' }));
    }
    stepTo(sim, 10);
    expect(sim.observe(1).units.find((u) => u.id === b)).toEqual(expect.objectContaining({ testudo: 'closed', formation: 'testudo' }));
    // An enemy near the front legionary only: it opens, its partner stays closed
    devSpawn(sim, 1, 'training_dummy', { p: L - 380 });
    const ev = stepTo(sim, 16);
    expect(shellOf(ev, a)).toEqual([[15, 'opening']]);
    expect(shellOf(ev, b)).toEqual([]);
    expect(ofKind(ev, 'formed')).toEqual([expect.objectContaining({ tick: 15, ids: [b] })]);
    expect(ofKind(ev, 'unformed')).toEqual([expect.objectContaining({ tick: 15, ids: [a] })]);
    const seenA = sim.observe(0).units.find((u) => u.id === a);
    expect(seenA?.testudo).toBe('opening');
    expect(seenA?.formation).toBeUndefined();
  });
});

describe('the hash (A18.17.13)', () => {
  it("a legionary's shell is hashed (on legionaries only: goldens 01-17 keep their hashes)", () => {
    const one = underFire();
    const two = underFire();
    stepTo(one.sim, 5);
    stepTo(two.sim, 5);
    const h1 = hashState(simCtx(one.sim).s);
    expect(hashState(simCtx(two.sim).s)).toBe(h1);
    const ts = rt(two.sim, two.a).testudo;
    if (ts) ts.relockTick += 1;
    expect(hashState(simCtx(two.sim).s)).not.toBe(h1);
  });
});

const D1 = contentFor({ signatures: 1 });

/**
 * A Bronze lane on drop-1 content: a Legion squad every 8 s marches from own p `legP` into Javelineers and Cretan
 * Archers (a 35 lu arc), melee (Hoplites shove, War Chariots charge) and, near side 1's gate, an Archer Tower, a Gorgon
 * Bust (its gaze stuns) and a Pyrgos Tower (a field tower).
 */
function legionBattle(legP: number, ticks: number): { ev: SimEvent[]; legs: Set<number>; hashes: number[] } {
  const sim = arena({ content: D1 });
  devPlaceTurret(sim, 1, 0, 'archer_tower');
  devPlaceTurret(sim, 1, 1, 'gorgon_bust');
  devPlaceFort(sim, 1, 'pyrgos_tower', { pad: 2, done: true });
  const legs = new Set<number>();
  const ev: SimEvent[] = [];
  for (let t = 0; t < ticks; t += 1) {
    if (t % 160 === 0) for (let i = 0; i < 4; i += 1) legs.add(devSpawn(sim, 0, 'legion', { p: legP }).id);
    if (t % 120 === 0) devSpawn(sim, 1, 'javelineer');
    if (t % 240 === 60) devSpawn(sim, 1, 'cretan_archer');
    if (t % 300 === 150) devSpawn(sim, 1, 'hoplite');
    if (t % 450 === 250) devSpawn(sim, 1, 'war_chariot');
    ev.push(...sim.step([]));
  }
  return { ev, legs, hashes: [...sim.state.hashes] };
}

/** What one battle's event stream shows of the shells; fails on any breach of item 45's static checks. */
function staticChecks(ev: readonly SimEvent[], legs: ReadonlySet<number>): Record<'closing' | 'closed' | 'opening' | 'open' | 'drops' | 'covered' | 'swings', number> {
  const dropAt = new Set<string>();
  for (const e of ev) {
    if ((e.e === 'statusApplied' && e.kind === 'stun') || e.e === 'knockback') dropAt.add(`${e.id}@${e.tick}`);
  }
  const last = new Map<number, number>();
  const now = new Map<number, TestudoPhase>();
  const seen = { closing: 0, closed: 0, opening: 0, open: 0, drops: 0, covered: 0, swings: 0 };
  let prev: SimEvent | null = null;
  for (const e of ev) {
    if (e.e === 'testudo') {
      expect(legs.has(e.id)).toBe(true);
      // A drop (a stun or a displacement on that tick) is at once; every other change waits 6 ticks
      const drop = e.phase === 'open' && dropAt.has(`${e.id}@${e.tick}`);
      const t0 = last.get(e.id);
      if (t0 !== undefined && !drop) expect(e.tick - t0).toBeGreaterThanOrEqual(SHELL_DWELL_TICKS);
      if (drop) seen.drops += 1;
      else seen[e.phase] += 1;
      last.set(e.id, e.tick);
      now.set(e.id, e.phase);
    } else if (e.e === 'attackStarted' && legs.has(e.id)) {
      // A legionary in its shell never starts an attack
      expect(now.get(e.id) ?? 'open').toBe('open');
      seen.swings += 1;
    } else if (e.e === 'glanced' && e.kind === 'testudo') {
      expect(e.by).toBe(e.id);
      expect(now.get(e.id)).toBe('closed');
      // Every covered hit deals at least 1 HP (the hit it glanced is the event before it: the damage, then the glance)
      if (prev?.e === 'hit' && prev.targetId === e.id && prev.sourceId === e.sourceId) {
        expect(prev.damage).toBeGreaterThanOrEqual(100);
        seen.covered += 1;
      }
    }
    prev = e;
  }
  return seen;
}

describe("item 45's static checks in battle (5.6)", () => {
  it('a unit changes phase at most once per 6 ticks (a drop is at once), a legionary in its shell never starts an attack, every covered hit deals at least 1 HP', () => {
    const mid = legionBattle(20, 3000);
    const gate = legionBattle(1450, 3000);
    const a = staticChecks(mid.ev, mid.legs);
    const b = staticChecks(gate.ev, gate.legs);
    // Together the two battles play every phase, drops by stuns and knockbacks, and covered hits
    expect(a.closing + b.closing).toBeGreaterThan(40);
    expect(a.closed + b.closed).toBeGreaterThan(30);
    expect(a.opening + b.opening).toBeGreaterThan(30);
    expect(a.open + b.open).toBeGreaterThan(30);
    expect(a.drops + b.drops).toBeGreaterThan(0);
    expect(a.covered + b.covered).toBeGreaterThan(10);
    expect(a.swings + b.swings).toBeGreaterThan(300);
    // Deterministic: the same battle hashes the same
    expect(legionBattle(1450, 3000).hashes).toEqual(gate.hashes);
  }, 60000);
});
