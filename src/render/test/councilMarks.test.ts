/** The battle view's Council marks sync (queue item 12 prototype): inert on live content, class ranks from research. */
import type { ArtProvider, CompiledContent, ResearchState } from '@/contracts';
import { content as live } from '@/content';
import { withUpgradePaths } from '@/content/upgradePaths';
import { describe, expect, it, vi } from 'vitest';
import { Container } from 'pixi.js';
import { CouncilMarks } from '@/visuals/councilMarks';
import { CouncilMarksSync, classRankAt, wallCourses } from '../councilMarks';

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

  it('counts the wall courses from the wall picks', () => {
    expect(wallCourses(PATHS, owned(PATHS, []))).toBe(0);
    expect(wallCourses(PATHS, owned(PATHS, ['defences.thick_walls']))).toBe(1);
    expect(wallCourses(PATHS, owned(PATHS, ['defences.keep_walls']))).toBe(1);
    expect(wallCourses(PATHS, owned(PATHS, ['defences.thick_walls', 'defences.keep_walls', 'defences.watchtowers']))).toBe(2);
  });

  /** A provider stand-in that makes the real visuals, as `provider.ts` does (the kind passed through untouched). */
  function provider(): { art: ArtProvider; made: CouncilMarks[] } {
    const made: CouncilMarks[] = [];
    const art = {
      createCouncilMarks: (o: { kind: 'unit' | 'turret' | 'base'; side: 0 | 1; teamPreset: 'default' }) => {
        const m = new CouncilMarks(o.kind, o.side, o.teamPreset);
        made.push(m);
        return m;
      },
    } as unknown as ArtProvider;
    return { art, made };
  }

  it("draws a base's courses from state and raises a new one, hidden once the base falls", () => {
    const { art, made } = provider();
    const sync = new CouncilMarksSync(art, PATHS, () => 'default');
    const base = { root: new Container() };
    sync.base(base, 0, owned(PATHS, []), 'stone', 16);
    expect(made).toHaveLength(0);
    sync.base(base, 0, owned(PATHS, ['defences.thick_walls']), 'stone', 16);
    expect(made).toHaveLength(1);
    expect(base.root.children).toContain(made[0]!.root);
    const spy = vi.spyOn(made[0]!, 'set');
    sync.base(base, 0, owned(PATHS, ['defences.thick_walls', 'defences.keep_walls']), 'stone', 16);
    expect(spy).toHaveBeenCalledWith({ ranks: 2, animate: true });
    sync.base(base, 0, owned(PATHS, ['defences.thick_walls', 'defences.keep_walls']), 'stone', 16, false);
    expect(made[0]!.root.visible).toBe(false);
    expect(made).toHaveLength(1);
  });

  it("gives a turret its age's look and restyles it when it is modernised, without a stamp", () => {
    const { art, made } = provider();
    const sync = new CouncilMarksSync(art, PATHS, () => 'default');
    const turret = { root: new Container() };
    sync.turret(turret, 0, { age: 'stone', path: { rank: 2, branch: -1 } } as never, 16);
    const age = vi.spyOn(made[0]!, 'setAge');
    const set = vi.spyOn(made[0]!, 'set');
    sync.turret(turret, 0, { age: 'medieval', path: { rank: 2, branch: -1 } } as never, 16);
    expect(age).toHaveBeenCalledWith('medieval');
    expect(set).not.toHaveBeenCalled();
    sync.turret(turret, 0, { age: 'medieval', path: { rank: 3, branch: 1 } } as never, 16);
    expect(set).toHaveBeenCalledWith({ ranks: 3, branch: 1, animate: true });
  });
});
