/**
 * Save v17 (queue item 9, the service ranks): `stats.countingWins`, the lifetime count of counting wins the rank is
 * derived from. Older saves start from `stats.wins` (design item9-item1 6.7: generous on purpose).
 */
import { describe, expect, it } from 'vitest';
import type { SaveDoc } from '@/contracts';
import { preMigrationBackupKey, SLOT_KEYS } from '../defaults';
import { migrate, SAVE_VERSION, SAVE_VERSIONS } from '../migrations';
import { v17 } from '../migrations/v17';
import { validateSaveDoc } from '../schema';
import { decodeSlot, encodeEnvelope } from '../slots';
import { currentFixture, makeStore, SAVE_FIXTURES, v1Fixture } from './helpers';

type Doc = SaveDoc & Record<string, unknown>;
const v16 = (): Doc => JSON.parse(JSON.stringify(SAVE_FIXTURES[16])) as Doc;
const up = (d: unknown): Doc => v17.up!(JSON.parse(JSON.stringify(d))) as Doc;

describe('save v17: the service ranks count', () => {
  it('the frozen v16 fixture gains countingWins = wins, and nothing else changes', () => {
    const before = v16();
    const after = up(before);
    expect(after.v).toBe(17);
    expect(after.stats.countingWins).toBe(before.stats.wins);
    const { countingWins: _c, ...rest } = after.stats;
    expect(rest).toEqual(before.stats);
    expect({ ...after, v: 16, stats: undefined }).toEqual({ ...before, stats: undefined });
    // the rating half of the design's v17 waits for item 58: mmr stays
    expect(after.mmr).toBe(before.mmr);
    expect('rating' in after).toBe(false);
  });

  it('migrates the v16 fixture through the real chain and validates; the frozen v17 fixture is that result', () => {
    // the chain up to v17 (later versions add their own steps and fixtures)
    const m = migrate(v16(), { versions: SAVE_VERSIONS.slice(0, 17) });
    expect(m).toMatchObject({ ok: true, from: 16, to: 17 });
    if (!m.ok) return;
    const r = validateSaveDoc(m.doc, 17);
    expect(r.ok ? 'ok' : r.issues).toBe('ok');
    expect(m.doc).toEqual(SAVE_FIXTURES[17]);
    expect(currentFixture().v).toBe(SAVE_VERSION);
  });

  it('is idempotent and keeps a count a doc already has (a re-run); a broken count is rebuilt from wins', () => {
    const once = up(v16());
    expect(up(once)).toEqual(once);
    const kept = v16();
    (kept.stats as unknown as Record<string, unknown>)['countingWins'] = 3;
    expect(up(kept).stats.countingWins).toBe(3);
    for (const bad of [-1, 2.5, '7', null, true]) {
      const doc = v16();
      (doc.stats as unknown as Record<string, unknown>)['countingWins'] = bad;
      expect(up(doc).stats.countingWins).toBe(doc.stats.wins);
    }
  });

  it('leaves a missing or broken stats (or wins) to the schema', () => {
    expect((v17.up!({ v: 16 }) as Doc).v).toBe(17);
    expect((v17.up!({ v: 16 }) as Doc).stats).toBeUndefined();
    expect((v17.up!({ v: 16, stats: null }) as Doc).stats).toBeNull();
    const badWins = v17.up!({ v: 16, stats: { wins: 'many' } }) as unknown as { stats: Record<string, unknown> };
    expect(badWins.stats).toEqual({ wins: 'many' });
  });

  it('a save from v1 reaches v17 with its wins counted', () => {
    const m = migrate(v1Fixture());
    expect(m).toMatchObject({ ok: true, from: 1, to: SAVE_VERSION });
    if (!m.ok) return;
    const doc = m.doc as SaveDoc;
    expect(doc.stats.countingWins).toBe(doc.stats.wins);
    const r = validateSaveDoc(doc);
    expect(r.ok ? 'ok' : r.issues).toBe('ok');
  });

  it('loading a v16 slot keeps a pre-v17 backup of it', async () => {
    const { store, storage } = makeStore();
    const old = v16();
    storage.setItem(SLOT_KEYS.A, encodeEnvelope(JSON.stringify(old), 16, 100));
    const doc = await store.load();
    expect(doc?.v).toBe(SAVE_VERSION);
    expect(doc?.stats.countingWins).toBe(old.stats.wins);
    const pre = decodeSlot('A', storage.getItem(preMigrationBackupKey(17)));
    expect(pre.ok && pre.doc).toEqual(old);
  });
});
