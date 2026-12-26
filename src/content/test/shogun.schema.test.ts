/**
 * The First Cut's schema checks (`item15-samurai-age.md` 4.2; review of phase 3a, F1): the Foot Samurai passes every
 * one, and each class of bad row the design names is refused, the pattern of the drop-3 field-list guard. The age's
 * content validates but for the open A5.7 question (`shogun.test.ts`); these tests compare against that baseline.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, AttackDef, UnitDef } from '@/contracts/content';
import { TICK_MS } from '@/core/fixed';
import { contentFor } from '../drops';
import { validateContent } from '../schema';
import type { Content } from '../types';
import { cloneData } from '../util';

const shogun = contentFor({ signatures: 2, shogun: true });

function copy(): Content {
  return cloneData(shogun) as Content;
}

function samurai(c: Content): UnitDef {
  const u = c.units['foot_samurai'];
  if (!u) throw new Error('foot_samurai');
  return u;
}

function attack0(c: Content): AttackDef {
  const a = samurai(c).attacks[0];
  if (!a) throw new Error('foot_samurai attack 0');
  return a;
}

function cut(c: Content): Extract<AbilityDef, { kind: 'draw' }> {
  const a = samurai(c).abilities.find((x) => x.kind === 'draw');
  if (!a) throw new Error('foot_samurai has no draw');
  return a as Extract<AbilityDef, { kind: 'draw' }>;
}

const messages = (c: Content): string[] => validateContent(c).map((i) => `${i.path}: ${i.message}`);
const baseline = messages(shogun);

/** The findings a change adds to the age's baseline. */
function added(change: (c: Content) => void): string[] {
  const c = copy();
  change(c);
  return messages(c).filter((m) => !baseline.includes(m));
}

describe('the First Cut\'s schema checks (4.2)', () => {
  it('the Foot Samurai passes every check', () => {
    expect(baseline.filter((m) => m.includes('foot_samurai'))).toEqual([]);
    const melee = shogun.economy.formation?.meleeRangeLu ?? 0;
    const a = attack0(shogun);
    const ab = cut(shogun);
    expect(a.range).toBeLessThan(melee);
    expect(ab.drawMs).toBeLessThan((a.intervalMs * (a.windupPct ?? shogun.battle.windupPct.melee)) / 100);
  });

  const cases: [string, (c: Content) => void, string][] = [
    ['a shooter', (c) => { attack0(c).projectile = { speed: 600, visualId: 'proj.arrow' }; }, 'attack 0, a melee swing'],
    ['reach past melee', (c) => { attack0(c).range = (c.economy.formation?.meleeRangeLu ?? 0) + 10; }, 'attack 0, a melee swing'],
    ['a squad', (c) => { samurai(c).squad = { count: 2 }; }, 'no squad and no formation role'],
    ['a formation role', (c) => { samurai(c).formation = 'shove'; }, 'no squad and no formation role'],
    ['a cleave', (c) => { attack0(c).cleave = { count: 2, reach: 20 }; }, 'no cleave, splash, pierce or followBehind'],
    ['a splash', (c) => { attack0(c).splashRadius = 30; }, 'no cleave, splash, pierce or followBehind'],
    ['a pierce', (c) => { attack0(c).pierce = { count: 2, length: 40 }; }, 'no cleave, splash, pierce or followBehind'],
    ['a follow-behind hit', (c) => { attack0(c).followBehind = 20; }, 'no cleave, splash, pierce or followBehind'],
    ['more than x2', (c) => { cut(c).multBp = 20001; }, 'multBp <= 20,000'],
    ['readiness back too soon', (c) => { cut(c).readyMs = 3 * attack0(c).intervalMs - 50; }, 'readyMs >= 3 x'],
    ['a draw no faster than the swing', (c) => { cut(c).drawMs = 400; }, 'drawMs under attack 0'],
    ['a clear distance under reach', (c) => { cut(c).clearLu = attack0(c).range - 1; }, 'clearLu >= attack 0'],
    ['no raise', (c) => { cut(c).multBp = 10000; }, 'raises the swing'],
    ['a sheathe longer than readiness', (c) => { cut(c).sheatheMs = 7000; }, 'readyMs > sheatheMs'],
    // each tick floor and the ground tag alone (round 2 review: the combined message hid a dropped check)
    ['a draw under a tick', (c) => { cut(c).drawMs = TICK_MS - 1; }, 'draws over at least a tick'],
    ['a sheathe under a tick', (c) => { cut(c).sheatheMs = TICK_MS - 1; }, 'sheathes over at least a tick'],
    ['a troop without the ground tag', (c) => { samurai(c).tags = samurai(c).tags.filter((t) => t !== 'ground'); }, 'a ground troop'],
  ];

  for (const [name, change, want] of cases) {
    it(`refuses ${name}`, () => {
      const out = added(change);
      expect(out.some((m) => m.startsWith('units.foot_samurai') && m.includes(want)), out.join('\n')).toBe(true);
    });
  }
});
