/**
 * The schema and semantic checks of the drop-3 fields (DESIGN A18.17.18, PLAN-3 6.4): drop 3 validates, every new
 * shape is accepted once in a valid place, and each class of mistake the design names is refused.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, AttackDef, UnitDef } from '@/contracts/content';
import { contentFor } from '../drops';
import { validateContent } from '../schema';
import type { Content } from '../types';
import { cloneData } from '../util';

const d3 = contentFor({ signatures: 3 });

function copy(): Content {
  return cloneData(d3) as Content;
}

function unit(c: Content, id: string): UnitDef {
  const u = c.units[id];
  if (!u) throw new Error(id);
  return u;
}

function attack0(c: Content, id: string): AttackDef {
  const a = unit(c, id).attacks[0];
  if (!a) throw new Error(`${id} attack 0`);
  return a;
}

function find<K extends AbilityDef['kind']>(c: Content, id: string, kind: K): Extract<AbilityDef, { kind: K }> {
  const a = unit(c, id).abilities.find((x) => x.kind === kind);
  if (!a) throw new Error(`${id} has no ${kind}`);
  return a as Extract<AbilityDef, { kind: K }>;
}

function messages(c: Content): string[] {
  return validateContent(c).map((i) => `${i.path}: ${i.message}`);
}

/** Drop 3 plus each new shape the Future will use (C3b), put on cards where it is valid. */
function withFutureShapes(): Content {
  const c = copy();
  // A volley row: three shells one after the other, no scatter
  const mortar = attack0(c, 'mortar_team');
  mortar.volley = 3;
  delete mortar.scatter;
  mortar.volleyStepLu = 30;
  find(c, 'emp_saboteur', 'emp').hardlightOffMs = 3000;
  find(c, 'combat_medic', 'heal').tags = ['mech'];
  const ts = find(c, 'chrono_titan', 'timeStop');
  Object.assign(ts, { freezeMs: 0, legendaryFreezeMs: 0, statuses: [{ kind: 'slow', magnitudeBp: 3000, durationMs: 2000 }] });
  return c;
}

describe('the drop-3 schema (A18.17.18)', () => {
  it('validates drop 3 and every new shape in a valid place', () => {
    expect(validateContent(d3)).toEqual([]);
    expect(messages(withFutureShapes())).toEqual([]);
    const c = copy();
    const cover = find(c, 'sandbag_carrier', 'cover');
    cover.hardlight = true;
    cover.stops = ['bullet', 'laser'];
    expect(messages(c)).toEqual([]);
  });

  it('refuses a volley row beside a scatter, or without a volley', () => {
    const c = withFutureShapes();
    attack0(c, 'mortar_team').scatter = 20;
    expect(messages(c).join('\n')).toMatch(/no scatter beside volleyStepLu/);
    const e = withFutureShapes();
    attack0(e, 'mortar_team').volley = 1;
    expect(messages(e).join('\n')).toMatch(/volley of two or more/);
  });

  it('refuses a time stop that both freezes and carries statuses, or that does neither', () => {
    const c = withFutureShapes();
    find(c, 'chrono_titan', 'timeStop').freezeMs = 500;
    expect(messages(c).join('\n')).toMatch(/stuns nobody/);
    const e = withFutureShapes();
    const ts = find(e, 'chrono_titan', 'timeStop');
    delete ts.statuses;
    expect(messages(e).join('\n')).toMatch(/without statuses stuns/);
  });

  it('refuses an escort on a diver that is not a bomber, and a dive that cannot start or fire', () => {
    const c = copy();
    const u = unit(c, 'dive_bomber');
    u.abilities = u.abilities.filter((a) => a.kind !== 'bomber');
    expect(messages(c).join('\n')).toMatch(/escortLu needs the bomber/);
    const e = copy();
    Object.assign(find(e, 'dive_bomber', 'dive'), { minTargets: 9, telegraphMs: 6000 });
    const m = messages(e).join('\n');
    expect(m).toMatch(/as many troops as it needs to start/);
    expect(m).toMatch(/lands before the next may lock/);
    const g = copy();
    unit(g, 'dive_bomber').tags = unit(g, 'dive_bomber').tags.filter((t) => t !== 'air');
    expect(messages(g).join('\n')).toMatch(/a diver flies/);
  });

  it('refuses a fuse on a shot, a fuse that blows at once, and a primed card with no cycle', () => {
    const c = copy();
    attack0(c, 'sticky_bomber').projectile = { speed: 600, visualId: 'proj.bullet' };
    expect(messages(c).join('\n')).toMatch(/a fuse rides a swing/);
    const e = copy();
    const f = attack0(e, 'sticky_bomber').fuse;
    if (f) f.delayMs = 0;
    expect(messages(e).length).toBeGreaterThan(0);
    const p = copy();
    const sig = unit(p, 'gyrocopter').signature;
    if (sig) sig.primed = true;
    expect(messages(p).join('\n')).toMatch(/a primed signature has a cycle/);
  });

  it('refuses hardlight cover that lets lasers through, repeated heal tags and a zero EMP switch', () => {
    const c = copy();
    find(c, 'sandbag_carrier', 'cover').hardlight = true;
    expect(messages(c).join('\n')).toMatch(/hardlight Cover stops lasers/);
    const e = withFutureShapes();
    find(e, 'combat_medic', 'heal').tags = ['mech', 'mech'];
    expect(messages(e).join('\n')).toMatch(/heal tags name each tag once/);
    const z = withFutureShapes();
    find(z, 'emp_saboteur', 'emp').hardlightOffMs = 0;
    expect(messages(z).length).toBeGreaterThan(0);
  });

  it('lets a family repeat in an age only with a distinct variant on each (A18.17.1)', () => {
    const sigOf = (c: Content, id: string) => {
      const s = unit(c, id).signature;
      if (!s) throw new Error(id);
      return s;
    };
    // Two healers of the Modern age: refused plain, refused with one variant, refused with one variant twice
    const plain = copy();
    sigOf(plain, 'bulldog_sergeant').family = 'heal';
    expect(messages(plain).join('\n')).toMatch(/shares the heal family with "combat_medic"/);
    const one = copy();
    Object.assign(sigOf(one, 'bulldog_sergeant'), { family: 'heal', variant: 'mend' });
    expect(messages(one).join('\n')).toMatch(/shares the heal family/);
    const same = copy();
    Object.assign(sigOf(same, 'combat_medic'), { variant: 'mend' });
    Object.assign(sigOf(same, 'bulldog_sergeant'), { family: 'heal', variant: 'mend' });
    expect(messages(same).join('\n')).toMatch(/shares the heal family/);
    // Accepted with two distinct variants (the family check only; the variant keys are C3b's strings)
    const two = copy();
    Object.assign(sigOf(two, 'combat_medic'), { variant: 'repair' });
    Object.assign(sigOf(two, 'bulldog_sergeant'), { family: 'heal', variant: 'mend' });
    expect(messages(two).join('\n')).not.toMatch(/shares the heal family/);
    // A variant is a lowerCamel word
    const bad = copy();
    sigOf(bad, 'combat_medic').variant = 'Big Heal';
    expect(messages(bad).length).toBeGreaterThan(0);
  });
});
