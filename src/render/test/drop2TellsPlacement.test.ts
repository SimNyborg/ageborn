/**
 * DROP2-TELLS round 2: where two drop-2 tells land on real battles (the real sim on the drop content, the real art,
 * the sigfx page's `r.driller` and `r.mantlet`). The Focus pip stands over the Driller's weapon tip, below both troops'
 * HP bars with room to spare, at every step and against a low and a tall target; a plate Shield Wall's edge runs from
 * the rear shield's face to the front one's, at shield height on the bearers' drawn bodies.
 * (A render test may cross layers: it runs the sim the view watches.)
 */
import { contentFor } from '@/content/drops';
import { FakeAudio } from '@/contracts/fakes/audio';
import { REAL_SCENES, RealRun } from '@/dev/sigfx/real';
import { FOCUS_PIP_Y } from '@/visuals/effects/signatureRecipes';
import { createArtProvider } from '@/visuals/provider';
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { BattleView } from '../battleView';
import { BAR_HEIGHT_PX } from '../healthbars';
import type { SigUnit } from '../signatureFeel';

const CONTENT = contentFor({ signatures: 2 });
const labels = (() => {
  const root = new Container();
  return { root, setText: () => {}, setStyle: () => {} };
}) as never;

interface Internals {
  particles: { emit: (...a: unknown[]) => unknown };
  units: Map<number, SigUnit>;
  sigOverlay: { host: { barTop(u: SigUnit): number } };
  camera: { scale: number };
  layers: { vfx: Container };
}

function battle(scene: string) {
  const run = new RealRun(REAL_SCENES[scene]!, CONTENT);
  const view = new BattleView({ sim: run.sim, art: createArtProvider({ warn: () => {}, dpr: 1 }), audio: new FakeAudio(), labelFactory: labels, settings: { graphics: 'high' } } as never);
  view.resize(844, 390);
  return { run, view, v: view as unknown as Internals };
}

describe('DROP2-TELLS placements on real battles', () => {
  it('the Focus pip stands over the weapon tip, at least 8 lu below both HP bars, at every step, low and tall target', () => {
    const { run, view, v } = battle('r.driller');
    const seen: { tick: number; target: number; clear: number }[] = [];
    const emit = v.particles.emit.bind(v.particles);
    v.particles.emit = (id: unknown, n: unknown, p: unknown, at: unknown, o: unknown) => {
      if (id === 'fx.focus_heat') {
        const opts = (o as { opts?: Record<string, number> }).opts ?? {};
        const pt = at as { x: number; y: number };
        const driller = v.units.get(1);
        // the heat's target: the Driller's current one (the sim's attack state)
        const u = run.sim.state.units.find((x) => x.id === 1);
        const target = v.units.get(u?.attacks[0]?.targetId ?? -1);
        if (driller && target && !opts['reset']) {
          const barLu = BAR_HEIGHT_PX / v.camera.scale;
          const lowestBar = Math.max(v.sigOverlay.host.barTop(driller), v.sigOverlay.host.barTop(target)) + barLu;
          seen.push({ tick: run.sim.state.tick, target: target.id, clear: pt.y + (opts['pipY'] ?? FOCUS_PIP_Y) - lowestBar });
        }
      }
      return emit(id, n, p, at, o);
    };
    while (!run.done && run.sim.state.tick < 175) {
      view.onEvents(run.step());
      view.render(0, 50);
    }
    // steps 2 to 5 on the low Riveter (2) and step 2 on the tall Tractor (3)
    expect(seen.filter((s) => s.target === 2).length).toBeGreaterThanOrEqual(4);
    expect(seen.some((s) => s.target === 3)).toBe(true);
    for (const s of seen) expect(s.clear, `tick ${s.tick}`).toBeGreaterThanOrEqual(8 - 1e-6);
    view.destroy();
  });

  it('a plate Shield Wall\'s edge runs from the rear shield\'s face to the front one\'s, at shield height', () => {
    const { run, view, v } = battle('r.mantlet');
    for (let t = 0; t < 40; t++) {
      view.onEvents(run.step());
      view.render(0, 50);
    }
    const edge = v.layers.vfx.children.find((c) => c.label === 'fx.formation_band');
    expect(edge).toBeDefined();
    const [a, b] = [v.units.get(1)!, v.units.get(2)!];
    const rear = a.drawX < b.drawX ? a : b;
    const lead = rear === a ? b : a;
    // it starts on the rear bearer's body, between its feet and its head, just ahead of its centre
    // (the edge starts 7 lu before the rear face and ends 7 lu past the front one, so it spans both shields)
    expect(edge!.x).toBeGreaterThan(rear.view.root.x - 8);
    expect(edge!.x).toBeLessThan(rear.view.root.x + rear.sizeLu * 0.6);
    expect(edge!.y).toBeLessThan(rear.view.root.y);
    expect(edge!.y).toBeGreaterThan(rear.view.root.y + rear.view.anchors.head.y);
    // and reaches the front bearer's face: the root's stretch is the gap over 100 lu
    const reach = edge!.x + Math.cos(edge!.rotation) * edge!.scale.x * 100;
    expect(reach).toBeGreaterThan(lead.view.root.x);
    expect(reach).toBeLessThan(lead.view.root.x + lead.sizeLu * 0.6 + 8);
    view.destroy();
  });
});
