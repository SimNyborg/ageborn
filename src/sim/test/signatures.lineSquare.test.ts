/**
 * The Firing Line and the Square (DESIGN A18.17.5), built in drop 1 and switched on in drop 2 (Fusilier, Carbineer;
 * drop 1's content has neither entry). Firing Line: 2+ linked shooting `line` troops of one card deal 20% more and
 * the front one kneels (20% less from straight shots of any type, the coverage rule). Square: 2+ linked `line` troops
 * of one card with an enemy charging or leaping troop within 160 lu brace (no first-hit or charge bonus, no
 * knockback), deal 50% more to chargers and leapers, fire half as often and walk at half pace, until 2 s after the
 * last threat. The Square comes first (priority Testudo, Square, Shield Wall, Phalanx, Firing Line, Wedge, Pack).
 */
import { describe, expect, it } from 'vitest';
import type { FormationLinkRules, Sim, SimEvent, UnitDef } from '@/contracts';
import { BP } from '@/core';
import { makeImpact, unitDamage, unitDamageBonusBp, type UnitHit } from '../damage';
import { devSpawn, simCtx, stepN } from '../debug';
import type { AttackRules } from '../rules';
import { glanceKind } from '../signatures';
import { FORM_LINE, FORM_NONE, FORM_SQUARE } from '../sigRules';
import { unitSpeed } from '../systems/movement';
import { unitRules } from '../units';
import { arena, ofKind } from './helpers';
import { LINKS, rt, sigFixture } from './sigHelpers';

const LINE_LINKS: FormationLinkRules = {
  ...LINKS,
  firingLine: { min: 2, damageBp: 2000, kneelBp: 2000 },
  square: { min: 2, triggerLu: 160, holdMs: 2000, vsChargeBp: 5000, fireRateBp: 5000, speedBp: 5000 },
};
const line = (o: Partial<UnitDef> = {}) => (u: UnitDef): UnitDef => ({ ...u, ...o, formation: 'line' });
const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0, hp: 100000 });
const momentum = (u: UnitDef): UnitDef => ({
  ...u,
  hp: 5000,
  formation: 'charger',
  abilities: [{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 }],
});

/** A quick Longbowman (one arrow per 0.6 s: 12 ticks, a 6-tick windup) so the Square's slower shots fall in its window. */
const quick = (u: UnitDef): UnitDef => ({ ...line({ speed: 0, hp: 100000 })(u), attacks: u.attacks.map((a) => ({ ...a, intervalMs: 600 })) });
const UNITS = {
  longbowman: quick,
  pebbler: line({ speed: 0, hp: 100000 }),
  training_dummy: still,
  tuskback: momentum,
};
const LINE = sigFixture({ units: UNITS, links: LINE_LINKS });
const NO_LINE = sigFixture({ units: UNITS, links: LINKS });

/** One straight shot of the Longbowman's first attack at `target` from 250 lu ahead of it (`patch` changes it). */
function shot(sim: Sim, target: number, patch: Partial<AttackRules> = {}): UnitHit {
  const ctx = simCtx(sim);
  const a: AttackRules = { ...(ctx.rules.units.longbowman?.attacks[0] as AttackRules), ...patch };
  const t = rt(sim, target);
  const imp = makeImpact(t.side === 0 ? 1 : 0, 9999, 'longbowman');
  imp.atk = a;
  imp.dmg = a.damage * 100;
  imp.srcRange = a.range;
  imp.dmgType = a.dmgType;
  imp.area = a.area;
  imp.radius = a.radius;
  imp.targetId = t.id;
  imp.srcX = t.x + (t.side === 0 ? 250000 : -250000);
  return unitDamage(ctx, imp, t, true);
}

/** Two Longbowmen at p 300 and 270 (still) and a sturdy foe 200 lu ahead of the front one, after `ticks`. */
function pair(content = LINE, ticks = 5) {
  const sim = arena({ content });
  const front = devSpawn(sim, 0, 'longbowman', { p: 300 }).id;
  const back = devSpawn(sim, 0, 'longbowman', { p: 270 }).id;
  devSpawn(sim, 1, 'training_dummy', { p: 2000 - 500 });
  const ev = stepN(sim, ticks);
  return { sim, front, back, ev };
}

describe('Firing Line (A18.17.5)', () => {
  it('two linked shooting troops of one card: +20% damage; the front kneels', () => {
    const { sim, front, back, ev } = pair();
    for (const id of [front, back]) expect(rt(sim, id).form).toBe(FORM_LINE);
    expect(ofKind(ev, 'formed')).toEqual([expect.objectContaining({ side: 0, kind: 'firingLine', ids: [front, back] })]);
    expect(unitDamageBonusBp(simCtx(sim), rt(sim, back))).toBe(2000);
    // the kneel: 20% less from straight shots of any type, on the front member only
    expect(shot(sim, front).dmg).toBe(1920);
    expect(shot(sim, front, { dmgType: 'bullet' }).dmg).toBe(1920);
    expect(shot(sim, front, { dmgType: 'laser' }).dmg).toBe(1920);
    const g = shot(sim, front).glance;
    expect(g?.id).toBe(front);
    expect(g ? glanceKind(g) : null).toBe('kneel');
    expect(shot(sim, back).dmg).toBe(2400);
    // arcs, splash, `coverPass` and melee pass the kneel
    expect(shot(sim, front, { arc: true }).dmg).toBe(2400);
    expect(shot(sim, front, { area: 'splash', radius: 30000 }).dmg).toBe(2400);
    expect(shot(sim, front, { coverPass: true }).dmg).toBe(2400);
    expect(shot(sim, front, { range: 16000, melee: true }).dmg).toBe(2400);
  });

  it('troops that are not shooting form no line', () => {
    const sim = arena({ content: LINE });
    const ids = [300, 270].map((p) => devSpawn(sim, 0, 'longbowman', { p }).id);
    stepN(sim, 5);
    for (const id of ids) expect(rt(sim, id).form).toBe(FORM_NONE);
  });

  it('two different line cards form no line, though both shoot', () => {
    const sim = arena({ content: LINE });
    const front = devSpawn(sim, 0, 'longbowman', { p: 300 }).id;
    const back = devSpawn(sim, 0, 'pebbler', { p: 270 }).id;
    devSpawn(sim, 1, 'training_dummy', { p: 2000 - 420 });
    const ev = stepN(sim, 5);
    expect(ofKind(ev, 'attackStarted').filter((a) => a.id === back).length).toBeGreaterThan(0);
    expect(rt(sim, front).form).toBe(FORM_NONE);
    expect(rt(sim, back).form).toBe(FORM_NONE);
  });

  it('off without the rule (drop 1 has no Firing Line entry)', () => {
    const { sim, front, ev } = pair(NO_LINE);
    expect(rt(sim, front).form).toBe(FORM_NONE);
    expect(ofKind(ev, 'formed')).toHaveLength(0);
    expect(shot(sim, front).dmg).toBe(2400);
  });
});

describe('Square (A18.17.5)', () => {
  /**
   * Two still Longbowmen at p 300 and 270 and a Momentum Tuskback of side 1 starting 450 lu from the front one: it
   * charges after 120 lu, comes within 160 lu (the Square forms) and strikes the front Longbowman.
   */
  function charge(content = LINE) {
    const sim = arena({ content });
    const front = devSpawn(sim, 0, 'longbowman', { p: 300 }).id;
    const back = devSpawn(sim, 0, 'longbowman', { p: 270 }).id;
    const tusk = devSpawn(sim, 1, 'tuskback', { p: 2000 - 750 }).id;
    const ev: SimEvent[] = [];
    const forms: number[] = [];
    for (let i = 0; i < 260; i += 1) {
      ev.push(...sim.step([]));
      forms.push(rt(sim, front).form);
    }
    return { sim, front, back, tusk, ev, forms };
  }

  it('an enemy charger within 160 lu turns the line into a Square', () => {
    const { front, back, ev } = charge();
    const sq = ofKind(ev, 'formed').find((f) => f.kind === 'square');
    expect(sq?.ids).toEqual([front, back]);
    // the charger was charging and within 160 lu (edge to edge) when it formed
    const on = ofKind(ev, 'charged').find((c) => c.on);
    expect(on && sq && on.tick < sq.tick).toBe(true);
  });

  it('Brace: the charge hit deals its plain damage and knocks nobody back', () => {
    const { front, tusk, ev } = charge();
    const swing = ofKind(ev, 'attackStarted').find((a) => a.id === tusk);
    expect(swing?.charge).toBe(true);
    const hit = ofKind(ev, 'hit').find((h) => h.sourceId === tusk && h.targetId === front);
    expect(hit?.damage).toBe(4200);
    expect(ofKind(ev, 'knockback').filter((k) => k.id === front)).toHaveLength(0);
  });

  it('half the fire rate in the Square, and 50% more against a charging foe', () => {
    const { front, back, tusk, ev } = charge();
    const sq = ofKind(ev, 'formed').find((f) => f.kind === 'square')?.tick ?? Infinity;
    const end = ofKind(ev, 'unformed').find((f) => f.kind === 'square')?.tick ?? Infinity;
    const shots = ofKind(ev, 'attackStarted').filter((a) => a.id === front);
    const inSquare = shots.filter((a) => a.tick >= sq && a.tick < end);
    const outside = shots.filter((a) => a.tick >= end);
    expect(inSquare.length).toBeGreaterThan(0);
    expect(outside.length).toBeGreaterThan(0);
    // 0.6 s × 2 = 24 ticks with a 50% windup of 12 in the Square; 6 outside it
    for (const a of inSquare) expect(a.windupTicks).toBe(12);
    for (const a of outside) expect(a.windupTicks).toBe(6);
    // an arrow released at the charging Tuskback from the Square: 24 × 1.5 (no hit is larger)
    const dmg = ofKind(ev, 'hit').filter((h) => h.targetId === tusk && (h.sourceId === front || h.sourceId === back)).map((h) => h.damage);
    expect(dmg).toContain(3600);
    expect(Math.max(...dmg)).toBe(3600);
  });

  it('it holds 2 s after the last threat, then the troops shoot as a Firing Line again', () => {
    const { tusk, ev, forms } = charge();
    const landed = ofKind(ev, 'hit').find((h) => h.sourceId === tusk)?.tick ?? -1;
    expect(landed).toBeGreaterThan(0);
    // the charge is over once its hit has landed; the Square holds 40 ticks (2 s) after the last tick it saw it
    const end = ofKind(ev, 'unformed').find((f) => f.kind === 'square')?.tick ?? -1;
    expect(end).toBe(landed + 41);
    expect(forms[end - 2]).toBe(FORM_SQUARE);
    expect(forms[end - 1]).toBe(FORM_LINE);
  });

  it('half pace while in the Square (after slows, before the Siege march)', () => {
    const sim = arena({ content: sigFixture({ units: { longbowman: line({ hp: 100000 }) }, links: LINE_LINKS }) });
    const u = rt(sim, devSpawn(sim, 0, 'longbowman', { p: 300 }).id);
    const ctx = simCtx(sim);
    const base = unitSpeed(ctx, u, unitRules(ctx, u));
    u.form = FORM_SQUARE;
    expect(unitSpeed(ctx, u, unitRules(ctx, u))).toBe(Math.trunc((base * 5000) / BP));
  });

  it('off without the rule: the charge hits ×2 and knocks back', () => {
    const { front, tusk, ev } = charge(NO_LINE);
    expect(ofKind(ev, 'formed').some((f) => f.kind === 'square')).toBe(false);
    expect(ofKind(ev, 'hit').find((h) => h.sourceId === tusk && h.targetId === front)?.damage).toBe(8400);
    expect(ofKind(ev, 'knockback').filter((k) => k.id === front)).toHaveLength(1);
  });

  it('the hold timer is state only on line troops that saw a threat', () => {
    const { sim, front, back, tusk } = charge();
    expect(rt(sim, front).squareUntil).toBeGreaterThan(0);
    expect(rt(sim, back).squareUntil).toBeGreaterThan(0);
    expect(rt(sim, tusk).squareUntil).toBeUndefined();
  });
});
