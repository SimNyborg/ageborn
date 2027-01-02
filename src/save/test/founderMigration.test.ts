/**
 * Queue item 35 (design item35 7.2, 7.4): the founder save version (prepared, not registered), the schema's repair that
 * never erases a Founder, and the device keepsake that Reset progress keeps.
 */
import { describe, expect, it } from 'vitest';
import type { FounderSave, SaveDoc } from '@/contracts';
import { FOUNDER_KEEPSAKE_KEY, parseKeepsake, readKeepsake, repairFounder, writeKeepsake } from '../founder';
import { migrate, SAVE_VERSION, SAVE_VERSIONS, type SaveVersion } from '../migrations';
import { nextStep, registeredStep } from '../migrations/planned';
import { validateSaveDoc } from '../schema';
import { MemoryStorage } from '../storage';
import twoHandsJson from './fixtures/founder/founder-two-hands.json';
import brokenJson from './fixtures/founder/founder-broken.json';
import { currentFixture, makeStore, SAVE_FIXTURES } from './helpers';

/** The chain as it will be once the orchestrator registers the step. */
/** The step at its place: the version before it plus one (MERGE15 push 57, ruling 1). */
const founderVersion = nextStep('founder');
const FOUNDER_SAVE_VERSION = founderVersion.v;
const REGISTERED = registeredStep('founder') !== null;
const CHAIN: readonly SaveVersion[] = REGISTERED ? SAVE_VERSIONS : [...SAVE_VERSIONS, founderVersion];
const TOP = CHAIN[CHAIN.length - 1]!.v;

/** A founder fixture at the founder version (the fixtures carry no `v`: the number is named once, in the constant). */
function atFounderVersion(json: unknown): Record<string, unknown> {
  return { ...(JSON.parse(JSON.stringify(json)) as Record<string, unknown>), v: FOUNDER_SAVE_VERSION };
}

describe('the founder save version (prepared)', () => {
  it('is the next version after the live chain while it is not registered', () => {
    if (REGISTERED) expect(SAVE_VERSIONS.at(-1)?.v).toBeGreaterThanOrEqual(FOUNDER_SAVE_VERSION);
    else expect(FOUNDER_SAVE_VERSION).toBe(SAVE_VERSION + 1);
  });

  it.each(Object.keys(SAVE_FIXTURES).map(Number))('the v%i fixture reaches it with no founder and validates', (ver) => {
    const m = migrate(SAVE_FIXTURES[ver], { versions: CHAIN });
    expect(m.ok).toBe(true);
    if (!m.ok) return;
    expect(m.to).toBe(TOP);
    expect((m.doc as SaveDoc).founder).toBeUndefined();
    const valid = validateSaveDoc(m.doc, TOP);
    expect(valid.ok ? 'ok' : valid.issues).toBe('ok');
    if (valid.ok) expect(valid.value.founder).toBeUndefined();
  });

  it('keeps every other field exactly and is idempotent', () => {
    const before = currentFixture();
    const once = founderVersion.up!(JSON.parse(JSON.stringify(before))) as Record<string, unknown>;
    expect({ ...once, v: before.v }).toEqual(before);
    expect(once.v).toBe(FOUNDER_SAVE_VERSION);
    const twice = founderVersion.up!(JSON.parse(JSON.stringify({ ...once, v: before.v })));
    expect(twice).toEqual(once);
  });

  it('carries a founder object through and drops a value that is not one', () => {
    const doc = { ...currentFixture(), founder: { since: 1, grantedAt: 2, wins: 0, hands: 0, skin: null, amberPaid: 0 } };
    expect((founderVersion.up!(JSON.parse(JSON.stringify(doc))) as SaveDoc).founder).toEqual(doc.founder);
    for (const junk of [true, 'yes', 7, null, [1]]) {
      expect(founderVersion.up!({ ...currentFixture(), founder: junk })).not.toHaveProperty('founder');
    }
  });

  it('validates the frozen two-hand Founder at its version', () => {
    const valid = validateSaveDoc(atFounderVersion(twoHandsJson), FOUNDER_SAVE_VERSION);
    expect(valid.ok ? 'ok' : valid.issues).toBe('ok');
    if (!valid.ok) return;
    expect(valid.value.founder).toEqual((twoHandsJson as { founder: FounderSave }).founder);
  });

  it('survives every later step: the founder field comes out of the rest of the chain deep-equal', () => {
    // Every step after the founder version, plus two synthetic later versions that know nothing of `founder`
    const after = CHAIN.filter((x) => x.v > FOUNDER_SAVE_VERSION);
    const next = TOP + 1;
    const synthetic: SaveVersion[] = [
      { v: next, summary: 'later: rename a field', up: (d) => ({ ...(d as object), lastSeenAt: 0, v: next }) },
      { v: next + 1, summary: 'later: drop it again', up: (d) => ({ ...(d as Record<string, unknown>), lastSeenAt: undefined, v: next + 1 }) },
    ];
    const chain = [...CHAIN, ...synthetic];
    const doc = atFounderVersion(twoHandsJson);
    const m = migrate(doc, { versions: chain });
    expect(m.ok).toBe(true);
    if (!m.ok) return;
    expect(m.to).toBe(next + 1);
    expect(after.length + 2).toBe(m.to - FOUNDER_SAVE_VERSION);
    expect((m.doc as SaveDoc).founder).toEqual((twoHandsJson as { founder: FounderSave }).founder);
  });
});

describe('the schema never erases a Founder', () => {
  it('repairs a broken founder field by field instead of dropping it', () => {
    const valid = validateSaveDoc(atFounderVersion(brokenJson), FOUNDER_SAVE_VERSION);
    expect(valid.ok ? 'ok' : valid.issues).toBe('ok');
    if (!valid.ok) return;
    const createdAt = (brokenJson as { createdAt: number }).createdAt;
    expect(valid.value.founder).toEqual({ since: createdAt, grantedAt: createdAt, wins: 0, hands: 0, skin: null, amberPaid: 0 });
  });

  it('keeps each good field', () => {
    expect(repairFounder({ since: 5, grantedAt: 'x', wins: 2.5, hands: 3, skin: 'tin_can', amberPaid: 2500 }, 1)).toEqual({
      since: 5,
      grantedAt: 5,
      wins: 0,
      hands: 3,
      skin: 'tin_can',
      amberPaid: 2500,
    });
    expect(repairFounder(undefined, 1)).toBeUndefined();
    expect(repairFounder('founder', 1)).toBeUndefined();
  });

  it('is absent on a save that is not a Founder', () => {
    const valid = validateSaveDoc(currentFixture());
    expect(valid.ok && valid.value).not.toHaveProperty('founder');
  });
});

describe('the device keepsake', () => {
  const f: FounderSave = { since: 1_790_000_000_000, grantedAt: 1_790_000_100_000, wins: 4, hands: 2, skin: null, amberPaid: 1500 };

  it('is written with a Founder save, survives Reset progress and is read back', async () => {
    const { store, storage } = makeStore();
    const doc = { ...currentFixture(), founder: f };
    await store.save(doc, { immediate: true });
    expect(storage.getItem(FOUNDER_KEEPSAKE_KEY)).not.toBeNull();
    store.reset({ eventLog: true });
    expect(await store.load()).toBeNull();
    expect(store.founderKeepsake()).toEqual({ v: 1, since: f.since, hands: 2, skin: null, amberPaid: 1500 });
  });

  it('is not written for a save that is not a Founder', async () => {
    const { store, storage } = makeStore();
    await store.save(currentFixture(), { immediate: true });
    expect(storage.getItem(FOUNDER_KEEPSAKE_KEY)).toBeNull();
    expect(store.founderKeepsake()).toBeNull();
  });

  it('never goes down: hands and Amber paid only rise, the earliest since wins', () => {
    const storage = new MemoryStorage();
    expect(writeKeepsake(storage, { ...f, hands: 3, amberPaid: 2500, skin: 'tin_can' })).toBe(true);
    expect(writeKeepsake(storage, { ...f, since: f.since + 5, hands: 1, amberPaid: 500, skin: null })).toBe(false);
    expect(readKeepsake(storage)).toEqual({ v: 1, since: f.since, hands: 3, skin: 'tin_can', amberPaid: 2500 });
  });

  it('reads nothing from a broken or missing value', () => {
    for (const text of [null, '', '{', '[]', '{"v":2,"since":1}', '{"v":1}']) expect(parseKeepsake(text)).toBeNull();
    expect(parseKeepsake('{"v":1,"since":3,"hands":11,"amberPaid":-1}')).toEqual({ v: 1, since: 3, hands: 0, skin: null, amberPaid: 0 });
  });
});
