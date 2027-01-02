import { describe, expect, it } from 'vitest';
import type { Loadout, SaveDoc } from '@/contracts';
import { contentFor } from '@/content/drops';
import { keepLegacyFuture, useLegacyCosmic } from '../warplan';
import { newSaveAt } from '../newSave';

// "Your Cosmic deck" (item 15 design 5.9; MERGE15 push 57 ruling 2): Use swaps the note's cards into the merged Future
// loadout, Keep mine keeps the loadout; either clears the note.
const mc = contentFor({ signatures: 0, merge15: true });
const lt = { t: 1_797_768_000_000, offsetMs: 0 };

function save(): SaveDoc {
  const s = newSaveAt(mc, lt, 7);
  for (const id of ['mothership', 'warp_stalker', 'starwarden']) s.collection[id] = { level: 3, copies: 0 } as SaveDoc['collection'][string];
  return s;
}

const note: Loadout = {
  units: ['star_legionnaire', 'mothership', 'warp_stalker', 'starwarden', 'nova_thrower', null, null],
  turrets: ['starburst_gun', null],
  powers: { home: 'starfall', field: 'orbital_lance' },
  fort: 'void_rampart',
};

describe('the "Your Cosmic deck" card', () => {
  it('Use: the note’s owned Future cards take the slots, the Future’s own fill the rest, and the note goes', () => {
    const s = save();
    const plan = { ...s.warPlans[0]!, legacyCosmic: note };
    const before = plan.loadouts.future;
    const after = useLegacyCosmic(s, mc, plan);
    expect(after.legacyCosmic).toBeUndefined();
    const f = after.loadouts.future;
    // Nova Thrower is not owned: skipped. The Future's own troops follow, never twice.
    expect(f.units.slice(0, 4)).toEqual(['star_legionnaire', 'mothership', 'warp_stalker', 'starwarden']);
    expect(new Set(f.units.filter((x) => x !== null)).size).toBe(f.units.filter((x) => x !== null).length);
    expect(f.units.filter((x) => x !== null)).toEqual(expect.arrayContaining(before.units.filter((x): x is string => x !== null && x !== 'star_legionnaire').slice(0, 3)));
    expect(f.turrets[0]).toBe('starburst_gun');
    // Orbital Lance is a Home power: not in the Field slot.
    expect(f.powers).toEqual({ home: 'starfall', field: before.powers.field });
    // The Fort slot is still locked on a new save: it keeps its own.
    expect(f.fort).toBe(before.fort);
    // Every other age is untouched.
    for (const age of mc.order.ages) if (age !== 'future') expect(after.loadouts[age]).toEqual(plan.loadouts[age]);
  });

  it('Keep mine: the note goes, the loadout stays; without a note both hand the plan back', () => {
    const s = save();
    const plan = { ...s.warPlans[0]!, legacyCosmic: note };
    const kept = keepLegacyFuture(plan);
    expect(kept.legacyCosmic).toBeUndefined();
    expect(kept.loadouts).toEqual(plan.loadouts);
    expect(useLegacyCosmic(s, mc, s.warPlans[0]!)).toBe(s.warPlans[0]);
    expect(keepLegacyFuture(s.warPlans[0]!)).toBe(s.warPlans[0]);
  });
});
