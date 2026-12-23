/**
 * Items 51/52 (track SIG-VIEW): the atlas unit view holds a signature pose clip as its base loop while the battle view
 * asks for it (`setPoses`): a held stance in place of the guard (`shield_lock`, `spear_set`, `pike_set`, `aim`) and a
 * moving pose in place of the walk (`charge`, retimed by the measured speed at its own natural speed). A pose that locks
 * before it holds (`loopFrom`, SIG-ART's W1 stances) plays its lock once and then loops its held part. A pose the sheet
 * has not loaded keeps the base clip; a view nobody asks keeps playing exactly as before. Visual only.
 */
import { Texture, type Container, type Sprite } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import type { UnitView, VisualDef } from '@/contracts/art';
import { AtlasAdapter, loopTime, type AtlasData } from '@/visuals/adapters/atlas';
import { MANIFEST } from '@/visuals/manifest';
import { createArtProvider } from '@/visuals/provider';

const tex = (n: number): Texture[] => Array.from({ length: n }, () => new Texture());

interface TestSheet {
  data: AtlasData;
  anims: Record<string, Texture[]>;
}

/**
 * A small sheet with the base clips; `poses` adds the pose loops as the extras sheet installs them (W2's layout), `lock`
 * a W1 stance instead: a 260 ms lock (steps 0-2) before its held loop (`loopFrom: 3`).
 */
function sheet(poses: boolean, lock = false): TestSheet {
  const anims: Record<string, Texture[]> = { idle: tex(20), walk: tex(8), attack: tex(5), hit: tex(2), die: tex(3) };
  const clips: Record<string, AtlasData['clips'][string]> = {
    idle: { durationsMs: Array(20).fill(46) as number[], loop: true },
    walk: { durationsMs: Array(8).fill(62.5) as number[], loop: true, naturalSpeedLuPerS: 60 },
    attack: { durationsMs: [100, 100, 200, 100, 100], impactAt: 0.4, impactFrame: 3 },
    hit: { durationsMs: [100, 100] },
    die: { durationsMs: [100, 100, 100], hideUnitAtMs: 300 },
  };
  if (poses) {
    anims['shield_lock'] = tex(4);
    clips['shield_lock'] = { durationsMs: [220, 180, 220, 180], loop: true, sequence: [0, 1, 2, 3] };
    anims['charge'] = tex(8);
    clips['charge'] = { durationsMs: Array(8).fill(65) as number[], loop: true, gaitSpeedLuPerS: 150 };
  }
  if (lock) {
    anims['shield_lock'] = tex(7);
    clips['shield_lock'] = { durationsMs: [80, 90, 90, 220, 180, 220, 180], loop: true, loopFrom: 3, sequence: [0, 1, 2, 3, 4, 5, 4] };
  }
  return { data: { luPerUnit: 1, animations: anims, clips }, anims };
}

type PoseView = UnitView & {
  setGait(o: { speedLuPerS: number }): void;
  setPoses(o: { stand: string | null; move: string | null }): void;
  hasPose(name: string): boolean;
};

function view(id: string, s: TestSheet): PoseView {
  const def = MANIFEST[id];
  if (!def) throw new Error(id);
  const art = createArtProvider({ warn: () => {} });
  const a = new AtlasAdapter({ entries: () => [def], decor: art.procedural.baker });
  const d: VisualDef = { ...def, heightLu: def.heightLu };
  a.register(def.source, { ...s.data, heightLu: def.heightLu });
  return a.createUnit({ key: id, def: d, side: 0, teamPreset: 'default', seed: 9 }) as unknown as PoseView;
}

const body = (v: UnitView): Container => v.root.children[1] as Container;
const shown = (v: UnitView): Texture => (body(v).children[1] as Sprite).texture;
const animOf = (s: TestSheet, t: Texture): string => Object.entries(s.anims).find(([, list]) => list.includes(t))?.[0] ?? '?';
const stepOf = (s: TestSheet, anim: string, t: Texture): number => s.anims[anim]?.indexOf(t) ?? -1;
const pose = (x: number) => ({ x, y: 0, facing: 1 as const, hpBp: 10000, shieldBp: 0, stunned: false, frozen: false, alpha: 1, levelTrim: 'none' as const, roleGlyph: 'infantry' as const });

describe('atlas pose loops (items 51/52)', () => {
  it('holds a stance in place of the guard for as long as it is asked, and gives the guard back', () => {
    const s = sheet(true);
    const v = view('unit.hide_shield', s);
    v.setPose(pose(100));
    v.play('idle', { loop: true });
    v.update(16);
    expect(animOf(s, shown(v))).toBe('idle');
    expect(v.hasPose('shield_lock')).toBe(true);
    v.setPoses({ stand: 'shield_lock', move: null });
    // well past one cycle of the pose (800 ms): it loops, it never falls back to the guard
    const seen = new Set<Texture>();
    for (let i = 0; i < 120; i++) {
      v.update(16);
      seen.add(shown(v));
      expect(animOf(s, shown(v))).toBe('shield_lock');
    }
    expect(seen.size).toBe(4);
    v.setPoses({ stand: null, move: null });
    v.update(300);
    expect(animOf(s, shown(v))).toBe('idle');
  });

  it('runs a charge in place of the walk, retimed by the measured speed at its own natural speed', () => {
    const s = sheet(true);
    const v = view('unit.tuskback', s);
    v.setPose(pose(100));
    v.setGait({ speedLuPerS: 150 });
    v.play('walk', { loop: true });
    v.setPoses({ stand: null, move: 'charge' });
    v.update(16);
    expect(animOf(s, shown(v))).toBe('charge');
    // at its natural speed (150 lu/s) a step lasts its authored 65 ms: about 8 steps in 520 ms
    const steps = new Set<Texture>();
    for (let i = 0; i < 30; i++) {
      v.update(16);
      steps.add(shown(v));
    }
    expect(steps.size).toBeGreaterThanOrEqual(7);
    // the charge ends: the walk again
    v.setPoses({ stand: null, move: null });
    v.update(200);
    expect(animOf(s, shown(v))).toBe('walk');
  });

  it('a pose the sheet has not loaded keeps the base clip', () => {
    const s = sheet(false);
    const v = view('unit.hide_shield', s);
    v.setPose(pose(100));
    v.play('idle', { loop: true });
    expect(v.hasPose('shield_lock')).toBe(false);
    v.setPoses({ stand: 'shield_lock', move: 'charge' });
    for (let i = 0; i < 40; i++) v.update(16);
    expect(animOf(s, shown(v))).toBe('idle');
    v.play('walk', { loop: true });
    v.update(16);
    expect(animOf(s, shown(v))).toBe('walk');
  });

  it('a stance that locks before it holds plays its lock once, then loops its held part only', () => {
    const s = sheet(false, true);
    const v = view('unit.hide_shield', s);
    v.setPose(pose(100));
    v.play('idle', { loop: true });
    v.update(16);
    v.setPoses({ stand: 'shield_lock', move: null });
    const steps: number[] = [];
    for (let i = 0; i < 250; i++) {
      v.update(16);
      expect(animOf(s, shown(v))).toBe('shield_lock');
      steps.push(stepOf(s, 'shield_lock', shown(v)));
    }
    // the lock (steps 0-2, 260 ms) shows once at the start; four seconds of the held loop never show it again
    const held = steps.findIndex((x) => x >= 3);
    expect(held).toBeGreaterThan(0);
    expect(held * 16).toBeLessThanOrEqual(280);
    expect(steps.slice(0, held).every((x) => x < 3)).toBe(true);
    expect(steps.slice(held).every((x) => x >= 3)).toBe(true);
    expect(new Set(steps.slice(held)).size).toBe(4);
    // the guard asked for again (the battle view re-plays the idle) keeps the stance in its held part
    v.play('idle', { loop: true });
    v.update(16);
    expect(stepOf(s, 'shield_lock', shown(v))).toBeGreaterThanOrEqual(3);
    // a stance taken again later locks again
    v.setPoses({ stand: null, move: null });
    v.update(400);
    v.setPoses({ stand: 'shield_lock', move: null });
    v.update(16);
    expect(stepOf(s, 'shield_lock', shown(v))).toBeLessThan(3);
  });

  it('wraps a looping pose to its held part (loopFrom), at any length the view plays it', () => {
    const steps = [80, 90, 90, 220, 180, 220, 180];
    expect(loopTime({ t: 100, durationMs: 1060, steps, loopFrom: 3 })).toBe(100);
    expect(loopTime({ t: 1060, durationMs: 1060, steps, loopFrom: 3 })).toBe(260);
    expect(loopTime({ t: 1060 + 800 + 50, durationMs: 1060, steps, loopFrom: 3 })).toBe(310);
    // retimed to twice its length: the lock lasts twice as long too
    expect(loopTime({ t: 2120, durationMs: 2120, steps, loopFrom: 3 })).toBe(520);
    // a plain loop wraps to its start
    expect(loopTime({ t: 1100, durationMs: 1060, steps, loopFrom: 0 })).toBe(40);
    expect(loopTime({ t: 1100, durationMs: 1060, steps })).toBe(40);
  });

  it('an attack still plays over a held stance, and the stance comes back after it', () => {
    const s = sheet(true);
    const v = view('unit.hide_shield', s);
    v.setPose(pose(100));
    v.play('idle', { loop: true });
    v.setPoses({ stand: 'shield_lock', move: null });
    v.update(16);
    v.play('attack', { impactAtMs: 300 });
    v.update(16);
    expect(animOf(s, shown(v))).toBe('attack');
    v.update(1200);
    expect(animOf(s, shown(v))).toBe('shield_lock');
  });
});

describe('the stagger pose (F1, PLAN 10.3 F1-VIEW 1)', () => {
  type StaggerView = PoseView & { stagger(dir: 1 | -1): void; react(tier: 'light', dir: 1 | -1): void };

  /** The body's tilt (radians, about the feet) every 10 ms over `ms`. */
  function tilts(v: UnitView, ms: number): number[] {
    const out: number[] = [];
    for (let t = 0; t < ms; t += 10) {
      v.update(10);
      out.push(body(v).rotation);
    }
    return out;
  }

  it('a staggered troop reels back on its feet and holds it a beat, then stands again within about 200 ms', () => {
    const s = sheet(false);
    const v = view('unit.bonker', s) as StaggerView;
    v.setPose(pose(100));
    v.play('idle', { loop: true });
    v.update(16);
    const still = body(v).rotation;
    // the blow comes from the left: it reels along +x (a clockwise turn about the feet is negative for this view)
    v.stagger(1);
    const r = tilts(v, 260).map((x) => Math.abs(x - still));
    const peak = Math.max(...r);
    expect(peak).toBeGreaterThan((10 * Math.PI) / 180);
    // the head snaps back fast and stays back (dazed) past the first third
    expect(r.findIndex((x) => x >= peak * 0.95)).toBeLessThanOrEqual(3);
    expect(r[6] ?? 0).toBeGreaterThan(peak * 0.8);
    // and it is over by 200 ms (a hit's recoil of the same troop is far smaller)
    expect(r[21] ?? 1).toBeLessThan((0.5 * Math.PI) / 180);
    expect(animOf(s, shown(v))).not.toBe('attack');
    const hit = view('unit.bonker', s) as StaggerView;
    hit.setPose(pose(100));
    hit.play('idle', { loop: true });
    hit.update(16);
    hit.react('light', 1);
    expect(Math.max(...tilts(hit, 260).map((x) => Math.abs(x)))).toBeLessThan(peak * 0.5);
  });

  it('cuts a swing still winding up (the sim spoiled it): the hit pose shows in place of the strike', () => {
    const s = sheet(false);
    const v = view('unit.bonker', s) as StaggerView;
    v.setPose(pose(100));
    v.play('attack', { impactAtMs: 400 });
    v.update(120);
    expect(animOf(s, shown(v))).toBe('attack');
    v.stagger(-1);
    v.update(16);
    expect(animOf(s, shown(v))).toBe('hit');
  });

  it('keeps its shape with Reduce motion, smaller', () => {
    const s = sheet(false);
    const peakOf = (reduce: boolean): number => {
      const v = view('unit.bonker', s) as StaggerView & { setMotion(m: { reduce: boolean; lite: boolean }): void };
      v.setMotion({ reduce, lite: false });
      v.setPose(pose(100));
      v.play('idle', { loop: true });
      v.update(16);
      v.stagger(1);
      return Math.max(...tilts(v, 220).map((x) => Math.abs(x)));
    };
    const full = peakOf(false);
    const reduced = peakOf(true);
    expect(reduced).toBeGreaterThan(0);
    expect(reduced).toBeLessThan(full);
  });
});
