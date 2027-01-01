/**
 * POLISH-PERF D13: an age family's clouds (all but the heap) bake on a canvas of their own, no bigger than the three
 * shapes, and it goes once no drifting cloud shows the family; the heap stays on the shared atlas as before.
 */
import { Texture } from 'pixi.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProceduralBackdropView, type BackdropTextures } from '../adapters/procedural/backdropView';
import { bakeStrip, PartBaker, type BakedStrip } from '../bake';
import { cloudPart, type CloudSet } from '../backdrops/sky';
import { FX_ZONES } from '../effects/sprites';
import { getPart } from '../parts/registry';

/** A canvas stand-in for Node: any 2D call is a no-op; the made canvases are kept. */
function fakeCanvases() {
  const made: { width: number; height: number }[] = [];
  const ctx = new Proxy({}, { get: () => () => undefined, set: () => true });
  const canvasFactory = (w: number, h: number): HTMLCanvasElement => {
    const c = { width: w, height: h, getContext: () => ctx };
    made.push(c);
    return c as unknown as HTMLCanvasElement;
  };
  return { made, canvasFactory };
}

const PX = 1.8285714285714285; // 1280 x 720 and 844 x 390 at DPR 2
const parts = (set: CloudSet) => [0, 1, 2].map((i) => getPart(cloudPart(set, i))!);

describe('cloud strips (POLISH-PERF D13)', () => {
  beforeEach(() => {
    vi.stubGlobal('Path2D', class {
      addPath(): void {}
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('bakes a set stacked on one canvas as wide as its widest shape, each texture placed as the shared baker places it', () => {
    const { made, canvasFactory } = fakeCanvases();
    const strip = bakeStrip(parts('bank'), FX_ZONES, PX, 'cloud.bank', canvasFactory);
    const shared = new PartBaker({ pxPerLu: PX, canvasFactory });
    const ref = parts('bank').map((p) => shared.get(p, FX_ZONES));
    const canvas = made[0]!;
    // the widest bank cloud is 536 px here: on the shared runtime pages it took a 1,024 px page (4 MB, 8 with the GPU copy)
    expect(canvas.width).toBe(Math.max(...ref.map((r) => Math.round(r.main.width * PX))));
    expect(canvas.width).toBe(536);
    expect(canvas.height).toBe(ref.reduce((a, r) => a + Math.round(r.main.height * PX), 0));
    expect(strip.bytes).toBe(canvas.width * canvas.height * 4);
    expect(strip.bytes).toBeLessThan(0.4e6);
    let y = 0;
    strip.parts.forEach((b, k) => {
      const r = ref[k]!;
      expect(b.origin).toEqual(r.origin);
      expect(b.bounds).toEqual(r.bounds);
      expect([b.main.width, b.main.height]).toEqual([r.main.width, r.main.height]);
      expect([b.main.frame.x, b.main.frame.y]).toEqual([0, y]);
      y += b.main.height;
      expect([b.team, b.over, b.white]).toEqual([null, null, Texture.EMPTY]);
    });
    // let go of: the canvas is emptied and its source destroyed
    const source = strip.parts[0]!.main.source;
    strip.destroy();
    expect([canvas.width, canvas.height]).toEqual([0, 0]);
    expect(source.destroyed).toBe(true);
    strip.destroy();
  });

  it('hands out empty textures with the right bounds without a DOM', () => {
    const strip = bakeStrip(parts('lens'), FX_ZONES, PX, 'cloud.lens', () => null);
    expect(strip.bytes).toBe(0);
    expect(strip.parts.map((p) => p.main)).toEqual([Texture.EMPTY, Texture.EMPTY, Texture.EMPTY]);
    const shared = new PartBaker({ pxPerLu: PX, canvasFactory: () => null });
    expect(strip.parts.map((p) => p.origin)).toEqual(parts('lens').map((p) => shared.get(p, FX_ZONES).origin));
  });

  it("a battle view bakes a family's strip when its clouds first show and lets go of it once none does", () => {
    const { canvasFactory } = fakeCanvases();
    const painted = { tex: Texture.EMPTY, ambient: [] };
    const textures = { layer: () => painted, ground: () => painted, verge: () => painted, prefetch: () => undefined, version: 0 } as unknown as BackdropTextures;
    const view = new ProceduralBackdropView({ left: 'stone', right: 'stone', arena: 'tar_pits', textures, baker: new PartBaker({ pxPerLu: PX, canvasFactory }), quality: 'high', seed: 1 });
    const v = view as unknown as { cloudStrips: Map<CloudSet, { strip: BakedStrip }>; cloudParts: string[] };
    const sets = (): string[] => [...v.cloudStrips.keys()].sort();
    // Stone: the heap, on the shared atlas
    expect(sets()).toEqual([]);
    const both = (age: 'medieval' | 'gunpowder' | 'industrial' | 'future'): void => {
      for (const side of [0, 1] as const) {
        view.wipe(side, age, 10);
        view.update(20);
      }
    };
    both('medieval');
    expect(sets()).toEqual(['tower']);
    const tower = v.cloudStrips.get('tower')!.strip;
    const gone = vi.spyOn(tower, 'destroy');
    // Gunpowder is the same family: the same strip
    both('gunpowder');
    expect(v.cloudStrips.get('tower')!.strip).toBe(tower);
    // Industrial: the bank set's strip, and the tower set's goes
    both('industrial');
    expect(sets()).toEqual(['bank']);
    expect(gone).toHaveBeenCalledTimes(1);
    expect(v.cloudParts.every((id) => id.startsWith('bd.cloud.bank.'))).toBe(true);
    both('future');
    expect(sets()).toEqual(['lens']);
    const lens = vi.spyOn(v.cloudStrips.get('lens')!.strip, 'destroy');
    view.destroy();
    expect(lens).toHaveBeenCalledTimes(1);
    expect(sets()).toEqual([]);
  });

  const battle = (scene?: (age: string) => unknown) => {
    const { canvasFactory } = fakeCanvases();
    const painted = { tex: Texture.EMPTY, ambient: [] };
    const textures = { layer: () => painted, ground: () => painted, verge: () => painted, prefetch: () => undefined, version: 0, ...(scene ? { scene } : {}) } as unknown as BackdropTextures;
    const view = new ProceduralBackdropView({ left: 'stone', right: 'stone', arena: 'tar_pits', textures, baker: new PartBaker({ pxPerLu: PX, canvasFactory }), quality: 'high', seed: 1 });
    const v = view as unknown as { cloudStrips: Map<CloudSet, { strip: BakedStrip }>; cloudParts: string[]; clouds: { children: { x: number }[]; parentRenderGroup: { structureDidChange: boolean } }; seam: number; rebuildAmbient(): void };
    return { view, v, sets: (): string[] => [...v.cloudStrips.keys()].sort() };
  };

  it("keeps a family's strip while a half is in the family, and marks the render group changed when one goes", () => {
    const { view, v, sets } = battle();
    view.wipe(0, 'medieval', 10);
    view.update(20);
    expect(sets()).toEqual(['tower']);
    // every cloud drifts to the Stone half: no cloud shows the tower set, but the Medieval half is still there
    for (const c of v.clouds.children) c.x = v.seam + 400;
    v.rebuildAmbient();
    expect(v.cloudParts.some((id) => id.startsWith('bd.cloud.tower.'))).toBe(false);
    expect(sets()).toEqual(['tower']);
    // once the half leaves the family the strip goes, and the backdrop's render group rebuilds its batches before the
    // next draw (D13 review, FIX 1: a cached batch could still bind the destroyed strip)
    // (the release itself, without a wipe's other changes, which mark the group changed too)
    const group = v.clouds.parentRenderGroup;
    group.structureDidChange = false;
    const w = v as unknown as { left: string; releaseCloudStrips(): void };
    w.left = 'bronze';
    w.releaseCloudStrips();
    expect(sets()).toEqual([]);
    expect(group.structureDidChange).toBe(true);
    // nothing released, nothing marked
    group.structureDidChange = false;
    w.releaseCloudStrips();
    expect(group.structureDidChange).toBe(false);
    view.destroy();
  });

  it('bakes no strip for clouds a scene sky hides (clouds: 0), and bakes it once they show', () => {
    let clouds = 0;
    const { view, v, sets } = battle(() => ({ sky: { clouds, cloudTint: 0xffffff }, hints: {}, lights: [], props: null, layers: {} }));
    for (const side of [0, 1] as const) {
      view.wipe(side, 'industrial', 10);
      view.update(20);
    }
    expect(sets()).toEqual([]);
    expect(v.cloudParts.every((id) => id === '')).toBe(true);
    clouds = 1;
    v.rebuildAmbient();
    expect(sets()).toEqual(['bank']);
    expect(v.cloudParts.every((id) => id.startsWith('bd.cloud.bank.'))).toBe(true);
    view.destroy();
  });

  it('lets a strip go once the scene of a half in its family arrives with clouds: 0 (D13 review 2, nit 1)', () => {
    // a big jump: the halves change before their scene files are in, so their clouds show and the family's strip bakes
    let loaded = false;
    const { view, v, sets } = battle(() => (loaded ? { sky: { clouds: 0, cloudTint: 0xffffff }, hints: {}, lights: [], props: null, layers: {} } : null));
    for (const side of [0, 1] as const) {
      view.wipe(side, 'industrial', 10);
      view.update(20);
    }
    expect(sets()).toEqual(['bank']);
    // the scene file comes in: every cloud hides, and the strip goes though both halves are still in its family
    loaded = true;
    v.rebuildAmbient();
    expect(v.cloudParts.every((id) => id === '')).toBe(true);
    expect(sets()).toEqual([]);
    view.destroy();
  });
});
