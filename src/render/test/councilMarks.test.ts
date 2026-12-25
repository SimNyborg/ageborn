/** The battle view's Council marks sync (queue item 12 prototype): inert on live content, class ranks from research. */
import type { ArtProvider, CompiledContent, ResearchState } from '@/contracts';
import { content as live } from '@/content';
import { withUpgradePaths } from '@/content/upgradePaths';
import { describe, expect, it, vi } from 'vitest';
import { CouncilMarksSync, classRankAt } from '../councilMarks';

const PATHS = withUpgradePaths(live) as CompiledContent;

function owned(content: CompiledContent, ids: string[]): ResearchState {
  return { owned: ids.map((id) => content.research.picks.findIndex((p) => p.id === id)) } as unknown as ResearchState;
}

describe('Council marks sync', () => {
  it("reads a class line's highest rank", () => {
    expect(classRankAt(PATHS, owned(PATHS, []), 'bonker')).toBe(0);
    expect(classRankAt(PATHS, owned(PATHS, ['troops.infantry.weapons']), 'bonker')).toBe(1);
    expect(classRankAt(PATHS, owned(PATHS, ['troops.infantry.weapons']), 'pebbler')).toBe(0);
  });

  it('makes nothing on live content', () => {
    const art = { createCouncilMarks: vi.fn() } as unknown as ArtProvider;
    const sync = new CouncilMarksSync(art, live, () => 'default');
    sync.unit({ root: { addChild: vi.fn() } } as never, 0, 'bonker', owned(live, []));
    sync.turret({ root: { addChild: vi.fn() } } as never, 0, { path: { rank: 1, branch: -1 } } as never, 16);
    expect(art.createCouncilMarks).not.toHaveBeenCalled();
  });
});
