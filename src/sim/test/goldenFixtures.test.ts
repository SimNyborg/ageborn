/**
 * Every golden replay in `src/sim/test/golden` must replay on one of the frozen contents the cross-engine determinism
 * spec knows (`tests/e2e/determinism/entry.ts`, `goldenContents`). A golden recorded on a fixture the spec does not
 * import would fail only in the browser e2e run, which unit vitest never sees (push 32's review, FIX 1).
 */
import { describe, expect, it } from 'vitest';
import type { ReplayDoc } from '@/contracts';
import { goldenContents } from '../../../tests/e2e/determinism/entry';

const FILES = import.meta.glob<ReplayDoc>('./golden/*.json', { eager: true, import: 'default' });

describe('golden replays and the determinism spec', () => {
  it('records every golden file on a content the e2e determinism spec imports', () => {
    const hashes = new Set(goldenContents().map((c) => c.hash));
    expect(Object.keys(FILES).length).toBeGreaterThan(18);
    for (const [file, doc] of Object.entries(FILES)) expect(hashes.has(doc.contentHash), `${file} (${doc.contentHash})`).toBe(true);
  });
});
