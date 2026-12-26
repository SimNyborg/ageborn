/**
 * The backdrop's cloud strips in a real WebGL renderer (`?dev=1#cloudprobe`; POLISH-PERF D13, its review's FIX 1).
 *
 * A family's cloud strip is destroyed once no cloud shows it and no half is in its family. The backdrop root is a Pixi
 * render group, which keeps its batches until its structure changes; when every cloud moves from one strip to another
 * strip already in the same batch, Pixi patches the sprites in place, so the cached batch could still list the
 * destroyed strip and bind it on the next draw (a throw inside the render loop). `window.__cloudProbe.run()` plays that
 * minimal case: halves Medieval | Industrial with sky themes on both (so the clouds show and both strips share a batch),
 * a few frames drawn, then the left half moves to Industrial with nothing else in the backdrop changed (the clouds'
 * step of `rebuildAmbient`, without its ambient rebuild, which would mark the group changed by itself), and a frame
 * drawn. It resolves with the error that draw threw, or null. `run({ unmarked: true })` undoes the backdrop's mark
 * before the draw, as the code was before the fix, to show the case still reaches the bug.
 *
 * Dev pages are internal tools: exempt from i18n.
 */
import { Application, Container, Sprite, type Texture } from 'pixi.js';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { BackdropView } from '@/contracts/art';
import { cloudPart } from '@/visuals/backdrops/sky';
import { MANIFEST } from '@/visuals/manifest';
import { createArtProvider } from '@/visuals/provider';

export const title = 'Cloud strips in WebGL (D13)';

interface ProbeResult {
  /** What the draw after the release threw, or null. */
  error: string | null;
  /** The cloud strips held before and after the release. */
  before: string[];
  after: string[];
}

/** The backdrop's private parts the probe drives (the cloud step of `rebuildAmbient` and the release). */
interface BackdropInside {
  left: string;
  clouds: Container;
  cloudParts: string[];
  cloudStrips: Map<string, unknown>;
  seam: number;
  cloudLook(set: string, id: string): { texture: Texture; ax: number; ay: number };
  releaseCloudStrips(): void;
  rebuildAmbient(): void;
}

async function run(host: HTMLElement, o: { unmarked?: boolean } = {}): Promise<ProbeResult> {
  const app = new Application();
  await app.init({ width: 640, height: 360, preference: 'webgl', resolution: 2, autoDensity: true, background: 0x202030 });
  host.replaceChildren(app.canvas);
  app.ticker.stop();
  const art = createArtProvider({ manifest: MANIFEST, quality: 'high', dpr: 2, worldPxPerLu: 1.8 });
  await art.preload(['medieval', 'industrial']);
  const backdrop: BackdropView = art.createBackdrop({ left: 'medieval', right: 'industrial', arena: 'tar_pits', skins: { left: 'backdrop.golden_dusk', right: 'backdrop.winterfall' } });
  const world = new Container();
  world.scale.set(0.18);
  world.position.set(320, 330);
  world.addChild(backdrop.root);
  app.stage.addChild(world);
  const b = backdrop as unknown as BackdropInside;
  const draw = (): string | null => {
    try {
      backdrop.update(16);
      app.render();
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : String(e);
    }
  };
  // half the clouds over each half, so both strips are drawn, in one batch
  b.clouds.children.forEach((c, i) => {
    c.x = b.seam + (i % 2 ? 300 : -300);
  });
  b.rebuildAmbient();
  for (let i = 0; i < 4; i++) draw();
  const before = [...b.cloudStrips.keys()].sort();
  // the left half reaches Industrial: every cloud takes the bank set's shape, and nothing else changes
  b.left = 'industrial';
  b.clouds.children.forEach((c, i) => {
    if (!(c instanceof Sprite) || b.cloudParts[i] === '') return;
    const id = cloudPart('bank', i);
    const look = b.cloudLook('bank', id);
    c.texture = look.texture;
    c.anchor.set(look.ax, look.ay);
    b.cloudParts[i] = id;
  });
  b.releaseCloudStrips();
  if (o.unmarked) {
    const group = b.clouds.renderGroup ?? b.clouds.parentRenderGroup;
    if (group) group.structureDidChange = false;
  }
  const after = [...b.cloudStrips.keys()].sort();
  let error: string | null = null;
  for (let i = 0; i < 3 && error === null; i++) error = draw();
  backdrop.destroy();
  app.destroy(true, { children: true });
  return { error, before, after };
}

export default function CloudProbePage() {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('ready: window.__cloudProbe.run()');
  useEffect(() => {
    (window as Window & { __cloudProbe?: unknown }).__cloudProbe = {
      run: async (o?: { unmarked?: boolean }) => {
        const r = await run(host.current as HTMLElement, o);
        setStatus(JSON.stringify(r));
        return r;
      },
    };
    document.body.setAttribute('data-cloudprobe', 'ready');
  }, []);
  return (
    <div style={{ padding: '16px', color: '#f4ecd8', background: '#1b1a2e', fontFamily: 'ui-monospace, monospace', minHeight: '100vh' }}>
      <div ref={host} />
      <p data-testid="cloudprobe-status">{status}</p>
    </div>
  );
}
