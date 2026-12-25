/**
 * Live card texts that state a number say the data's number (PLAN-2 section 7 and 8.1 item 14, F2-CONTENT): the
 * Drummer Boy, the Bagpiper, the Mesmerist and the Clockwork Tinker, whose texts had kept numbers from before their
 * tuning. Each number is read from the live content, as `signatures.drop1.test.ts` reads drop 1's.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, UnitDef } from '@/contracts/content';
import { flattenStrings } from '@/i18n';
import strings from '@/i18n/content.en.json';
import { content } from '../index';

const table = flattenStrings(strings);
const desc = (id: string): string => table[`card.${id}.desc`] ?? `(missing card.${id}.desc)`;

function unit(id: string): UnitDef {
  const u = content.units[id];
  if (!u) throw new Error(`no unit ${id}`);
  return u;
}

function ability<K extends AbilityDef['kind']>(id: string, kind: K): Extract<AbilityDef, { kind: K }> {
  const a = unit(id).abilities.find((x): x is Extract<AbilityDef, { kind: K }> => x.kind === kind);
  if (!a) throw new Error(`${id} has no ${kind}`);
  return a;
}

const pct = (bp: number): string => `${bp / 100}%`;
const secs = (ms: number): string => `${ms / 1000} s`;

describe('the live card texts say the data\'s numbers (F2, the stale texts)', () => {
  it('the Drummer Boy: his drumroll\'s attack speed', () => {
    const a = ability('drummer_boy', 'aura');
    expect(a.status.kind).toBe('attackSpeedBuff');
    expect(desc('drummer_boy')).toContain(`attack ${pct(a.status.magnitudeBp)} faster`);
  });

  it('the Bagpiper: the Dread\'s reach and slow', () => {
    const a = ability('bagpiper', 'aura');
    expect(a.status.kind).toBe('slow');
    expect(desc('bagpiper')).toContain(`within ${a.radius} move ${pct(a.status.magnitudeBp)} slower`);
  });

  it('the Mesmerist: the watch\'s period and daze', () => {
    const a = ability('mesmerist', 'timeStop');
    expect(desc('mesmerist')).toContain(`every ${secs(a.everyMs)} his swinging watch`);
    expect(desc('mesmerist')).toContain(`for ${secs(a.freezeMs)}`);
    expect(a.legendaryFreezeMs * 2).toBe(a.freezeMs);
    expect(desc('mesmerist')).toContain('Legendaries half as long');
  });

  it('the Clockwork Tinker: the soldier\'s period and count', () => {
    const a = ability('clockwork_tinker', 'summon');
    expect(desc('clockwork_tinker')).toContain(`every ${secs(a.everyMs)} (up to ${a.maxAlive} at a time)`);
  });
});
