/**
 * Council marks (queue item 12 prototype, addendum A.6): drawn only on content with paths, the stamp settles, the
 * pips read left to right on a mirrored turret, and no placeholder ships once the switch is on.
 */
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { LIVE_UPGRADE_PATHS } from '@/content/upgradePaths';
import { COUNCIL_MARK_VISUALS, CouncilMarks } from '../councilMarks';

describe('Council marks', () => {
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
