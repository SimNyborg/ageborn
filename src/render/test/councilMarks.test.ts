/** The battle view's Council marks sync (queue item 12 prototype): inert on live content, class ranks from research. */
import type { ArtProvider, CompiledContent, ResearchState } from '@/contracts';
import { content as live } from '@/content';
import { withUpgradePaths } from '@/content/upgradePaths';
import { describe, expect, it, vi } from 'vitest';
import { Container } from 'pixi.js';
import { CouncilMarks } from '@/visuals/councilMarks';
import { CouncilMarksSync } from '../councilMarks';
import { barWidthLu } from '../healthbars';
import { CARRIER_LEAD_LU, CouncilMarksSyncImpl, classRankAt, pickCarrier, wallCourses } from '../councilMarksSync';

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
    const sync = new CouncilMarksSyncImpl(art, PATHS, () => 'default');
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
    const sync = new CouncilMarksSyncImpl(art, PATHS, () => 'default');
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

  it("marks only the enemy's ranked lines, one plate each on its leader's HP bar row (review r2)", () => {
    const { art } = provider();
    const sync = new CouncilMarksSyncImpl(art, PATHS, () => 'default');
    const layer = new Container();
    const troop = (x: number) => {
      const root = new Container();
      root.x = x;
      root.y = 10;
      layer.addChild(root);
      return { root, play: vi.fn(), anchors: { head: { x: 0, y: -50 } } } as unknown as import('@/contracts').UnitView;
    };
    const research = owned(PATHS, ['troops.infantry.weapons', 'troops.infantry.mail', 'troops.ranged.weapons']);
    // side 0 is the player's: no plate at all
    sync.unit(troop(100), 0, 'bonker', research);
    sync.unit(troop(120), 0, 'pebbler', research);
    // side 1 faces left: its leader is the lowest x
    const a = troop(900);
    const b = troop(860);
    const c = troop(880);
    sync.unit(a, 1, 'bonker', research);
    sync.unit(b, 1, 'bonker', research);
    sync.unit(c, 1, 'pebbler', research);
    for (let i = 0; i < 20; i++) sync.tick(i * 16);
    const plates = layer.children.filter((ch) => ch.label === 'council.unit');
    expect(plates).toHaveLength(3);
    const shown = plates.filter((p) => p.alpha > 0.99);
    expect(shown).toHaveLength(2);
    // each sits left of its leader's HP bar (bar width 30-84 lu, centred), on the bar's row (12 lu over the head)
    const bonkerBar = barWidthLu(PATHS.economy.sizes[PATHS.units['bonker']!.size] ?? 24);
    const inf = shown.find((p) => p.x < 860)!;
    expect(inf.x).toBeCloseTo(860 - bonkerBar / 2 - 17, 5);
    expect(inf.y).toBeCloseTo(10 - 50 - 12 + 2.6, 5);
    // the leader dies: the plate fades over to the next troop of its line
    b.play('die');
    for (let i = 20; i < 40; i++) sync.tick(i * 16);
    expect(plates.filter((p) => p.alpha > 0.99).map((p) => Math.round(p.x + bonkerBar / 2 + 17))).toContain(900);
  });

  it('keeps the plate on its carrier while two troops pass each other', () => {
    const a = { root: { x: 100 }, dead: false };
    const b = { root: { x: 90 }, dead: false };
    const line = { side: 0 as const, troops: [a, b], carrier: null as unknown };
    pickCarrier(line);
    expect(line.carrier).toBe(a);
    let swaps = 0;
    for (let t = 0; t < 60; t++) {
      // they trade the lead every few ticks, never by the carrier lead
      b.root.x = 100 + (t % 6 < 3 ? -12 : 12);
      const before = line.carrier;
      pickCarrier(line);
      if (line.carrier !== before) swaps++;
    }
    expect(swaps).toBe(0);
    b.root.x = 100 + CARRIER_LEAD_LU + 1;
    pickCarrier(line);
    expect(line.carrier).toBe(b);
  });
});
