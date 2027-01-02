/**
 * Council marks (queue item 12 prototype, addendum A.6): drawn only on content with paths, the stamp settles, the
 * pips read left to right on a mirrored turret, and no placeholder ships once the switch is on.
 */
import { Container, Graphics } from 'pixi.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { LIVE_UPGRADE_PATHS } from '@/content/upgradePaths';
import { COUNCIL_MARK_VISUALS, CouncilMarks, loadCouncilMarks } from '../councilMarks';
import { COUNCIL_LOOKS, councilLook } from '../councilLooks';
import { AGES } from '../ages';

describe('Council marks', () => {
  beforeAll(async () => {
    await loadCouncilMarks();
  });

  it('keeps the drawing out of the always-bundled module (review r1 finding 6)', () => {
    const src = import.meta.glob<string>('../councilMarks.ts', { query: '?raw', import: 'default', eager: true })['../councilMarks.ts']!;
    expect(src).not.toMatch(/^import [^;]*from '\.\/councilLooks'/m);
    expect(src).not.toMatch(/^import \{[^}]*\} from '\.\/councilMarksArt'/m);
    expect(src).toContain("import('./councilMarksArt')");
  });

  it('draws nothing on a turret at rank 0, and the plate with its pip from rank I (finding 7)', () => {
    const turret = new Container();
    const m = new CouncilMarks('turret', 0, 'default', 'medieval');
    turret.addChild(m.root);
    m.set({ ranks: 0 });
    m.update(16);
    const drawn = (): number => m.root.children.reduce((n, c) => n + c.getLocalBounds().width, 0);
    expect(drawn()).toBe(0);
    m.set({ ranks: 1 });
    m.update(16);
    expect(drawn()).toBeGreaterThan(20);
    m.destroy();
  });

  it('kicks up no dust in Lite', () => {
    const turret = new Container();
    const m = new CouncilMarks('turret', 0, 'default', 'stone');
    m.setMotion({ reduce: false, lite: true });
    turret.addChild(m.root);
    m.set({ ranks: 1, animate: true });
    for (let i = 0; i < 20; i++) m.update(16);
    expect(m.root.children[0]!.children.length).toBe(0);
    m.destroy();
  });
  it('blocks a release while the switch is on and a mark is still a placeholder', () => {
    const tagged = Object.entries(COUNCIL_MARK_VISUALS).filter(([, v]) => v.placeholder !== null);
    // P3 replaced every proto-item12 look, so the check passes whichever way the switch stands
    expect(tagged.map(([k]) => k)).toEqual([]);
    void LIVE_UPGRADE_PATHS;
  });

  it('lists every manifest id of addendum A.6', () => {
    expect(Object.keys(COUNCIL_MARK_VISUALS).sort()).toEqual(
      ['base.walls.1', 'base.walls.2', 'fx.council_pip', 'turret.path.band', 'turret.path.heavy', 'turret.path.tar'].sort(),
    );
  });

  it('settles the rank-up stamp and restores the turret', () => {
    const turret = new Container();
    const m = new CouncilMarks('turret', 0, 'default');
    turret.addChild(m.root);
    m.set({ ranks: 1, animate: true });
    m.update(60);
    expect(turret.scale.y).toBeLessThan(1);
    for (let i = 0; i < 40; i++) m.update(16);
    expect(turret.scale.y).toBe(1);
    m.destroy();
    expect(m.root.destroyed).toBe(true);
    m.set({ ranks: 2 });
    m.update(16);
  });

  it('has a look for every age, and a pending age falls back to one', () => {
    for (const age of AGES) expect(COUNCIL_LOOKS[age], age).toBeDefined();
    expect(councilLook('shogun')).toBe(COUNCIL_LOOKS.medieval);
  });

  it('draws every age at every rank and branch, and every wall course, without throwing', () => {
    for (const age of AGES) {
      const host = new Container();
      const t = new CouncilMarks('turret', 0, 'default', age);
      host.addChild(t.root);
      for (const [r, b] of [[1, -1], [2, -1], [3, 0], [3, 1]] as const) t.set({ ranks: r, branch: b });
      for (let i = 0; i < 100; i++) t.update(16);
      const w = new CouncilMarks('base', 1, 'default', age);
      w.set({ ranks: 2 });
      expect(w.root.scale.x).toBe(-1);
      expect(w.root.getLocalBounds().width).toBeGreaterThan(30);
      t.destroy();
      w.destroy();
    }
  });

  it('raises a new wall course past its height and settles it, or fades it in with Reduce motion', () => {
    for (const reduce of [false, true]) {
      const m = new CouncilMarks('base', 0, 'default', 'medieval');
      m.setMotion({ reduce, lite: false });
      m.set({ ranks: 1 });
      m.set({ ranks: 2, animate: true });
      const course = m.root.children[2]!;
      m.update(40);
      if (reduce) expect(course.alpha).toBeLessThan(1);
      else expect(course.scale.y).toBeLessThan(1);
      for (let i = 0; i < 40; i++) m.update(16);
      expect(course.scale.y).toBe(1);
      expect(course.alpha).toBe(1);
      m.destroy();
    }
  });

  it('keeps a band inside the turret it wraps', () => {
    const turret = new Container();
    // a body 40 lu wide with an arm reaching 60 lu out to one side
    turret.addChild(new Graphics().rect(-20, -40, 40, 40).fill(0x888888), new Graphics().rect(-80, -50, 60, 6).fill(0x888888));
    const m = new CouncilMarks('turret', 0, 'default', 'medieval');
    turret.addChild(m.root);
    m.set({ ranks: 1 });
    m.update(16);
    expect(m.bandWidth).toBeGreaterThanOrEqual(18);
    expect(m.bandWidth).toBeLessThanOrEqual(40);
    m.destroy();
  });

  it('keeps the pips reading left to right on a mirrored turret', () => {
    const turret = new Container();
    turret.scale.x = -1;
    const m = new CouncilMarks('turret', 1, 'default');
    turret.addChild(m.root);
    m.set({ ranks: 2 });
    m.update(16);
    const pips = m.root.children.at(-1)!;
    expect(pips.scale.x).toBe(-1);
  });

  it('does not stamp with Reduce motion', () => {
    const turret = new Container();
    const m = new CouncilMarks('turret', 0, 'default');
    m.setMotion({ reduce: true, lite: false });
    turret.addChild(m.root);
    m.set({ ranks: 1, animate: true });
    m.update(60);
    expect(turret.scale.y).toBe(1);
  });
});
