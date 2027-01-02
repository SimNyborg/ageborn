/**
 * The way back from the merge (MERGE15 push 57; prepared, not registered): a fix-forward build keeps the merge's step
 * and appends `unmerge15Step` after it, so a merged save comes back to eight ages and keeps saving.
 */
import { describe, expect, it } from 'vitest';
import { unmergedContent } from '@/content/drops';
import { sceneItems } from '@/content/raw/scenes';
import { baseSkinItems } from '@/content/raw/baseSkins';
import { migrate } from '../migrations';
import { chainBefore, nextStep } from '../migrations/planned';
import { validateSaveDoc } from '../schema';
import { COSMIC_EQUIPS, COSMIC_FORTS, COSMIC_POWERS, COSMIC_TROOPS, COSMIC_TURRETS, unmerge15Step } from '../merge15/unstep';
import pre from '../merge15/fixtures/pre-merge.v18.json';

type Rec = Record<string, unknown>;
type Doc = Rec & { v: number; warPlans: { name: string; loadouts: Record<string, Rec>; legacyCosmic?: Rec }[]; cosmetics: { equipped: Rec & { scenes: Rec; baseSkins: Rec } } };

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const merge = nextStep('merge15');
const back = unmerge15Step(merge.v + 1);
const base = chainBefore('merge15');
const chain = [...base, merge, back];
const live = (): Doc => {
  const r = migrate(clone(pre), { versions: base });
  if (!r.ok) throw new Error('the frozen v18 fixture no longer migrates');
  return r.doc as Doc;
};
const merged = (): Doc => merge.up!(clone(live())) as Doc;
const roundTrip = (): Doc => {
  const r = migrate(clone(pre), { versions: chain });
  if (!r.ok) throw new Error(`the round trip fails: ${r.reason}`);
  return r.doc as Doc;
};
const cards = (l: Rec): string[] => [...(l['units'] as (string | null)[]), ...(l['turrets'] as (string | null)[]), ...Object.values(l['powers'] as Rec), l['fort']].filter((x): x is string => typeof x === 'string').sort();

/** The eight-age content by name: the Cosmic ids are read there. */
const content = unmergedContent();

describe('the way back from the merge (prepared, not registered)', () => {
  it('freezes the eight-age content’s Cosmic ids', () => {
    expect([...COSMIC_TROOPS]).toEqual(content.order.units.filter((id) => content.units[id]?.age === 'cosmic' && content.units[id]?.hidden !== true));
    expect([...COSMIC_TURRETS]).toEqual(content.order.turrets.filter((id) => content.turrets[id]?.age === 'cosmic'));
    expect([...COSMIC_POWERS].sort()).toEqual(Object.values(content.powers).filter((p) => p.age === 'cosmic').map((p) => p.id).sort());
    expect([...COSMIC_FORTS].sort()).toEqual(Object.values(content.forts).filter((p) => p.age === 'cosmic').map((p) => p.id).sort());
    const equips = [...sceneItems, ...baseSkinItems].filter((x) => x.age === 'cosmic').map((x) => `${x.collection}.${x.id}`);
    expect([...COSMIC_EQUIPS].sort()).toEqual(equips.sort());
  });

  it('brings a merged save back to a valid eight-age save: each Future as it was, each Cosmic loadout back', () => {
    const was = live();
    const got = roundTrip();
    expect(got.v).toBe(back.v);
    const r = validateSaveDoc(got, back.v);
    expect(r.ok ? 'ok' : r.issues).toBe('ok');
    for (const [i, p] of got.warPlans.entries()) {
      expect(p.legacyCosmic).toBeUndefined();
      // The merge filled only empty Future slots, so giving the Cosmic cards back restores the Future exactly.
      expect(p.loadouts['future']).toEqual(was.warPlans[i]!.loadouts['future']);
      // With a note, the deck the player built; without (the starter), the same cards rebuilt.
      expect(cards(p.loadouts['cosmic']!)).toEqual(cards(was.warPlans[i]!.loadouts['cosmic']!));
    }
    expect(got.warPlans[0]!.loadouts['cosmic']).toEqual(was.warPlans[0]!.loadouts['cosmic']);
    // Every other age, the collection and the War Path are untouched.
    for (const [i, p] of got.warPlans.entries()) for (const age of Object.keys(p.loadouts)) if (age !== 'future' && age !== 'cosmic') expect(p.loadouts[age]).toEqual(was.warPlans[i]!.loadouts[age]);
    expect(got['collection']).toEqual(was['collection']);
    expect(got['warPath']).toEqual(was['warPath']);
  });

  it('moves a Cosmic scene back from the Future; a base skin the merge dropped stays owned', () => {
    const was = live();
    const got = roundTrip();
    expect(merged().cosmetics.equipped.scenes).toEqual({ future: 'scene.ringed_giant' });
    expect(got.cosmetics.equipped.scenes).toEqual(was.cosmetics.equipped.scenes);
    expect(got.cosmetics['owned' as never]).toEqual(was.cosmetics['owned' as never]);
    expect(got.cosmetics.equipped.baseSkins['cosmic']).toBeUndefined();
  });

  it('rebuilds a Cosmic loadout from the given-back cards, then owned starters, when there is no note', () => {
    const d = merged();
    delete d.warPlans[0]!.legacyCosmic;
    const got = back.up!(clone(d)) as Doc;
    const c = got.warPlans[0]!.loadouts['cosmic']!;
    const fromFuture = (d.warPlans[0]!.loadouts['future']!['units'] as (string | null)[]).filter((id): id is string => id !== null && COSMIC_TROOPS.includes(id));
    expect((c['units'] as (string | null)[]).slice(0, fromFuture.length)).toEqual(fromFuture);
    expect(new Set((c['units'] as (string | null)[]).filter((x) => x !== null)).size).toBe((c['units'] as (string | null)[]).filter((x) => x !== null).length);
    expect(cards(got.warPlans[0]!.loadouts['future']!).some((id) => COSMIC_TROOPS.includes(id) || COSMIC_TURRETS.includes(id) || COSMIC_POWERS.includes(id) || COSMIC_FORTS.includes(id))).toBe(false);
  });

  it('is idempotent: a doc that has its Cosmic loadouts passes through but for v', () => {
    const once = roundTrip();
    const twice = back.up!(clone({ ...once, v: merge.v })) as Doc;
    expect(twice).toEqual(once);
  });
});
