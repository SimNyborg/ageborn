/**
 * Save v21 (queue item 41, design 6.4): the optional Daily leaderboard `board`, absent until the player joins. The
 * step is forward-safe: it reads and writes only `board` and `v`, so it applies on top of whatever the reserved
 * versions 18-20 turn out to do when their branches merge.
 */
import { describe, expect, it } from 'vitest';
import type { BoardSave, SaveDoc } from '@/contracts';
import { migrate, SAVE_VERSION, SAVE_VERSIONS } from '../migrations';
import { v21 } from '../migrations/v21';
import { validateSaveDoc } from '../schema';
import { encodeSaveCode, importSaveCode } from '../exportImport';
import { currentFixture, SAVE_FIXTURES } from './helpers';

type Doc = SaveDoc & Record<string, unknown>;
const up = (d: unknown): Doc => v21.up!(JSON.parse(JSON.stringify(d))) as Doc;

const BOARD: BoardSave = {
  secret: 'ABCDEFGHJKMNPQRSTUVWXYZ23',
  publicId: '8f3a19c2d4e5b6a7',
  sign: { a: 'flint', b: 'marmot', n: 27 },
  joinedAt: 1_800_000_000_000,
  runs: [{ date: '2027-03-14', difficulty: 'warlord', attempt: 'att-1', status: 'listed', points: 368, place: 134 }],
  outbox: [
    {
      attempt: 'att-2',
      token: 'tok',
      date: '2027-03-14',
      difficulty: 'veteran',
      deadline: 1_800_000_900_000,
      commands: [
        [12, { t: 'train', side: 0, card: 'stone_clubber' } as never],
        [400, { t: 'retreat', side: 0 }],
      ],
      claim: { hash: 123456, outcome: { winner: 1, reason: 'retreat', tick: 400, baseHpBp: [10_000, 10_000] } },
    },
  ],
  seasons: [{ key: '2027-02', place: 12, points: 2_400 }],
};

describe('save v21: the Daily leaderboard', () => {
  it('is the version this build writes', () => {
    expect(SAVE_VERSION).toBe(21);
    expect(SAVE_VERSIONS.map((s) => s.v).slice(-4)).toEqual([18, 19, 20, 21]);
  });

  it('adds nothing to an older doc and changes no other field', () => {
    const before = SAVE_FIXTURES[20] as Doc;
    const after = up(before);
    expect(after.v).toBe(21);
    expect('board' in after).toBe(false);
    expect({ ...after, v: 20 }).toEqual(before);
  });

  it('applies on top of any lower version: from v1 and v17 through the whole chain, the result validates', () => {
    for (const from of [1, 10, 17, 20]) {
      const m = migrate(SAVE_FIXTURES[from]);
      expect(m).toMatchObject({ ok: true, to: 21 });
      if (!m.ok) continue;
      const r = validateSaveDoc(m.doc);
      expect(r.ok ? 'ok' : r.issues).toBe('ok');
    }
  });

  it('ignores fields other versions may add (forward-safe)', () => {
    const doc = { ...(SAVE_FIXTURES[20] as Doc), mint42Field: { x: 1 }, marks: [1, 2] };
    const after = up(doc);
    expect(after['mint42Field']).toEqual({ x: 1 });
    expect(after['marks']).toEqual([1, 2]);
  });

  it('is idempotent, keeps a board object and drops a board that is not one', () => {
    const joined = up({ ...(SAVE_FIXTURES[20] as Doc), board: BOARD });
    expect(joined.board).toEqual(BOARD);
    expect(up(joined)).toEqual(joined);
    for (const bad of [null, 'code', 7, [BOARD]]) expect('board' in up({ ...(SAVE_FIXTURES[20] as Doc), board: bad })).toBe(false);
  });

  it('validates a joined save, and drops a broken board instead of refusing the save', () => {
    const ok = validateSaveDoc({ ...currentFixture(), board: BOARD });
    expect(ok.ok ? ok.value.board : ok.issues).toEqual(BOARD);
    for (const broken of [{ ...BOARD, secret: 'short' }, { ...BOARD, sign: { a: 'flint', b: 'marmot', n: 7 } }, { nope: true }]) {
      const r = validateSaveDoc({ ...currentFixture(), board: broken });
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.value.board).toBeUndefined();
    }
    // a broken run list or outbox falls back to empty and keeps the place
    const r = validateSaveDoc({ ...currentFixture(), board: { ...BOARD, runs: 'x', outbox: [1] } });
    expect(r.ok && r.value.board ? [r.value.board.runs, r.value.board.outbox, r.value.board.sign] : null).toEqual([[], [], BOARD.sign]);
  });

  it('the export carries the board, and an import brings it back', () => {
    const doc = { ...currentFixture(), board: BOARD };
    const back = importSaveCode(encodeSaveCode(doc));
    expect(back.ok ? back.value.board : back).toEqual(BOARD);
  });
});
