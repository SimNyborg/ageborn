/**
 * The planned save step (queue item 15, design 5.9): the Future and Cosmic merge. Not registered: the live chain ends
 * at v18 (the leaderboard client); the step comes after it. Tested on a frozen fixture, a v18 save (a joined board) with a tuned Cosmic loadout in
 * every preset, Cosmic equips, Cosmic War Path stars and an unopened Cosmic Age Capsule.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '@/content/drops';
import { migrate } from '../migrations';
import { validateSaveDoc } from '../schema';

import { starterLoadout } from '@/meta/warplan';
import { COSMIC_STARTER_LOADOUT, MERGED_FUTURE_TROOP_ORDER } from '../merge15/step';
import { chainBefore, nextStep, registeredStep } from '../migrations/planned';

/** The step at its place: the version before it plus one (MERGE15 push 57, ruling 1). */
const merge15Step = nextStep('merge15');
const MERGE15_SAVE_VERSION = merge15Step.v;
/** The chain the step applies on (the live chain, or the chain up to the step once it is registered) and its version. */
const CHAIN = chainBefore('merge15');
const SAVE_VERSION = CHAIN.length;
/** The eight-age content by name: the Cosmic starter the step freezes is read there (MERGE15 push 57). */
const content = contentFor({ signatures: 0, unmerged: true });
import pre from '../merge15/fixtures/pre-merge.v18.json';
import post from '../merge15/fixtures/post-merge.json';

type Rec = Record<string, unknown>;
type Doc = Rec & {
  v: number;
  warPlans: { name: string; loadouts: Record<string, Rec>; legacyCosmic?: Rec }[];
  cosmetics: { owned: string[]; equipped: Rec & { scenes: Rec; baseSkins: Rec } };
  skins: { equipped: Rec };
  capsules: { pending: Rec[] };
  warPath: { stars: Record<string, number>; crowns: Record<string, number> };
};

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
/** The frozen v18 save, brought up through the chain before the step (so a later save step never breaks this). */
const before = (): Doc => {
  const r = migrate(clone(pre), { versions: CHAIN });
  if (!r.ok) throw new Error(`the frozen v18 fixture no longer migrates: ${r.reason} ${r.detail ?? ''}`);
  return r.doc as Doc;
};
/** The parts of the doc this step writes; the frozen result is compared on these once later steps exist. */
const touched = (d: Rec): Rec => ({ warPlans: d['warPlans'], cosmetics: d['cosmetics'], skins: d['skins'], capsules: d['capsules'] });
const up = (d: unknown): Doc => merge15Step.up!(clone(d)) as Doc;

describe('the planned save step: the Future and Cosmic merge', () => {
  it('comes right after the chain before it: after the live version until it is registered', () => {
    expect(MERGE15_SAVE_VERSION).toBe(SAVE_VERSION + 1);
    expect(merge15Step.v).toBe(MERGE15_SAVE_VERSION);
    if (registeredStep('merge15')) expect(merge15Step).toBe(registeredStep('merge15'));
    expect((pre as { v: number }).v).toBe(18);
    expect(before().v).toBe(SAVE_VERSION);
    expect(before()['board']).toBeDefined();
    expect(validateSaveDoc(before(), SAVE_VERSION).ok).toBe(true);
  });

  it('the frozen troop order is the merged content’s', () => {
    const c = contentFor({ signatures: 0, merge15: true });
    expect([...MERGED_FUTURE_TROOP_ORDER]).toEqual(c.order.units.filter((id) => c.units[id]?.age === 'future' && c.units[id]?.hidden !== true));
  });

  it('fills each empty Future slot from the Cosmic loadout, troops by level then table order, and drops the Cosmic', () => {
    const after = up(before());
    expect(after.v).toBe(MERGE15_SAVE_VERSION);
    const [a, b] = after.warPlans;
    expect(Object.keys(a!.loadouts)).not.toContain('cosmic');
    // Hover Tank L5, Lens Ranger L3, Mothership L2; Deckhand and Can Opener tie at L1 and the Deckhand comes first.
    expect(a!.loadouts['future']).toEqual({
      units: ['photon_knight', 'pulse_trooper', 'walker_mech', 'rail_gunner', 'hover_tank', 'ion_ranger', 'mothership'],
      turrets: ['pulse_laser', 'ion_turret'],
      powers: { home: 'orbital_lance', field: 'comet_run' },
      fort: 'void_rampart',
    });
    // A full Future loadout stays exactly as the player built it.
    expect(b!.loadouts['future']).toEqual(before().warPlans[1]!.loadouts['future']);
    // Every other age is untouched.
    for (const [i, p] of after.warPlans.entries()) for (const age of Object.keys(p.loadouts)) if (age !== 'future') expect(p.loadouts[age]).toEqual(before().warPlans[i]!.loadouts[age]);
  });

  it('keeps the Cosmic loadout once as a note when a Cosmic card was left out', () => {
    const after = up(before());
    const was = before().warPlans.map((p) => p.loadouts['cosmic']);
    expect(after.warPlans[0]!.legacyCosmic).toEqual(was[0]);
    // The second preset's Cosmic loadout is the starter: never built, so no note (push 57, ruling 2).
    expect(after.warPlans[1]!.legacyCosmic).toBeUndefined();
    expect(was[1]).toBeDefined();
    // Nothing left out: no note.
    const all = before();
    all.warPlans[0]!.loadouts['cosmic'] = { units: ['hover_tank', null, null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null }, fort: null };
    expect(up(all).warPlans[0]!.legacyCosmic).toBeUndefined();
  });

  it('keeps no note for a Cosmic loadout the player never built (push 57, ruling 2)', () => {
    // The frozen starter is the content's: its troops, turrets and powers, and the Cosmic wall for an open Fort slot.
    const st = starterLoadout(content, 'cosmic');
    expect([...COSMIC_STARTER_LOADOUT.units]).toEqual(st.units.filter((x) => x !== null));
    expect([...COSMIC_STARTER_LOADOUT.turrets]).toEqual(st.turrets.filter((x) => x !== null));
    expect({ ...COSMIC_STARTER_LOADOUT.powers }).toEqual(st.powers);
    expect(content.forts[COSMIC_STARTER_LOADOUT.fort]).toMatchObject({ age: 'cosmic', fortKind: 'wall' });
    expect(st.fort === null || st.fort === COSMIC_STARTER_LOADOUT.fort).toBe(true);
    const full = before().warPlans[1]!.loadouts['future']!;
    const withCosmic = (cosmic: Rec): Doc => {
      const d = before();
      d.warPlans[0]!.loadouts = { ...d.warPlans[0]!.loadouts, future: full, cosmic };
      return d;
    };
    const starter: Rec = { units: ['hover_tank', 'star_legionnaire', 'ion_ranger', 'graviton_halberdier', null, null, null], turrets: ['starburst_gun', 'ion_turret'], powers: { home: 'starfall', field: 'comet_run' }, fort: 'void_rampart' };
    expect(up(withCosmic(starter)).warPlans[0]!.legacyCosmic).toBeUndefined();
    // An older starter (three troops, one power, no wall) is the starter too.
    const old: Rec = { units: ['star_legionnaire', 'ion_ranger', 'hover_tank', null, null, null, null], turrets: ['ion_turret', 'starburst_gun'], powers: { home: 'starfall', field: null }, fort: null };
    expect(up(withCosmic(old)).warPlans[0]!.legacyCosmic).toBeUndefined();
    // One card the player chose makes it theirs.
    const built: Rec = { ...starter, units: ['star_legionnaire', 'ion_ranger', 'hover_tank', 'graviton_halberdier', 'mothership', null, null] };
    expect(up(withCosmic(built)).warPlans[0]!.legacyCosmic).toEqual(built);
    const otherPower: Rec = { ...starter, powers: { home: 'starfall', field: 'warp_strike' } };
    expect(up(withCosmic(otherPower)).warPlans[0]!.legacyCosmic).toEqual(otherPower);
  });

  it('moves the Cosmic scene to a Future in its classic scene, drops a Cosmic base skin where the Future wears one', () => {
    const after = up(before());
    const eq = after.cosmetics.equipped;
    expect(eq.scenes).toEqual({ future: 'scene.ringed_giant' });
    expect(eq.baseSkins).toEqual({ stone: 'baseSkin.frost_cave', future: 'baseSkin.midnight_neon' });
    // Dropped equips stay owned.
    expect(after.cosmetics.owned).toEqual(before().cosmetics.owned);
    // A Future in its classic base takes the Cosmic's.
    const classic = before();
    delete classic.cosmetics.equipped.baseSkins['future'];
    expect(up(classic).cosmetics.equipped.baseSkins).toEqual({ stone: 'baseSkin.frost_cave', future: 'baseSkin.nebula_ark' });
  });

  it('keeps the v14 rule: a Future wearing a troop-system base skin drops its cosmetic base skin', () => {
    const d = before();
    delete d.cosmetics.equipped.baseSkins['future'];
    d.skins.equipped['base.future'] = 'crystal_spire';
    const after = up(d);
    expect(after.cosmetics.equipped.baseSkins).toEqual({ stone: 'baseSkin.frost_cave' });
    expect(after.skins.equipped['base.future']).toBe('crystal_spire');
    // A troop-system skin on the Cosmic base moves to a Future without one.
    const t = before();
    t.skins.equipped['base.cosmic'] = 'crystal_spire';
    const moved = up(t);
    expect(moved.skins.equipped['base.future']).toBe('crystal_spire');
    expect('base.cosmic' in moved.skins.equipped).toBe(false);
    expect(moved.cosmetics.equipped.baseSkins['future']).toBeUndefined();
  });

  it('an unopened Cosmic capsule becomes a Future one with its rolled contents; War Path progress stays', () => {
    const was = before();
    const after = up(was);
    const cap = after.capsules.pending.find((c) => c['id'] === 'cap-0099')!;
    expect(cap['age']).toBe('future');
    expect(cap['contents']).toEqual(was.capsules.pending.find((c) => c['id'] === 'cap-0099')!['contents']);
    expect(after.capsules.pending.filter((c) => c['id'] !== 'cap-0099')).toEqual(was.capsules.pending.filter((c) => c['id'] !== 'cap-0099'));
    expect(after.warPath).toEqual(was.warPath);
    expect(after.warPath.stars['wp.cosmic.l04']).toBe(3);
  });

  it('touches nothing else: cards, levels, currencies, the rest of the doc', () => {
    const was = before();
    const after = up(was);
    const strip = (d: Doc): Rec => ({ ...d, v: 0, warPlans: null, cosmetics: null, capsules: null });
    expect(strip(after)).toEqual(strip(was));
  });

  it('never lets a broken note cost a profile: the schema drops it, the step replaces it (push 58, S1)', () => {
    for (const bad of [null, { units: [] }, 'x', 7, { units: ['hover_tank'], turrets: 'no' }]) {
      const d = before();
      (d.warPlans[0] as Rec)['legacyCosmic'] = bad;
      const r = validateSaveDoc(d, SAVE_VERSION);
      expect(r.ok, JSON.stringify(bad)).toBe(true);
      if (r.ok) expect(r.value.warPlans[0]!.legacyCosmic).toBeUndefined();
      // the step writes its own note from the Cosmic loadout it folds (preset A's was built)
      expect(up(d).warPlans[0]!.legacyCosmic).toEqual(before().warPlans[0]!.loadouts['cosmic']);
    }
    // a stale note on a preset whose Cosmic loadout needs none goes
    const d = before();
    (d.warPlans[1] as Rec)['legacyCosmic'] = { units: [] };
    expect(up(d).warPlans[1]!.legacyCosmic).toBeUndefined();
  });

  it('is idempotent, and a re-run never overwrites a note', () => {
    const once = up(before());
    expect(up(once)).toEqual(once);
    const marked = clone(once);
    marked.warPlans[0]!.legacyCosmic = { kept: true };
    expect(up(marked).warPlans[0]!.legacyCosmic).toEqual({ kept: true });
  });

  it('the result still passes today’s schema everywhere but the Cosmic loadout it removed', () => {
    const was = before();
    const after = up(was);
    const back = { ...after, v: SAVE_VERSION, warPlans: after.warPlans.map((p, i) => ({ name: p.name, loadouts: { ...p.loadouts, cosmic: was.warPlans[i]!.loadouts['cosmic'] } })) };
    const r = validateSaveDoc(back, SAVE_VERSION);
    expect(r.ok ? 'ok' : r.issues).toBe('ok');
  });

  it('the frozen post-merge fixture is the step’s result', () => {
    // The fixture's own `v` is the planned number at the time it was frozen; the step's number lives in one constant.
    // It was frozen on v18; once later save steps exist, only the parts this step writes are compared.
    const got = up(before());
    if (SAVE_VERSION === 18) expect(got).toEqual({ ...post, v: MERGE15_SAVE_VERSION });
    else expect(touched(got)).toEqual(touched(post));
  });
});
