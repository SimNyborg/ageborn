/**
 * Signature tells on the lane (`?dev=1#sigfx/<scene>`; DESIGN A18.17, queue items 51 and 52, drops 1 and 2, tracks
 * SIG-VIEW and VIEW-2).
 *
 * The real art and battle view on the newest drop's content, in two kinds of scene:
 * - scripted (`wall`, `charge`, ..., the G9 pair `stress` and `stressLive`): a hand-written stream of the drop-1 events,
 *   so every tell can be judged frame by frame, also those the sim does not emit yet; the drop-2 scenes (`burn`, `focus`,
 *   `backstep`, `tunnel`, ..., the G9 `stress2`) are in `scenes2.ts`, the drop-3 ones (`fuse`, `dive`, `hardlight`,
 *   `sandbag`, `primed`, the G9 `stress3`) in `scenes3.ts`, on the drop-3 preview content (`drop3Preview.ts`);
 * - real (`r.wall`, `r.charge`, ...; `real.ts`; drop 3's `r.fuse`, `r.dive`, `r.sandbag` in `scenes3.ts`): the real sim
 *   with troops placed by its debug spawn, so a tell is seen as the sim really plays it.
 *
 * `&lite=1` runs Graphics Lite, `&reduce=1` Reduce motion, `&age=<age>` a scripted scene's backdrop and ground (else the
 * scene's own `age`, else Stone's), `&team=blueYellow|highContrast` a team colour preset,
 * `&art=fake` the fake art, `&shudder=0` the Legion's glance without its scutum's shudder (for a side-by-side).
 * `window.__sigfx` drives frame-exact
 * captures: `load(scene)`, `step(ms)`, `tick()`, `ready`, and `log()` (a real scene's drop-1 events, to find its beats).
 *
 * Dev pages are internal tools: exempt from i18n; they may build content and events by hand.
 */
import type { AgeId, ArtProvider, CardId, MatchConfig, Sim, SimEvent, TeamPreset } from '@/contracts';
import { content as liveContent } from '@/content';
import { LATEST_SIGNATURE_DROP } from '@/content/drops';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { fakeMatchConfig } from '@/contracts/fakes/sim';
import { BattleView, cloneFeelConfig, DEFAULT_VIEW_SETTINGS, defaultFeelConfig, FixedStepClock } from '@/render';
import { Application } from 'pixi.js';
import { useEffect, useRef, useState } from 'preact/hooks';
import { screenFrameOf } from '@/render/signatureFeel';
import { loadDrop3View } from '@/app/lazyPacks';
import { REAL_SCENES, RealRun, sigLogEntry } from './real';
import { ev, SCENES as SCENES_1, sigContent, type Scene } from './scenes';
import { SCENES_2, ScriptSim2 } from './scenes2';
import { withDrop3Preview } from './drop3Preview';
import { MELEE_HOLDS, REAL_SCENES_3, SCENES_3, ScriptSim3, sig3LogEntry, stressScene3 } from './scenes3';

/** Drop 3 (track VIEW-3): its scenes play on the drop-3 preview content until CONTENT's drop-3 overlay lands. */
const DROP3_SCENES: Record<string, Scene> = { ...SCENES_3, stress3: stressScene3() };
const SCENES: Record<string, Scene> = { ...SCENES_1, ...SCENES_2, ...DROP3_SCENES };
/** The real-sim scenes: drop 1's (`real.ts`) and drop 3's Modern ones (`scenes3.ts`, on the drop-3 content). */
const REAL: typeof REAL_SCENES = { ...REAL_SCENES, ...REAL_SCENES_3 };

export const title = 'Signature tells (drops 1 to 3)';

interface SigFxApi {
  ready: boolean;
  scene: string;
  load(scene: string): void;
  step(ms: number): void;
  tick(): number;
  scenes: string[];
  beats(): Record<string, number>;
  /** A real scene's drop-1 events so far (compacted), to find the ticks worth a capture. */
  log(): Record<string, unknown>[];
  /** Where a unit stands on screen now (CSS px, its feet), or null: frame sequences crop around it. */
  screenOf(id: number): { x: number; y: number } | null;
  /** Each unit's base clip changes so far (its guard, walk or pose: a stance's lock replays show here). */
  anims(): { tick: number; id: number; card: string; from: string; to: string }[];
  /**
   * A switched-off held screen (REVIEW-D3V 4): the atlas view's frame on screen (its drawn extent), the measured frame
   * that extent matches (null when none does) and the frame the dead glass shows; the body's x scale as the view draws
   * it (`bodySx`: its sign the drawn facing, a turn for home narrows it; null on a view without `bodyXformNow`) and the
   * glass's (`glass.sx`); null when the unit has no dead screen.
   */
  held(id: number): { ext: { front: number; back: number; top: number } | null; match: string | null; shown: string | null; bodySx: number | null; glass: { x: number; y: number; sx: number; visible: boolean; alpha: number | null } | null } | null;
  /** G9: runs `frames` 60 fps frames and reports the view's CPU time a frame and the draw calls. */
  measure(frames: number): { frames: number; viewMsAvg: number; viewMsP95: number; viewMsMax: number; drawsAvg: number; drawsMax: number; particlesMax: number; particleCap: number; dropped: number; units: number };
}

declare global {
  interface Window {
    __sigfx?: SigFxApi;
  }
}

type VisualsModule = { createArtProvider?: (o?: Record<string, unknown>) => ArtProvider };
const visualsModules = import.meta.glob<VisualsModule>('../../visuals/index.ts');

/**
 * The page's art provider options. ART-2 (2026-12-24): the page plays the newest drop's content (`sigContent`), so its
 * provider learns that drop (`signatureDrop`) and every unit's drop-only pose sheets load with the unit's sheet, as in a
 * battle on that content; before, each loaded on its pose's first use, and a scene's first charge could start before
 * its sheet was in.
 */
export function sigfxArtOptions(o: { lite: boolean; dpr: number; teamPreset: TeamPreset }): Record<string, unknown> {
  return { quality: o.lite ? 'lite' : 'high', dpr: o.dpr, teamPreset: o.teamPreset, signatureDrop: import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__ ? LATEST_SIGNATURE_DROP : 0 };
}

/** The production build's page: the signature tells need the drop-1 content, which only the dev server loads. */
function DevServerOnly() {
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#1b1a2e', color: '#f4ecd8', font: '14px ui-monospace, monospace', padding: 24 }}>
      The signature dev page runs on the dev server only (npm run dev): it plays the drop-1 content, which the production build leaves out.
    </div>
  );
}

/**
 * The page on the dev server; the notice in a production build, where `SigFxPage` and everything it reaches (the drop-1
 * content, the real sim's debug spawns) are left out of the bundle (`import.meta.env.DEV` is a build-time constant).
 * The owner preview build (`src/app/devSwitches.ts`) runs the page too.
 */
export default import.meta.env.DEV || __AGEBORN_OWNER_PREVIEW__ ? SigFxPage : DevServerOnly;

function SigFxPage() {
  const host = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('loading…');
  useEffect(() => {
    const el = host.current;
    if (!el) return undefined;
    const q = new URLSearchParams(window.location.search);
    const lite = q.get('lite') === '1';
    const reduce = q.get('reduce') === '1';
    const team = q.get('team');
    const teamPreset: TeamPreset = team === 'blueYellow' || team === 'highContrast' ? team : 'default';
    const fakeArt = q.get('art') === 'fake';
    const feel = cloneFeelConfig(defaultFeelConfig);
    if (q.get('shudder') === '0') feel.tuning.signatures = { ...(feel.tuning.signatures ?? {}), glanceShudder: { on: false, gapMs: 260 } };
    const app = new Application();
    let disposed = false;
    let view: BattleView | null = null;
    let sim: Sim | null = null;
    let stepSim: () => readonly SimEvent[] = () => [];
    const sigLog: Record<string, unknown>[] = [];
    const cards = new Map<number, CardId>();
    const animLog: { tick: number; id: number; card: string; from: string; to: string }[] = [];
    const baseAnim = new Map<number, string>();
    let scene = decodeURIComponent(window.location.hash.replace(/^#/, '')).split('/')[1] || 'wall';
    let clock = new FixedStepClock();
    let manual = false;
    let manualAt = 0;
    const content = sigContent();
    let drop3: MatchConfig['content'] | null = null;
    const drop3Content = (): MatchConfig['content'] => (drop3 ??= withDrop3Preview(content));

    void (async () => {
      await app.init({ resizeTo: el, background: 0x1b1a2e, antialias: true, preference: 'webgl', resolution: Math.min(2, window.devicePixelRatio || 1), autoDensity: true });
      // drop 3's view loads with its drop in the app (`loadLazyPacks`); this page shows it whatever the content
      await loadDrop3View();
      if (disposed) return;
      el.appendChild(app.canvas);
      let art: ArtProvider = new FakeArtProvider();
      if (!fakeArt) {
        const load = Object.values(visualsModules)[0];
        const mod = load ? await load() : undefined;
        if (mod?.createArtProvider) {
          art = mod.createArtProvider(sigfxArtOptions({ lite, dpr: Math.min(2, window.devicePixelRatio || 1), teamPreset }));
          await art.preload(['stone', 'bronze', 'medieval', 'gunpowder', 'industrial', 'modern', 'future', 'cosmic']);
        }
      }
      const build = (name: string): void => {
        if (view) {
          app.stage.removeChild(view.root);
          view.destroy();
        }
        sigLog.length = 0;
        cards.clear();
        animLog.length = 0;
        baseAnim.clear();
        const real = REAL[name];
        let title: string;
        if (real) {
          scene = name;
          const run = new RealRun(real, content);
          sim = run.sim;
          title = real.title;
          stepSim = () => (run.done ? [] : run.step());
        } else {
          const s = SCENES[name] ?? (SCENES['wall'] as Scene);
          scene = SCENES[name] ? name : 'wall';
          const base: MatchConfig = { ...fakeMatchConfig(), content: s.live ? liveContent : DROP3_SCENES[scene] ? drop3Content() : content };
          // the scene's age (or `&age=`) sets both halves' backdrop and lane ground (A11: a tell is judged on its own
          // ground): the view reads the age at its index in the match format's ages, so the scene takes a format with it
          const age = (q.get('age') ?? s.age ?? '') as AgeId;
          const format = age ? Object.entries(base.content.formats).find(([, f]) => f.ages.includes(age))?.[0] : undefined;
          const config: MatchConfig = format ? { ...base, format } : base;
          const stream = { events: [...s.events, ev(400, { e: 'queueChanged', side: 0 })], config };
          const script = DROP3_SCENES[scene] ? new ScriptSim3(stream, s.moves ?? {}, MELEE_HOLDS[scene] ?? []) : new ScriptSim2(stream, s.moves ?? {});
          const ageIndex = format ? (config.content.formats[format]?.ages.indexOf(age) ?? -1) : -1;
          if (ageIndex >= 0) for (const side of script.state.sides) side.ageIndex = ageIndex;
          sim = script;
          title = s.title;
          stepSim = () => script.step([]);
        }
        view = new BattleView({ sim, art, audio: new FakeAudio(), feel, settings: { ...DEFAULT_VIEW_SETTINGS, graphics: lite ? 'lite' : 'high', reduceMotion: reduce, teamPreset } });
        view.resize(app.screen.width, app.screen.height);
        app.stage.addChild(view.root);
        clock = new FixedStepClock();
        setLabel(`${scene}: ${title}${lite ? ' · Lite' : ''}${reduce ? ' · Reduce motion' : ''}${teamPreset !== 'default' ? ` · ${teamPreset}` : ''}`);
      };
      const manualOn = (): void => {
        if (manual) return;
        manual = true;
        app.ticker.stop();
        manualAt = performance.now();
      };
      build(scene);
      app.renderer.on('resize', () => view?.resize(app.screen.width, app.screen.height));
      // G9: the view's own CPU time a frame (event mapping and `render`, not Pixi's draw) and the WebGL draw calls
      const gl = (app.renderer as unknown as { gl?: WebGL2RenderingContext }).gl;
      let draws = 0;
      if (gl) {
        const g = gl as unknown as Record<string, (...a: unknown[]) => unknown>;
        for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
          const orig = g[name];
          if (typeof orig !== 'function') continue;
          g[name] = function (this: unknown, ...a: unknown[]) {
            draws++;
            return orig.apply(this, a);
          };
        }
      }
      let sample: { viewMs: number[]; draws: number[]; particles: number[] } | null = null;
      let lastDraws = 0;
      app.ticker.add((tk) => {
        if (!view || !sim) return;
        lastDraws = draws;
        draws = 0;
        const t0 = performance.now();
        clock.add(tk.deltaMS, 1, view.simFrozen);
        while (!view.simFrozen && clock.consume()) {
          const evs = stepSim();
          for (const u of sim.state.units) if (!cards.has(u.id)) cards.set(u.id, u.card);
          for (const e of evs) {
            const entry = sigLogEntry(e, content, (id) => cards.get(id)) ?? sig3LogEntry(e);
            if (entry && sigLog.length < 4000) sigLog.push(entry);
          }
          view.onEvents(evs);
        }
        view.render(clock.alpha, tk.deltaMS);
        // dev only: each unit view's base clip (the atlas view's own track), to count a stance's lock replays
        const entries = (view as unknown as { units?: Map<number, { view: unknown; card: string }> }).units;
        if (entries && animLog.length < 4000) {
          for (const [id, e] of entries) {
            const anim = (e.view as { base?: { anim?: string } | null }).base?.anim ?? '';
            const prev = baseAnim.get(id);
            if (anim === prev) continue;
            baseAnim.set(id, anim);
            if (prev !== undefined) animLog.push({ tick: sim.state.tick, id, card: e.card, from: prev, to: anim });
          }
        }
        if (sample) {
          sample.viewMs.push(performance.now() - t0);
          sample.draws.push(lastDraws);
          sample.particles.push(view.stats().particles);
        }
      });
      window.__sigfx = {
        ready: true,
        get scene() {
          return scene;
        },
        scenes: [...Object.keys(SCENES), ...Object.keys(REAL)],
        // frame-exact from the first call on: the ticker stops and each `step` runs one frame of `ms`
        load: (name) => {
          manualOn();
          build(name);
        },
        step: (ms) => {
          manualOn();
          manualAt += ms;
          app.ticker.update(manualAt);
        },
        tick: () => sim?.state.tick ?? 0,
        beats: () => SCENES[scene]?.beats ?? {},
        log: () => sigLog.slice(),
        anims: () => animLog.slice(),
        screenOf: (id) => {
          // dev only: the view's own unit map (its drawn position) through the camera
          const v = view as unknown as { units?: Map<number, { view: { root: { x: number; y: number } } }> } | null;
          const e = v?.units?.get(id);
          return e && view ? view.camera.worldToScreen(e.view.root.x, e.view.root.y) : null;
        },
        held: (id) => {
          // dev only: the overlay's dead screen (its drop-3 tells', `signatureFeel3.ts`) and the unit's own view
          const v = view as unknown as { units?: Map<number, { card: string; view: { extentLu?: () => { front: number; back: number; top: number } | null; bodyXformNow?: () => { sx: number } | null } }>; sigOverlay?: { d3?: { screens?: Map<number, { frame: { f: string } | null }> } | null } } | null;
          const e = v?.units?.get(id);
          const d = v?.sigOverlay?.d3?.screens?.get(id);
          if (!e || !d) return null;
          const ext = e.view.extentLu?.() ?? null;
          const g = (d as unknown as { glass?: { root: { x: number; y: number; scale: { x: number }; visible: boolean; children: { children?: { alpha: number }[] }[] } } }).glass;
          const alpha = g?.root.children[0]?.children?.[0]?.alpha ?? null;
          const bodySx = e.view.bodyXformNow?.()?.sx ?? null;
          return { ext, match: screenFrameOf(e.card, ext)?.f ?? null, shown: d.frame?.f ?? null, bodySx, glass: g ? { x: g.root.x, y: g.root.y, sx: g.root.scale.x, visible: g.root.visible, alpha } : null };
        },
        measure: (frames) => {
          manualOn();
          sample = { viewMs: [], draws: [], particles: [] };
          const dropped0 = view?.stats().dropped ?? 0;
          for (let i = 0; i < frames; i++) {
            manualAt += 1000 / 60;
            app.ticker.update(manualAt);
          }
          const s = sample;
          sample = null;
          const sorted = [...s.viewMs].sort((a, b) => a - b);
          const avg = (a: number[]): number => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
          const st = view?.stats();
          return {
            frames: s.viewMs.length,
            viewMsAvg: avg(s.viewMs),
            viewMsP95: sorted[Math.floor(sorted.length * 0.95)] ?? 0,
            viewMsMax: sorted[sorted.length - 1] ?? 0,
            drawsAvg: avg(s.draws.slice(1)),
            drawsMax: Math.max(0, ...s.draws.slice(1)),
            particlesMax: Math.max(0, ...s.particles),
            particleCap: st?.particleCap ?? 0,
            dropped: (st?.dropped ?? 0) - dropped0,
            units: st?.units ?? 0,
          };
        },
      };
    })();
    return () => {
      disposed = true;
      view?.destroy();
      app.destroy(true, { children: true });
    };
  }, []);
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#1b1a2e' }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      <div data-testid="sigfx-label" style={{ position: 'absolute', left: 8, top: 6, color: '#f4ecd8', font: '12px ui-monospace, monospace', textShadow: '0 1px 2px #000', pointerEvents: 'none' }}>
        {label}
      </div>
    </div>
  );
}
