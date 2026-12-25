import type { SimEvent } from '@/contracts';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { FakeSim } from '@/contracts/fakes/sim';
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { BattleView } from '../battleView';
import type { LabelFactory } from '../feel/numbers';
import { CROWD_SPREAD_SHARE, crowdTargets, spreadShare, stepSpread, type CrowdUnit } from '../crowdSpread';

const u = (id: number, x: number, o: Partial<CrowdUnit> = {}): CrowdUnit => ({ id, side: 0, x, air: false, widthLu: 30, free: true, crowded: false, ...o });

describe('item 57 R1: the drawn spread of a crowd', () => {
  it('five units at one x get five different offsets within a third of a body either way', () => {
    const t = crowdTargets([u(3, 691), u(4, 691), u(5, 690), u(6, 692), u(7, 691)]);
    expect(t.size).toBe(5);
    const v = [...t.values()].sort((a, b) => a - b);
    for (const x of v) expect(Math.abs(x)).toBeLessThanOrEqual(CROWD_SPREAD_SHARE * 30 + 1e-9);
    for (let i = 1; i < v.length; i++) expect((v[i] as number) - (v[i - 1] as number)).toBeGreaterThan(1.5);
  });

  it('neighbouring ids land apart; the share stays in -1..1', () => {
    for (let id = 1; id < 400; id++) {
      expect(Math.abs(spreadShare(id))).toBeLessThanOrEqual(1);
      expect(Math.abs(spreadShare(id) - spreadShare(id + 1))).toBeGreaterThan(0.2);
    }
  });

  it('spread units only: a lone unit, foes, a flyer over a walker, and a unit in a duel stay on their x', () => {
    expect(crowdTargets([u(1, 500), u(2, 560)]).size).toBe(0);
    expect(crowdTargets([u(1, 500), u(2, 500, { side: 1 })]).size).toBe(0);
    expect(crowdTargets([u(1, 500), u(2, 500, { air: true })]).size).toBe(0);
    const t = crowdTargets([u(1, 500, { free: false }), u(2, 500)]);
    expect(t.has(1)).toBe(false);
    expect(t.has(2)).toBe(true);
  });

  it('keeps a crowd until it has parted clearly (no flicker at the edge)', () => {
    // 20 lu apart: not crowded at first (under half of 30 is 15), but one that was crowded stays so (under 24)
    expect(crowdTargets([u(1, 500), u(2, 520)]).size).toBe(0);
    expect(crowdTargets([u(1, 500, { crowded: true }), u(2, 520, { crowded: true })]).size).toBe(2);
    expect(crowdTargets([u(1, 500, { crowded: true }), u(2, 530, { crowded: true })]).size).toBe(0);
  });

  it('eases in over about 300 ms, then holds still while the crowd marches (no foot slide)', () => {
    let x = 0;
    for (let t = 0; t < 300; t += 1000 / 60) x = stepSpread(x, 10, 1000 / 60);
    expect(x).toBeGreaterThan(9.3);
    for (let t = 0; t < 200; t += 1000 / 60) x = stepSpread(x, 10, 1000 / 60);
    expect(x).toBe(10);
    const held = x;
    for (let t = 0; t < 1000; t += 1000 / 60) x = stepSpread(x, 10, 1000 / 60);
    expect(x).toBe(held);
    // a pause holds it too
    expect(stepSpread(4, 10, 0)).toBe(4);
  });
});

describe('item 57 R1: the spread in the battle view', () => {
  const labels: LabelFactory = () => {
    const root = new Container();
    return { root, setText: (t) => (root.label = t), setStyle: () => {} };
  };
  const spawn = (id: number, x: number): SimEvent => ({ tick: 1, e: 'unitSpawned', id, side: 0, card: 'bonker', x, summoned: false, level: 1 });

  it('two units at one sim x are drawn apart; a lone one is drawn on its x; the sim x is untouched', () => {
    const sim = new FakeSim({ events: [spawn(1, 300_000), spawn(2, 300_000), spawn(3, 600_000)] });
    const view = new BattleView({ sim, art: new FakeArtProvider(), audio: new FakeAudio(), labelFactory: labels, settings: { graphics: 'high' } });
    view.resize(1280, 720);
    for (let i = 0; i < 4; i++) view.onEvents(sim.step([]));
    for (let i = 0; i < 40; i++) view.render(0, 1000 / 60);
    const d = new Map(view.stagingDebug().map((x) => [x.id, x]));
    const off = (id: number): number => (d.get(id)?.drawX ?? NaN) - (d.get(id)?.simX ?? NaN);
    expect(d.get(1)?.simX).toBe(d.get(2)?.simX);
    expect(Math.abs(off(1) - off(2))).toBeGreaterThan(3);
    expect(off(3)).toBeCloseTo(0, 6);
    // held: more frames do not move the drawn offsets
    const o1 = off(1);
    for (let i = 0; i < 30; i++) view.render(0, 1000 / 60);
    const d2 = view.stagingDebug().find((x) => x.id === 1)!;
    expect(d2.drawX - d2.simX).toBeCloseTo(o1, 6);
  });

  it('five free units at one x are fanned out over at least 0.6 of a drawn body, end to end, and held there', () => {
    const ids = [1, 2, 3, 4, 5];
    const sim = new FakeSim({ events: ids.map((id) => spawn(id, 300_000)) });
    const view = new BattleView({ sim, art: new FakeArtProvider(), audio: new FakeAudio(), labelFactory: labels, settings: { graphics: 'high' } });
    view.resize(1280, 720);
    for (let i = 0; i < 4; i++) view.onEvents(sim.step([]));
    for (let i = 0; i < 40; i++) view.render(0, 1000 / 60);
    const rows = view.stagingDebug().filter((x) => ids.includes(x.id));
    expect(new Set(rows.map((r) => r.simX)).size).toBe(1);
    const body = rows[0]!.body;
    const drawnWidth = Math.max(rows[0]!.sizeLu, body ? Math.min(body.front + body.back, rows[0]!.sizeLu * 1.5) : 0);
    const xs = rows.map((r) => r.drawX).sort((a, b) => a - b);
    expect(xs[4]! - xs[0]!).toBeGreaterThanOrEqual(0.6 * drawnWidth);
    // no two drawn on top of each other
    for (let i = 1; i < 5; i++) expect(xs[i]! - xs[i - 1]!).toBeGreaterThan(0.08 * drawnWidth);
    // the spread follows the staging's own order (the two never cancel): drawn order = staged order
    const staged = [...rows].sort((a, b) => a.simX + a.stageX - (b.simX + b.stageX) || a.id - b.id).map((r) => r.id);
    const drawn = [...rows].sort((a, b) => a.drawX - b.drawX).map((r) => r.id);
    expect(drawn).toEqual(staged);
    const before = rows.map((r) => r.drawX - r.simX);
    for (let i = 0; i < 30; i++) view.render(0, 1000 / 60);
    const after = view.stagingDebug().filter((x) => ids.includes(x.id)).map((r) => r.drawX - r.simX);
    after.forEach((o, i) => expect(o).toBeCloseTo(before[i]!, 6));
  });
});

describe('item 57 R1 round 2: slots in the staged order', () => {
  it('a cluster is fanned out across the drawn body (not the torso), in the staged order, whatever the ids', () => {
    // the torso is 28 lu, the drawn body 36: the outer slots sit at about ±0.35 of 36
    const mk = (id: number, staged: number): CrowdUnit => u(id, 700, { widthLu: 28, spreadLu: 36, stagedX: staged });
    const t = crowdTargets([mk(9, 708), mk(2, 692), mk(5, 700)]);
    expect(t.get(2)!).toBeLessThan(t.get(5)!);
    expect(t.get(5)!).toBeLessThan(t.get(9)!);
    expect(t.get(9)! - t.get(2)!).toBeGreaterThan(0.6 * 36);
    for (const v of t.values()) expect(Math.abs(v)).toBeLessThanOrEqual(CROWD_SPREAD_SHARE * 36 + 1e-9);
  });

  it('a unit in a duel keeps its place but holds its slot, so a free neighbour steps away from it', () => {
    const t = crowdTargets([u(1, 500, { free: false, stagedX: 495 }), u(2, 500, { stagedX: 503 })]);
    expect(t.has(1)).toBe(false);
    expect(t.get(2)!).toBeGreaterThan(0);
  });

  it('a long cluster keeps its order: the per-id nudge never swaps neighbours', () => {
    for (const m of [2, 3, 5, 8, 12, 20]) {
      const list = Array.from({ length: m }, (_, k) => u(100 + k * 7, 700, { stagedX: 700 + k }));
      const t = crowdTargets(list);
      for (let k = 1; k < m; k++) expect(t.get(100 + k * 7)!).toBeGreaterThan(t.get(100 + (k - 1) * 7)!);
    }
  });
});
