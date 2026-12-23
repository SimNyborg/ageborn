/**
 * The Firing Line and the Square on drop-2 content (DESIGN A18.17.5, A18.17.17): built in drop 1 and switched on in
 * drop 2 for the Fusilier and the Carbineer (`formation: 'line'`, `economy.formation.links.firingLine` and `square` at
 * drop 2's starting numbers). These play the cards' own numbers on a fixture copy: walking troops that reach their
 * range form a line and the front one kneels; a charging Cuirassier (Momentum, a `charger`) turns them into a Square.
 */
import { describe, expect, it } from 'vitest';
import type { FormationLinkRules, Sim, SimEvent, UnitDef } from '@/contracts';
import { devSpawn, simCtx, stepN } from '../debug';
import { FORM_LINE, FORM_NONE, FORM_SQUARE } from '../sigRules';
import { arena, ofKind } from './helpers';
import { LINKS, rt } from './sigHelpers';
import { post, sig2aFixture } from './signatures2aHelpers';

/** Drop 2's formation table (A18.17.17): drop 1's entries with the Firing Line and the Square switched on. */
const LINKS2: FormationLinkRules = {
  ...LINKS,
  firingLine: { min: 2, damageBp: 2000, kneelBp: 2000 },
  square: { min: 2, triggerLu: 160, holdMs: 2000, vsChargeBp: 5000, fireRateBp: 5000, speedBp: 5000 },
};

/** The live Carbineer's row (`src/content/raw/industrial.ts`), a `line` troop. */
const carbineer = (fusilier: UnitDef): UnitDef => ({
  ...fusilier,
  id: 'carbineer',
  hp: 201,
  formation: 'line',
  attacks: fusilier.attacks.map((a) => ({ ...a, damage: 33, intervalMs: 1200, range: 250 })),
  visualId: 'unit.carbineer',
  nameKey: 'card.carbineer.name',
  descKey: 'card.carbineer.desc',
});
const fusilierRow = (u: UnitDef): UnitDef => ({ ...u, formation: 'line' });
const cuirassierRow = (u: UnitDef): UnitDef => ({
  ...u,
  formation: 'charger',
  abilities: [{ kind: 'firstHitBonus', multBp: 20000, knockback: 30, idleResetMs: 2000, runUpLu: 120, chargeSpeedBp: 5000 }],
});

/** Build the copy: the Fusilier, the Carbineer (added from the Fusilier's row) and the Cuirassier at drop-2 numbers. */
function content(links: FormationLinkRules | undefined = LINKS2) {
  let fus: UnitDef | null = null;
  const capture = (u: UnitDef): UnitDef => {
    fus = u;
    return fusilierRow(u);
  };
  // First pass to read the Fusilier's row, then the copy with the Carbineer added.
  sig2aFixture({ units: { fusilier: capture } });
  if (!fus) throw new Error('no fusilier in the fixture');
  return sig2aFixture({
    units: { fusilier: fusilierRow, cuirassier: cuirassierRow, training_dummy: post() },
    add: [carbineer(fus)],
    ...(links ? { links } : {}),
  });
}
const DROP2 = content();
const NO_LINKS = content(LINKS);

/** Two `card` troops walking from p 120 and 90 toward a post 600 lu ahead; the events and the front's forms. */
function march(card: string, second = card, c = DROP2) {
  const sim = arena({ content: c });
  const front = devSpawn(sim, 0, card, { p: 120 }).id;
  const back = devSpawn(sim, 0, second, { p: 90 }).id;
  devSpawn(sim, 1, 'training_dummy', { p: 2000 - 720 });
  const ev = stepN(sim, 200);
  return { sim, front, back, ev };
}

describe('Firing Line on drop-2 content (A18.17.5, A18.17.17)', () => {
  for (const card of ['fusilier', 'carbineer']) {
    it(`two ${card}s that reach their range form a line: +20% damage and the front one kneels`, () => {
      const { sim, front, back, ev } = march(card);
      const formed = ofKind(ev, 'formed').find((f) => f.kind === 'firingLine');
      expect(formed).toMatchObject({ side: 0, ids: [front, back] });
      for (const id of [front, back]) {
        expect(rt(sim, id).form).toBe(FORM_LINE);
        expect(rt(sim, id).formDamageBp).toBe(2000);
      }
      // The kneel: the front member's shield covers only itself (−1), at 20%; the back one holds none.
      expect(rt(sim, front)).toMatchObject({ coverBehind: -1, coverBp: 2000 });
      expect(rt(sim, back).coverBp).toBe(0);
      // Both shoot at the post (the line formed while shooting).
      expect(ofKind(ev, 'attackStarted').filter((a) => a.id === back && a.tick >= (formed?.tick ?? 0)).length).toBeGreaterThan(0);
    });
  }

  it('a Fusilier and a Carbineer side by side form no line (one card per line)', () => {
    const { sim, front, back, ev } = march('fusilier', 'carbineer');
    expect(ofKind(ev, 'formed').filter((f) => f.kind === 'firingLine')).toHaveLength(0);
    expect(rt(sim, front).form).toBe(FORM_NONE);
    expect(rt(sim, back).form).toBe(FORM_NONE);
  });

  it("off without drop 2's entries (drop 1's table)", () => {
    const { sim, front, ev } = march('fusilier', 'fusilier', NO_LINKS);
    expect(ofKind(ev, 'formed')).toHaveLength(0);
    expect(rt(sim, front).form).toBe(FORM_NONE);
  });
});

describe('Square on drop-2 content (A18.17.5, A18.17.17)', () => {
  /** Two Fusiliers held at the flag and a Cuirassier of side 1 riding in from 700 lu: it charges into them. */
  function charge(c = DROP2): { sim: Sim; front: number; back: number; cav: number; ev: SimEvent[]; forms: number[] } {
    const sim = arena({ content: c });
    simCtx(sim).s.sides[0].stance = 'hold';
    const front = devSpawn(sim, 0, 'fusilier', { p: 300 }).id;
    const back = devSpawn(sim, 0, 'fusilier', { p: 275 }).id;
    const cav = devSpawn(sim, 1, 'cuirassier', { p: 2000 - 1000 }).id;
    const ev: SimEvent[] = [];
    const forms: number[] = [];
    for (let i = 0; i < 300; i += 1) {
      ev.push(...sim.step([]));
      forms.push(simCtx(sim).s.units.find((u) => u.id === front)?.form ?? -1);
    }
    return { sim, front, back, cav, ev, forms };
  }

  it('a charging Cuirassier within 160 lu turns the Fusiliers into a Square, braced against its charge', () => {
    const { front, back, cav, ev } = charge();
    const on = ofKind(ev, 'charged').find((c) => c.id === cav && c.on);
    const sq = ofKind(ev, 'formed').find((f) => f.kind === 'square');
    expect(on).toBeDefined();
    expect(sq?.ids).toEqual([front, back]);
    expect((on?.tick ?? Infinity) < (sq?.tick ?? 0)).toBe(true);
    // Braced: the charge swing lands its plain damage and knocks nobody back.
    const swing = ofKind(ev, 'attackStarted').find((a) => a.id === cav);
    expect(swing?.charge).toBe(true);
    const hit = ofKind(ev, 'hit').find((h) => h.sourceId === cav);
    const plain = ofKind(charge(NO_LINKS).ev, 'hit').find((h) => h.sourceId === cav);
    expect(hit?.damage).toBeDefined();
    expect(plain?.damage).toBe((hit?.damage ?? 0) * 2);
    expect(ofKind(ev, 'knockback').filter((k) => k.id === hit?.targetId)).toHaveLength(0);
  });

  it('the Square fires at half rate and deals 50% more to the charger', () => {
    const { front, back, cav, ev, forms } = charge();
    expect(forms).toContain(FORM_SQUARE);
    const sqTick = ofKind(ev, 'formed').find((f) => f.kind === 'square')?.tick ?? Infinity;
    const shots = ofKind(ev, 'hit').filter((h) => h.targetId === cav && (h.sourceId === front || h.sourceId === back));
    const during = shots.filter((h) => h.tick > sqTick).map((h) => h.damage);
    // The Fusilier's 47 ×1.5 at the charging Cuirassier; its later shots, once the charge is spent, deal 47.
    expect(during.slice(0, 2)).toEqual([7050, 7050]);
    expect(during.slice(2).every((d) => d === 4700)).toBe(true);
    // 2.0 s halved: 80 ticks with a 50% windup of 40.
    const windups = ofKind(ev, 'attackStarted').filter((a) => a.id === front && a.tick > sqTick && forms[a.tick - 1] === FORM_SQUARE);
    expect(windups.length).toBeGreaterThan(0);
    for (const a of windups) expect(a.windupTicks).toBe(40);
  });
});
