/**
 * The state hash's tags (DESIGN B3 step 17, A18.17.13; PLAN-3 6.1 item 2): every optional state block in
 * `src/sim/hashState.ts` is hashed behind its own negative tag, so a block that is present can never hash like another
 * block or like its absence. Two tracks once picked the same block (UPGRADES-12 and LEAD-PROTO, −71 to −73); this test
 * fails on any tag used twice, and checks the reserved blocks the lead assigned (drop 3 −81 to −89, the Samurai −91 to
 * −93, A18.17.18 and B15.5).
 */
import { describe, expect, it } from 'vitest';

const SOURCE = Object.values(import.meta.glob<string>('../hashState.ts', { query: '?raw', import: 'default', eager: true }))[0] ?? '';

/** Every negative literal fed to the hash (`h.int(-81)`, `.int(-82)`), in source order. */
function hashTags(src: string): number[] {
  return [...src.matchAll(/\.int\(\s*-(\d+)\s*\)/g)].map((m) => -Number(m[1]));
}

/** The tags used more than once. */
function repeatedTags(tags: readonly number[]): number[] {
  const seen = new Set<number>();
  const twice = new Set<number>();
  for (const t of tags) (seen.has(t) ? twice : seen).add(t);
  return [...twice].sort((a, b) => b - a);
}

describe('hash tags (hashState.ts)', () => {
  const tags = hashTags(SOURCE);

  it('reads the source', () => {
    expect(SOURCE).toContain('export function hashState');
    expect(tags.length).toBeGreaterThan(20);
  });

  it('uses no tag twice', () => {
    expect(repeatedTags(tags)).toEqual([]);
  });

  it('catches a repeated tag', () => {
    expect(repeatedTags(hashTags('h.int(-71).int(1); x.int(-72); h.int(-71);'))).toEqual([-71]);
    expect(repeatedTags(hashTags('h.int(-81).int(-82).int( -83 )'))).toEqual([]);
  });

  it('hashes the drop-3 and Samurai slots under their assigned tags', () => {
    // A18.17.18, B15.5: −81 coverOffUntil, −82 diveReadyTick, −83 diveAt, −84 diveLockTick; the Samurai −91 draw.
    for (const t of [-81, -82, -83, -84, -91]) expect(tags, String(t)).toContain(t);
    // Tags from −81 to −99 belong to drop 3 (−81 to −89) and the Samurai (−91 to −93); −90 and −94 to −99 are no one's.
    const stray = tags.filter((t) => t <= -81 && t >= -99 && !(t >= -89 || (t <= -91 && t >= -93)));
    expect(stray).toEqual([]);
  });
});
