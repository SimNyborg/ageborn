/**
 * The schema and semantic checks of the drop-2 fields (DESIGN A18.17.17, B15.4; CONTENT-2): drop 2 validates, and
 * each class of mistake in a drop-2 field is caught with its rule.
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, AttackDef, UnitDef } from '@/contracts/content';
import { contentFor } from '../drops';
import { content, LIVE_SIGNATURE_DROP } from '../index';
import { validateContent } from '../schema';
import type { Content } from '../types';
import { cloneData } from '../util';

const drop2 = contentFor({ signatures: 2 });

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

function messages(c: Content): string[] {
  return validateContent(c).map((i) => `${i.path}: ${i.message}`);
}

/** A mutable copy of drop 2 with `edit` applied. */
function broken(edit: (c: Content) => void): string[] {
  const c = cloneData(drop2) as Content;
  edit(c);
  return messages(c);
}

const setAbilities = (c: Content, id: string, abilities: AbilityDef[]): void => {
  unit(c, id).abilities = abilities;
};

describe('the drop-2 schema (A18.17.17)', () => {
  it('accepts drop 2, and drop 1 (the live content until drop 2 is live) carries none of its fields', () => {
    expect(messages(drop2)).toEqual([]);
    const carries = (c: Content) => ({
      burn: c.economy.burn !== undefined,
      spotting: c.economy.spotting !== undefined,
      attacks: Object.values(c.units).some((u) => u.attacks.some((a) => a.focus !== undefined || (a.onHit ?? []).some((s) => s.kind === 'burn'))),
      abilities: Object.values(c.units).some((u) => u.abilities.some((a) => ['backstep', 'tunnel', 'overrun', 'rampage'].includes(a.kind))),
    });
    const none = { burn: false, spotting: false, attacks: false, abilities: false };
    expect(carries(contentFor({ signatures: 1 }))).toEqual(none);
    expect(carries(content)).toEqual(LIVE_SIGNATURE_DROP >= 2 ? { burn: true, spotting: true, attacks: true, abilities: true } : none);
  });

  it('rejects malformed drop-2 fields (structure)', () => {
    expect(broken((c) => { attack0(c, 'steam_driller').focus = { stepBp: 0, maxBp: 25000, resetMs: 2000 }; }).join('\n')).toMatch(/steam_driller/);
    expect(broken((c) => setAbilities(c, 'voltigeurs', [{ kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300 } as unknown as AbilityDef])).join('\n')).toMatch(/voltigeurs/);
    expect(broken((c) => setAbilities(c, 'mammoth_matriarch', [{ kind: 'overrun', maxSize: 'huge', trampleBp: 5000, everyMs: 2000 } as unknown as AbilityDef])).join('\n')).toMatch(/mammoth_matriarch/);
    expect(broken((c) => { (c.economy as { spotting?: unknown }).spotting = { extraLu: 100, marks: [] }; }).join('\n')).toMatch(/spotting/);
    expect(broken((c) => { (c.economy as { burn?: unknown }).burn = { healBp: -1 }; }).join('\n')).toMatch(/burn/);
  });

  it('checks Focus: a ramp above ×1 that a first step fits, and a reset no faster than its swing', () => {
    expect(broken((c) => { attack0(c, 'steam_driller').focus = { stepBp: 3000, maxBp: 10000, resetMs: 2000 }; })).toContainEqual(expect.stringMatching(/Focus ramps above/));
    expect(broken((c) => { attack0(c, 'steam_driller').focus = { stepBp: 3000, maxBp: 25000, resetMs: 500 }; })).toContainEqual(expect.stringMatching(/at least one attack interval/));
  });

  it('checks Burn: a share of the hit for at least a second, and heals never raised', () => {
    expect(broken((c) => { attack0(c, 'lindworm').onHit = [{ kind: 'burn', magnitudeBp: 0, durationMs: 3000 }]; })).toContainEqual(expect.stringMatching(/a burn deals a share/));
    expect(broken((c) => { attack0(c, 'lindworm').onHit = [{ kind: 'burn', magnitudeBp: 1500, durationMs: 500 }]; })).toContainEqual(expect.stringMatching(/a burn deals a share/));
    expect(broken((c) => { (c.economy as { burn?: { healBp: number } }).burn = { healBp: 12000 }; })).toContainEqual(expect.stringMatching(/never raises the heals/));
  });

  it('checks Backstep, Tunnel, Overrun and Rampage against the troop that carries them', () => {
    const hop: AbilityDef = { kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 };
    expect(broken((c) => setAbilities(c, 'corsair', [hop]))).toContainEqual(expect.stringMatching(/a backstep troop is a shooter/));
    expect(broken((c) => setAbilities(c, 'voltigeurs', [{ ...hop, everyMs: 300 }]))).toContainEqual(expect.stringMatching(/a hop lasts at least a tick/));
    const dig: AbilityDef = { kind: 'tunnel', digMs: 1000, surfaceLu: 40, telegraphMs: 1500, powerBp: 5000 };
    expect(broken((c) => setAbilities(c, 'sapper', [dig]))).toContainEqual(expect.stringMatching(/a tunneler is a ground siege troop/));
    expect(broken((c) => setAbilities(c, 'sapper', [{ kind: 'siegeOnly' }, { ...dig, powerBp: 0 }]))).toContainEqual(expect.stringMatching(/powers hit it for a share/));
    const stomp: AbilityDef = { kind: 'overrun', maxSize: 'medium', trampleBp: 5000, everyMs: 2000 };
    expect(broken((c) => { setAbilities(c, 'steam_driller', [stomp]); })).toContainEqual(expect.stringMatching(/smaller than itself/));
    // one exception: small over small (drop 3's Board Bandit, A18.17.18)
    expect(broken((c) => { setAbilities(c, 'corsair', [{ ...stomp, maxSize: 'small' }]); }).filter((m) => /than itself/.test(m))).toEqual([]);
    expect(broken((c) => { setAbilities(c, 'mammoth_matriarch', [{ ...stomp, trampleBp: 0 }]); })).toContainEqual(expect.stringMatching(/a trample deals damage/));
    const feed: AbilityDef = { kind: 'rampage', perKillBp: 1000, maxStacks: 2, targetsPerStack: 1 };
    expect(broken((c) => { setAbilities(c, 'grand_marshal', [feed]); attack0(c, 'grand_marshal').cleave = undefined; })).toContainEqual(expect.stringMatching(/needs a cleave/));
    expect(broken((c) => setAbilities(c, 'hydra', [{ ...feed, perKillBp: 2000 }]))).toContainEqual(expect.stringMatching(/inside the damage cap/));
  });

  it('checks the drop-2 families: each names a mechanic the card has, and a card never hides one', () => {
    expect(broken((c) => { unit(c, 'fusilier').formation = undefined; })).toContainEqual(expect.stringMatching(/fusilier\.signature: the firingLine signature needs the line formation role/));
    expect(broken((c) => { attack0(c, 'steam_driller').focus = undefined; })).toContainEqual(expect.stringMatching(/the focus signature needs a focus attack/));
    expect(broken((c) => { attack0(c, 'grenadier').minRange = 60; })).toContainEqual(expect.stringMatching(/the lob signature needs an arcing attack without a minimum range/));
    // A drop-2 mechanic below Legendary must be the card's signature
    expect(broken((c) => { attack0(c, 'harpoon_gunner').focus = { stepBp: 3000, maxBp: 25000, resetMs: 2000 }; })).toContainEqual(expect.stringMatching(/harpoon_gunner\.signature: its focus mechanic must be its signature/));
    expect(broken((c) => { unit(c, 'blunderbuss').abilities = [{ kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 }]; })).toContainEqual(expect.stringMatching(/blunderbuss\.signature: its backstep mechanic must be its signature/));
    // A Legendary may carry more than its keyword (the Mammoth keeps her riders under her Overrun chip)
    expect(unit(drop2, 'mammoth_matriarch').abilities.map((a) => a.kind)).toEqual(['riders', 'overrun']);
  });

  it('checks Spotting: the marker\'s mark is one the economy reads, and the economy reads marks only', () => {
    expect(broken((c) => { (c.economy as { spotting?: unknown }).spotting = undefined; })).toContainEqual(expect.stringMatching(/a Spotting marker applies a mark/));
    expect(broken((c) => { (c.economy as { spotting?: unknown }).spotting = { extraLu: 100, marks: ['mark', 'stun'] }; })).toContainEqual(expect.stringMatching(/Spotting reads marks/));
  });
});
