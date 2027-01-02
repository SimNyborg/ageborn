/**
 * The planned save step of the Conquest fold (item 55, audit 2, design-8). Not registered: the live chain ends at v18;
 * the step comes after it. Tested on a frozen v18 fixture (`conquestFold/fixtures/pre-fold.v18.json`: Conquest stars
 * on six Generals, Baroness Ledger among them, one milestone claimed, Stone War Path stars) and on every frozen
 * fixture carried up the live chain.
 */
import { describe, expect, it } from 'vitest';
import { contentFor } from '@/content/drops';
import { conquerorLevels, carriedStars, conquerorTrack } from '@/content/conquestFold';
import type { SaveDoc } from '@/contracts';
import { SAVE_VERSION, SAVE_VERSIONS, migrate } from '../migrations';
import { validateSaveDoc } from '../schema';
import { CONQUEROR_LEVEL_OF } from '../conquestFold/step';
import { chainBefore, nextStep, registeredStep } from '../migrations/planned';

/** The step at its place: the version before it plus one (MERGE15 push 57, ruling 1). */
const conquestFoldStep = nextStep('conquestFold');
const CONQUEST_FOLD_SAVE_VERSION = conquestFoldStep.v;
import pre from '../conquestFold/fixtures/pre-fold.v18.json';
import post from '../conquestFold/fixtures/post-fold.json';
import { SAVE_FIXTURES } from './helpers';

type Rec = Record<string, unknown>;
type Doc = Rec & { v: number; conquest: Rec; warPath: Rec & { stars: Record<string, number>; carried?: Record<string, number> } };

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const before = (): Doc => clone(pre) as unknown as Doc;
const chain = registeredStep('conquestFold') ? SAVE_VERSIONS : [...SAVE_VERSIONS, conquestFoldStep];
/** The frozen save brought through the chain before the step: what the step reads, before and after other steps go live. */
const atStep = (): Doc => {
  const r = migrate(clone(pre), { versions: chainBefore('conquestFold') });
  if (!r.ok) throw new Error(`migrate failed: ${r.reason}`);
  return r.doc as Doc;
};

function viaChain(doc: unknown): Doc {
  const r = migrate(clone(doc), { versions: chain });
  if (!r.ok) throw new Error(`migrate failed: ${r.reason} ${r.detail ?? ''}`);
  return r.doc as Doc;
}

describe('the planned save step: Conquest folds into the War Path', () => {
  it('is not in the live chain: v18 is live, the step comes right after it', () => {
    expect(CONQUEST_FOLD_SAVE_VERSION).toBe(SAVE_VERSION + 1);
    expect(conquestFoldStep.v).toBe(CONQUEST_FOLD_SAVE_VERSION);
    expect(registeredStep('conquestFold')).toBeNull();
    expect(before().v).toBeLessThanOrEqual(SAVE_VERSION);
    expect(atStep().v).toBe(SAVE_VERSION);
    expect(validateSaveDoc(atStep()).ok).toBe(true);
  });

  it('the frozen General-to-level table is the content’s, with and without the Future and Cosmic merge', () => {
    for (const merge15 of [false, true]) {
      const c = contentFor({ signatures: 0, merge15 });
      const live = Object.fromEntries(conquerorLevels(c).map((x) => [x.general, x.level]));
      expect(live).toEqual({ ...CONQUEROR_LEVEL_OF });
      expect(c.generals.conquest.board.map((b) => b.general).sort()).toEqual(Object.keys(CONQUEROR_LEVEL_OF).sort());
    }
  });

  it('carries each General’s Conquest stars to their node, through the live chain, and matches the frozen result', () => {
    const after = viaChain(before());
    // Frozen on v18: compared whole while the step follows v18, else on what the step writes (MERGE15 push 57).
    if (atStep().v === before().v) expect(after).toEqual(post);
    else expect(after.warPath).toEqual((post as unknown as Doc).warPath);
    expect(after.v).toBe(CONQUEST_FOLD_SAVE_VERSION);
    // Baroness Ledger is no boss: her stars go to her first Lieutenant node. A General with no star carries nothing.
    expect(after.warPath.carried).toEqual({ 'wp.stone.l10': 3, 'wp.bronze.l10': 2, 'wp.bronze.l05': 2, 'wp.medieval.l10': 1, 'wp.cosmic.l10': 3 });
    expect(validateSaveDoc(after, CONQUEST_FOLD_SAVE_VERSION).ok).toBe(true);
  });

  it('is no clear: the War Path stars, crowns and the Conquest record stay as they were', () => {
    const was = atStep();
    const after = viaChain(was);
    expect(after.warPath.stars).toEqual(was.warPath.stars);
    expect(after.warPath['crowns']).toEqual(was.warPath['crowns']);
    expect(after.conquest).toEqual(was.conquest);
    const { carried: _c, ...rest } = after.warPath;
    void _c;
    expect(rest).toEqual(was.warPath);
  });

  it('writes what the content rules read before the step has run', () => {
    const c = contentFor({ signatures: 0 });
    const was = validateSaveDoc(atStep());
    if (!was.ok) throw new Error('fixture invalid');
    const after = validateSaveDoc(viaChain(before()), CONQUEST_FOLD_SAVE_VERSION);
    if (!after.ok) throw new Error('step output invalid');
    expect(carriedStars(after.value as SaveDoc, c)).toEqual(carriedStars(was.value as SaveDoc, c));
    expect(conquerorTrack(after.value as SaveDoc, c)).toEqual(conquerorTrack(was.value as SaveDoc, c));
    // 3 + 2 + 2 + 1 + 3 carried, and the Stone boss's own 1 star counts under its 3 carried: 11 of 27.
    expect(conquerorTrack(after.value as SaveDoc, c).stars).toBe(11);
  });

  it('is idempotent: a second run changes nothing but leaves an existing carried record alone', () => {
    const once = viaChain(before());
    const twice = conquestFoldStep.up!(clone(once)) as Doc;
    expect(twice).toEqual(once);
    const edited = clone(once);
    edited.warPath.carried = { 'wp.stone.l10': 1 };
    expect((conquestFoldStep.up!(clone(edited)) as Doc).warPath.carried).toEqual({ 'wp.stone.l10': 1 });
  });

  it('gives an empty record to a save without Conquest stars, and tolerates odd Conquest data', () => {
    const none = before();
    none.conquest = { stars: {}, milestonesClaimed: [] };
    expect(viaChain(none).warPath.carried).toEqual({});
    const odd = before();
    odd.conquest = { stars: { pip: 'x', kettle: [true, 1, true, true, true], nobody: [true] }, milestonesClaimed: [] };
    expect((conquestFoldStep.up!(clone(odd)) as Doc).warPath.carried).toEqual({ 'wp.bronze.l10': 3 });
  });

  it('carries every frozen fixture from v1 to v18 through the chain and the step to a valid save', () => {
    const versions = Object.keys(SAVE_FIXTURES).map(Number).sort((a, b) => a - b);
    expect(versions[0]).toBe(1);
    for (const n of versions) {
      const after = viaChain(SAVE_FIXTURES[n]);
      expect(after.v, `v${n}`).toBe(CONQUEST_FOLD_SAVE_VERSION);
      expect(after.warPath.carried, `v${n}`).toBeDefined();
      const ok = validateSaveDoc(after, CONQUEST_FOLD_SAVE_VERSION);
      expect(ok.ok, `v${n}: ${ok.ok ? '' : JSON.stringify(ok)}`).toBe(true);
    }
  });
});
