/**
 * The formation bonuses in a fight (DESIGN A18.17.5): the Phalanx's spear hits 25% harder, a Pack swings 15% faster,
 * and a Wedge's charge hit also hits the enemy directly behind its target for half the hit and knocks back 20 lu
 * further. Memberships are in `signatures.formations.test.ts` and `signatures.momentum.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import type { SimEvent, UnitDef } from '@/contracts';
import { devSpawn, stepN } from '../debug';
import { FORM_PACK, FORM_PHALANX, FORM_WEDGE } from '../sigRules';
import { arena, ofKind } from './helpers';
import { LINKS, rt, sigFixture } from './sigHelpers';

const still = (u: UnitDef): UnitDef => ({ ...u, speed: 0, hp: 100000 });
const role = (r: UnitDef['formation'], o: Partial<UnitDef> = {}) => (u: UnitDef): UnitDef => ({ ...u, ...o, formation: r });
const momentum = (u: UnitDef): UnitDef => ({
  ...u,
  hp: 5000,
  formation: 'charger',
  abilities: [{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 }],
});

const FORM = sigFixture({
  units: {
    footman: role('shove', { speed: 0, hp: 100000 }),
    spear_hunter: role('reach', { speed: 0, hp: 100000 }),
    sabertooth: role('beast', { speed: 0, hp: 100000, abilities: [] }),
    tuskback: momentum,
    training_dummy: still,
    bonker: (u: UnitDef): UnitDef => ({ ...u, speed: 0, hp: 100000, abilities: [{ kind: 'brace' }] }),
  },
  links: LINKS,
});
const NO_WEDGE = sigFixture({ units: { tuskback: momentum, training_dummy: still }, links: { ...LINKS, wedge: undefined } });

const hitsBy = (ev: readonly SimEvent[], id: number) => ofKind(ev, 'hit').filter((h) => h.sourceId === id);

describe('Phalanx: the spear hits harder (A18.17.5)', () => {
  it('a spear linked behind a shove troop deals +25%; alone it deals its card damage', () => {
    const spearHit = (withFront: boolean): number => {
      const sim = arena({ content: FORM });
      if (withFront) devSpawn(sim, 0, 'footman', { p: 300 });
      const spear = devSpawn(sim, 0, 'spear_hunter', { p: 270 }).id;
      // a foe in contact with the front, 30 lu ahead of the spear (inside its 60 lu reach)
      devSpawn(sim, 1, 'training_dummy', { p: 2000 - 324 });
      const ev = stepN(sim, 60);
      if (withFront) expect(rt(sim, spear).form).toBe(FORM_PHALANX);
      return hitsBy(ev, spear)[0]?.damage ?? 0;
    };
    // 26 × 0.75 against a light foe (the melee Anti-heavy mods) = 19.5; in the Phalanx +25%: 24.37
    expect(spearHit(false)).toBe(1950);
    expect(spearHit(true)).toBe(2437);
  });
});

describe('Pack: beasts swing faster (A18.17.5)', () => {
  it('a pack member swings every 14 ticks (800 ms at +15%), a lone beast every 16', () => {
    const interval = (pack: boolean): number => {
      const sim = arena({ content: FORM });
      const lead = devSpawn(sim, 0, 'sabertooth', { p: 300 }).id;
      if (pack) for (const p of [270, 240]) devSpawn(sim, 0, 'sabertooth', { p });
      devSpawn(sim, 1, 'training_dummy', { p: 2000 - 324 });
      const ev = stepN(sim, 80);
      if (pack) expect(rt(sim, lead).form).toBe(FORM_PACK);
      const t = ofKind(ev, 'attackStarted').filter((a) => a.id === lead).map((a) => a.tick);
      return (t[2] ?? 0) - (t[1] ?? 0);
    };
    expect(interval(false)).toBe(16);
    expect(interval(true)).toBe(14);
  });
});

describe('Wedge: the charge carries through (A18.17.5)', () => {
  /** Two linked Tuskbacks (or one) charging into a file of foes: a front one, one 30 lu behind it, one 100 lu behind. */
  function charge(content = FORM, pair = true, behindCard = 'training_dummy') {
    const sim = arena({ content });
    const lead = devSpawn(sim, 0, 'tuskback', { p: 130 }).id;
    if (pair) devSpawn(sim, 0, 'tuskback', { p: 100 });
    const front = devSpawn(sim, 1, 'training_dummy', { p: 2000 - 600 }).id;
    const behind = devSpawn(sim, 1, behindCard, { p: 2000 - 630 }).id;
    const far = devSpawn(sim, 1, 'training_dummy', { p: 2000 - 700 }).id;
    let swing: (SimEvent & { e: 'attackStarted' }) | undefined;
    const ev: SimEvent[] = [];
    for (let i = 0; i < 200 && !swing; i += 1) {
      const step = sim.step([]);
      ev.push(...step);
      swing = ofKind(step, 'attackStarted').find((a) => a.id === lead);
    }
    const startForm = rt(sim, lead).form;
    const wedgeSwing = rt(sim, lead).attacks[0]?.wedgeSwing === true;
    ev.push(...stepN(sim, 20));
    const landed = hitsBy(ev, lead)[0];
    const at = (landed?.tick ?? -1) as number;
    const hitOn = (id: number) => ofKind(ev, 'hit').find((h) => h.sourceId === lead && h.targetId === id && h.tick === at)?.damage ?? 0;
    const kb = ofKind(ev, 'knockback').find((k) => k.id === front && k.tick === at);
    return { swing, startForm, wedgeSwing, front: hitOn(front), behind: hitOn(behind), far: hitOn(far), kb: kb ? Math.abs(kb.toX - kb.fromX) : 0 };
  }

  it('in a wedge: the charge hit (×2) also deals half of it to the foe right behind, and knocks back 20 lu further', () => {
    const r = charge();
    expect(r.swing?.charge).toBe(true);
    expect(r.startForm).toBe(FORM_WEDGE);
    expect(r.wedgeSwing).toBe(true);
    expect(r.front).toBe(8400);
    expect(r.behind).toBe(4200);
    expect(r.far).toBe(0);
    expect(r.kb).toBe(50000);
  });

  it('a braced foe behind ignores the charge multiplier: half the base hit', () => {
    expect(charge(FORM, true, 'bonker').behind).toBe(2100);
  });

  it('a lone charger: today’s charge, no second target, 30 lu', () => {
    const r = charge(FORM, false);
    expect(r.swing?.charge).toBe(true);
    expect(r.wedgeSwing).toBe(false);
    expect(r.front).toBe(8400);
    expect(r.behind).toBe(0);
    expect(r.kb).toBe(30000);
  });

  it('off without the Wedge rule', () => {
    const r = charge(NO_WEDGE);
    expect(r.startForm).not.toBe(FORM_WEDGE);
    expect(r.behind).toBe(0);
    expect(r.kb).toBe(30000);
  });

  it('the wedge holds while its charge swing is pending, so the second charger swings in it too', () => {
    const sim = arena({ content: FORM });
    const lead = devSpawn(sim, 0, 'tuskback', { p: 130 }).id;
    const second = devSpawn(sim, 0, 'tuskback', { p: 100 }).id;
    devSpawn(sim, 1, 'training_dummy', { p: 2000 - 600 });
    const ev = stepN(sim, 200);
    const firstSwings = [lead, second].map((id) => ofKind(ev, 'attackStarted').find((a) => a.id === id));
    expect(firstSwings.every((s) => s?.charge === true)).toBe(true);
    // the second started its charge swing while the lead's was still pending: both were wedge swings
    const unformed = ofKind(ev, 'unformed').find((u) => u.kind === 'wedge');
    expect(unformed).toBeDefined();
    expect((unformed?.tick ?? 0) > (firstSwings[1]?.tick ?? Infinity)).toBe(true);
  });
});
