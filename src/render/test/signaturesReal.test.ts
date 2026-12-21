/**
 * The signature tells on real battles (DESIGN A18.17, queue items 51 and 52, drop 1; view-1.md task 5): the real sim
 * on the drop-1 content (`contentFor({ signatures: 1 })`) plays the dev page's real scenes (`src/dev/sigfx/real.ts`),
 * and the event mapper turns their events into each family's tell. So every tell the view draws fires on what the sim
 * really emits, not only on hand-written streams; and none of it storms (one effect a family per beat).
 * (A render test may cross layers: it runs the sim the view watches.)
 */
import type { SimEvent } from '@/contracts';
import { contentFor } from '@/content/drops';
import { mulberry32 } from '@/core';
import { REAL_SCENES, RealRun } from '@/dev/sigfx/real';
import { describe, expect, it } from 'vitest';
import { EventMapper, type UnitInfo } from '../eventMapper';
import { defaultFeelConfig } from '../feelConfig';
import type { ViewAction } from '../types';

const DROP1 = contentFor({ signatures: 1 });

interface Played {
  /** Effects by id, with the ticks they started. */
  fx: Map<string, number[]>;
  /** The sim's events by kind. */
  events: Map<string, number>;
  /** The formation kinds the view's state held at some point, and the most charging at once. */
  formations: Set<string>;
  charging: number;
  smallNumbers: number;
}

/** Runs a real scene to its end through the event mapper, as the battle view would feed it. */
function play(name: string): Played {
  const scene = REAL_SCENES[name];
  if (!scene) throw new Error(name);
  const run = new RealRun(scene, DROP1);
  const mapper = new EventMapper({ content: DROP1, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
  // the battle view keeps a fallen unit's entry while it falls: the mapper may still ask about it
  const known = new Map<number, UnitInfo>();
  const p: Played = { fx: new Map(), events: new Map(), formations: new Set(), charging: 0, smallNumbers: 0 };
  while (!run.done) {
    for (const u of run.sim.state.units) known.set(u.id, { side: u.side, card: u.card, x: u.x / 1000, maxHp: u.maxHp });
    const evs: readonly SimEvent[] = run.step();
    for (const u of run.sim.state.units) if (!known.has(u.id)) known.set(u.id, { side: u.side, card: u.card, x: u.x / 1000, maxHp: u.maxHp });
    mapper.tick = run.sim.state.tick;
    const out: ViewAction[] = mapper.map(evs, (id) => known.get(id));
    for (const e of evs) p.events.set(e.e, (p.events.get(e.e) ?? 0) + 1);
    for (const a of out) {
      if (a.a === 'fx') p.fx.set(a.effectId, [...(p.fx.get(a.effectId) ?? []), run.sim.state.tick]);
      if (a.a === 'number' && a.small) p.smallNumbers++;
    }
    for (const f of mapper.sig.formations.values()) p.formations.add(f.kind);
    p.charging = Math.max(p.charging, mapper.sig.charging.size);
  }
  return p;
}

const count = (p: Played, id: string): number => p.fx.get(id)?.length ?? 0;

describe('signature tells on real battles (drop-1 content, the real sim)', () => {
  it('a Shield Wall under fire: the glance at the shield, the arc over the covered, the wall\'s band and glyph', () => {
    const p = play('r.wall');
    expect(p.formations.has('shieldWall')).toBe(true);
    expect(count(p, 'fx.cover_glance')).toBeGreaterThan(0);
    expect(count(p, 'fx.cover_arc')).toBeGreaterThan(0);
    // one glance a shield a beat: never more glances than the sim's glanced events, arcs far fewer
    expect(count(p, 'fx.cover_glance')).toBeLessThanOrEqual(p.events.get('glanced') ?? 0);
    expect(count(p, 'fx.cover_arc')).toBeLessThan(count(p, 'fx.cover_glance'));
    // a shot the troop's own shield caught shows its smaller number
    expect(p.smallNumbers).toBeGreaterThan(0);
  });

  it('Momentum: troops charge in a Wedge and land the charge hit', () => {
    for (const name of ['r.charge', 'r.chariot', 'r.knight']) {
      const p = play(name);
      expect(p.charging, name).toBeGreaterThan(0);
      expect(p.formations.has('wedge'), name).toBe(true);
      expect(count(p, 'fx.charge_hit'), name).toBeGreaterThan(0);
      expect(count(p, 'fx.charge_hit'), name).toBeLessThanOrEqual(p.events.get('charged') ?? 0);
    }
  });

  it('Hardened clinks small hits; Shatter breaks shields and hides', () => {
    const hard = play('r.hard');
    expect(count(hard, 'fx.hardened_clink')).toBeGreaterThan(0);
    expect(count(hard, 'fx.shatter')).toBeGreaterThan(0);
    expect(hard.smallNumbers).toBeGreaterThan(0);
    const shatter = play('r.shatter');
    expect(count(shatter, 'fx.shatter')).toBeGreaterThan(0);
  });

  it('Shove: the dust along the push and the slide; formations of beasts and spears form', () => {
    expect(count(play('r.shove'), 'fx.shove_dust')).toBeGreaterThan(0);
    expect(play('r.pack').formations.has('pack')).toBe(true);
    expect(play('r.phalanx').formations.has('phalanx')).toBe(true);
  });
});
