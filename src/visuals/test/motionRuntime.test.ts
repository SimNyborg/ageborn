/**
 * Owner item 57 (the motion audit's runtime batch 0): presentation-only fixes in the atlas unit view. C11, a dead
 * flyer falls and crashes instead of hanging in the sky. R1, every loop starts at the unit's own phase.
 */
import { Rectangle, Texture, type Container, type Sprite } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import type { UnitView, VisualDef } from '@/contracts/art';
import { AtlasAdapter, type AtlasData } from '../adapters/atlas';
import { crashRock, crashTip, CRASH_TIP_MS, endsNoseDown, fallShape, FALL_REF_LU, flyerFall, standsOnEnd } from '../adapters/atlasCombat';
import { CHEER_DELAY_MAX_MS, cheerDelayMs, cheerKind, cheerMs, cheerPose, hoverMotion, loopPhase, RETREAT_TURN_MS, TURN_MIN_WIDTH, TURN_MS, turnHop, turnScale, type CheerKind } from '../adapters/atlasMotion';
import { MANIFEST } from '../manifest';
import { createArtProvider } from '../provider';

const frame = (w: number, h: number, tx: number, ty: number, tw: number, th: number, ax = 0.5, ay = 1): Texture =>
  new Texture({ source: Texture.WHITE.source, frame: new Rectangle(0, 0, 1, 1), orig: new Rectangle(0, 0, w, h), trim: new Rectangle(tx, ty, tw, th), defaultAnchor: { x: ax, y: ay } });
/** A frame `halfW` either side of the feet and `top` tall. */
const at = (cx: number, halfW = 15, top = 60): Texture => frame(100, 100, 50 + cx - halfW, 100 - top, halfW * 2, top);

function sheet(o: { standingEnd?: boolean } = {}): AtlasData {
  // a craft at rest is wide and low; a die clip that ends nose-down stands on end (tall and narrow)
  const end = o.standingEnd ? at(0, 10, 70) : at(0, 35, 20);
  const anims: Record<string, Texture[]> = { idle: [at(0, 40, 30), at(0, 40, 30)], walk: [at(0, 40, 30), at(0, 40, 30)], hit: [at(0, 40, 30)], die: [at(0, 40, 30), at(0, 30, 40), end] };
  return {
    luPerUnit: 1,
    animations: anims,
    clips: {
      idle: { durationsMs: [500, 500], loop: true },
      walk: { durationsMs: [300, 300], loop: true },
      hit: { durationsMs: [100] },
      die: { durationsMs: [100, 100, 100], hideUnitAtMs: 300 },
    },
    heightLu: 46,
  } as AtlasData;
}

function view(s: AtlasData, o: { reduce?: boolean; key?: string } = {}): Dying {
  const def = MANIFEST['unit.bonker'];
  if (!def) throw new Error('bonker');
  const art = createArtProvider({ warn: () => {} });
  const a = new AtlasAdapter({ entries: () => [def], decor: art.procedural.baker });
  const d: VisualDef = { ...def, heightLu: 46, events: { attack: { impactAt: 0.48 } } };
  a.register(def.source, s);
  const v = a.createUnit({ key: o.key ?? 'unit.bonker', def: d, side: 0, teamPreset: 'default', seed: 9 }) as unknown as Dying;
  v.setPose({ x: 0, y: -118, facing: 1, hpBp: 10000, shieldBp: 0, stunned: false, frozen: false, alpha: 1, levelTrim: 'none', roleGlyph: 'epic' });
  if (o.reduce) v.setMotion({ reduce: true, lite: false });
  v.play('idle', { loop: true });
  v.update(16);
  return v;
}

type Dying = UnitView & {
  dieWith(o: { dir: 1 | -1; tier: 'light' | 'medium' | 'heavy' | 'kill'; heavy: boolean; lieMs: number; fadeMs: number; onLand?: () => void; fallLu?: number }): void;
  fallShare(): number;
  setMotion(m: { reduce: boolean; lite: boolean }): void;
  readonly finished: boolean;
};
const body = (v: UnitView): Container => v.root.children[1] as Container;
const shadow = (v: UnitView): Container => (v.root.children[0] as Container).children[1] as Container;

describe('C11: the fall of a dead flyer (curves)', () => {
  it('a fighter falls in about 0.5 s from the flight altitude; big craft and greater heights take longer', () => {
    const fighter = flyerFall(FALL_REF_LU, 46, false);
    expect(fighter.ms).toBeGreaterThan(450);
    expect(fighter.ms).toBeLessThan(600);
    expect(fighter.delayMs).toBeGreaterThan(50);
    expect(fighter.delayMs + fighter.ms).toBeLessThan(700);
    const mothership = flyerFall(FALL_REF_LU, 172, false);
    expect(mothership.ms).toBeGreaterThan(fighter.ms * 1.4);
    expect(mothership.delayMs).toBeGreaterThan(fighter.delayMs);
    expect(flyerFall(FALL_REF_LU * 1.2, 46, false).ms).toBeGreaterThan(fighter.ms);
    // Reduce motion keeps the fall (the wreck must reach the ground) without the beat in the air
    expect(flyerFall(FALL_REF_LU, 46, true)).toMatchObject({ delayMs: 0, ms: fighter.ms });
    expect(flyerFall(0, 46, false).ms).toBe(0);
  });

  it('the drop starts slow, kicks up a little, and finishes fast', () => {
    expect(fallShape(0)).toBe(0);
    expect(fallShape(1)).toBe(1);
    expect(fallShape(0.05)).toBeLessThan(0);
    expect(fallShape(0.05)).toBeGreaterThan(-0.02);
    expect(fallShape(0.5)).toBeLessThan(0.35);
    // monotonic after the kick, and the speed at the end is over twice the mean
    for (let u = 0.15; u < 1; u += 0.05) expect(fallShape(u + 0.05)).toBeGreaterThan(fallShape(u));
    expect((fallShape(1) - fallShape(0.98)) / 0.02).toBeGreaterThan(2);
  });

  it('the wreck rocks to rest (big craft less); a wreck on end tips over and settles', () => {
    expect(crashRock(0, 46)).toBe(0);
    const peak = (h: number): number => Math.max(...Array.from({ length: 60 }, (_, i) => Math.abs(crashRock(i * 10, h))));
    expect(peak(46)).toBeGreaterThan(0.3);
    expect(peak(172)).toBeLessThan(peak(46));
    expect(crashRock(3000, 46)).toBe(0);
    expect(crashTip(0)).toBe(0);
    expect(crashTip(CRASH_TIP_MS / 2)).toBeCloseTo(0.25, 6);
    expect(Math.abs(crashTip(2000) - 1)).toBeLessThan(0.001);
  });

  it('a last die frame that stands on end is told apart from one that lies', () => {
    const box = (w: number, h: number) => ({ x0: -w / 2, x1: w / 2, y0: 0, y1: h });
    expect(standsOnEnd(box(20, 70), box(80, 30))).toBe(true);
    expect(standsOnEnd(box(70, 20), box(80, 30))).toBe(false);
    // a tall craft at rest (a drone) is not on end for being tall
    expect(standsOnEnd(box(30, 50), box(30, 54))).toBe(false);
    expect(standsOnEnd(null, box(80, 30))).toBe(false);
  });
});

describe('C11: dieWith({ fallLu }) on the atlas view', () => {
  const fall = flyerFall(118, 46, false);

  it('hangs for the beat, falls with gravity, and lands once on the impact; the share stays 1 after', () => {
    const v = view(sheet());
    let lands = 0;
    v.dieWith({ dir: -1, tier: 'medium', heavy: false, lieMs: 2000, fadeMs: 600, fallLu: 118, onLand: () => lands++ });
    expect(v.fallShare()).toBe(0);
    v.update(fall.delayMs - 5);
    expect(v.fallShare()).toBe(0);
    v.update(5 + fall.ms / 2);
    const half = v.fallShare();
    expect(half).toBeGreaterThan(0.1);
    expect(half).toBeLessThan(0.35);
    expect(lands).toBe(0);
    v.update(fall.ms / 2 - 10);
    expect(lands).toBe(0);
    v.update(20);
    expect(lands).toBe(1);
    expect(v.fallShare()).toBe(1);
    v.update(1500);
    expect(v.fallShare()).toBe(1);
    expect(lands).toBe(1);
    expect(body(v).alpha).toBe(1);
    // it lies, then fades as any body does
    for (let i = 0; i < 60; i++) v.update(16);
    expect(body(v).alpha).toBeLessThan(1);
  });

  it('pitches nose-down as it gains speed and lands with a squash', () => {
    const v = view(sheet());
    v.dieWith({ dir: -1, tier: 'medium', heavy: false, lieMs: 2000, fadeMs: 600, fallLu: 118 });
    v.update(fall.delayMs + 10);
    const early = body(v).rotation;
    v.update(fall.ms * 0.8);
    expect(body(v).rotation).toBeGreaterThan(early + 0.05);
    v.update(fall.ms * 0.2 + 30);
    // the squash at the impact: wider than tall
    expect(Math.abs(body(v).scale.x)).toBeGreaterThan(Math.abs(body(v).scale.y));
  });

  it('the craft hides its own contact shadow while it falls and shows it on the ground', () => {
    const v = view(sheet());
    v.dieWith({ dir: 1, tier: 'light', heavy: false, lieMs: 2000, fadeMs: 600, fallLu: 118 });
    v.update(16);
    expect(shadow(v).visible).toBe(false);
    v.update(fall.delayMs + fall.ms + 20);
    expect(shadow(v).visible).toBe(true);
  });

  it('a wreck that came down on end tips over onto its nose; one that lies does not', () => {
    const tipped = view(sheet({ standingEnd: true }));
    const flat = view(sheet());
    for (const v of [tipped, flat]) {
      v.dieWith({ dir: 1, tier: 'light', heavy: false, lieMs: 3000, fadeMs: 600, fallLu: 118 });
      v.update(fall.delayMs + fall.ms + 10);
    }
    const r0t = body(tipped).rotation;
    const r0f = body(flat).rotation;
    for (const v of [tipped, flat]) v.update(1200);
    // facing right, the tail falls back: a turn against the nose-down pitch of about 40 degrees
    expect(r0t - body(tipped).rotation).toBeGreaterThan(0.6);
    expect(Math.abs(body(flat).rotation - r0f)).toBeLessThan(0.05);
  });

  it('REVIEW fix: a craft whose clip ends nose-down tips by the list even when its box looks like its idle (the Gyrocopter)', () => {
    expect(endsNoseDown('unit.gyrocopter')).toBe(true);
    expect(endsNoseDown('unit.gyrocopter@shark_mouth')).toBe(true);
    for (const k of ['unit.dive_bomber', 'unit.sky_fortress', 'unit.star_fighter', 'unit.attack_drone']) expect(endsNoseDown(k)).toBe(true);
    for (const k of ['unit.jetpack_trooper', 'unit.repair_drone', 'unit.mothership', 'unit.balloon_admiral', 'unit.bonker']) expect(endsNoseDown(k)).toBe(false);
    // the same flat-looking last frame: the Gyrocopter tips, the Mothership does not
    const gyro = view(sheet(), { key: 'unit.gyrocopter@shark_mouth' });
    const ship = view(sheet(), { key: 'unit.mothership' });
    for (const v of [gyro, ship]) {
      v.dieWith({ dir: 1, tier: 'light', heavy: false, lieMs: 3000, fadeMs: 600, fallLu: 118 });
      v.update(fall.delayMs + fall.ms + 10);
    }
    const r0g = body(gyro).rotation;
    const r0s = body(ship).rotation;
    for (const v of [gyro, ship]) v.update(1200);
    expect(r0g - body(gyro).rotation).toBeGreaterThan(0.6);
    expect(Math.abs(body(ship).rotation - r0s)).toBeLessThan(0.05);
  });

  it('a death without fallLu is the old one: no fall share, the clip ground frame lands it', () => {
    const v = view(sheet());
    let lands = 0;
    v.dieWith({ dir: -1, tier: 'light', heavy: false, lieMs: 2000, fadeMs: 600, onLand: () => lands++ });
    v.update(400);
    expect(v.fallShare()).toBe(0);
    expect(lands).toBe(1);
  });

  it('Reduce motion still falls to the ground, at once and without the rock', () => {
    const v = view(sheet(), { reduce: true });
    let lands = 0;
    v.dieWith({ dir: -1, tier: 'medium', heavy: false, lieMs: 2000, fadeMs: 600, fallLu: 118, onLand: () => lands++ });
    v.update(fall.ms + 10);
    expect(lands).toBe(1);
    v.update(200);
    const r = body(v).rotation;
    v.update(100);
    expect(body(v).rotation).toBeCloseTo(r, 6);
  });
});

// ---------------------------------------------------------------------------------------------
// R1: loops start at the unit's own phase

/** Eight distinct frames per loop, so the shown texture names the phase. */
function loopSheet(gait?: string): AtlasData & { anims: Record<string, Texture[]> } {
  const anims: Record<string, Texture[]> = {
    idle: Array.from({ length: 8 }, () => at(0)),
    walk: Array.from({ length: 8 }, () => at(0)),
    attack: Array.from({ length: 4 }, () => at(0)),
    hit: [at(0)],
    die: [at(0)],
  };
  return {
    luPerUnit: 1,
    animations: anims,
    anims,
    clips: {
      idle: { durationsMs: Array(8).fill(150), loop: true },
      walk: { durationsMs: Array(8).fill(80), loop: true },
      attack: { durationsMs: [100, 100, 100, 100], impactAt: 0.5 },
      hit: { durationsMs: [100] },
      die: { durationsMs: [100], hideUnitAtMs: 100 },
    },
    heightLu: 46,
    ...(gait ? { gait } : {}),
  } as AtlasData & { anims: Record<string, Texture[]> };
}

type Looping = UnitView & { setIdentity(o: { id: number; seed: number }): void };

function loopView(s: AtlasData, id: number | null): Looping {
  const def = MANIFEST['unit.bonker'];
  if (!def) throw new Error('bonker');
  const art = createArtProvider({ warn: () => {} });
  const a = new AtlasAdapter({ entries: () => [def], decor: art.procedural.baker });
  a.register(def.source, s);
  const v = a.createUnit({ key: 'unit.bonker', def: { ...def, heightLu: 46, events: { attack: { impactAt: 0.5 } } }, side: 0, teamPreset: 'default', seed: 9 }) as unknown as Looping;
  if (id !== null) v.setIdentity({ id, seed: id ^ 77 });
  v.setPose({ x: 0, y: 0, facing: 1, hpBp: 10000, shieldBp: 0, stunned: false, frozen: false, alpha: 1, levelTrim: 'none', roleGlyph: 'infantry' });
  return v;
}

const shownIn = (s: { anims: Record<string, Texture[]> }, v: UnitView): string => {
  const t = (body(v).children[1] as Sprite).texture;
  for (const [name, list] of Object.entries(s.anims)) {
    const i = list.indexOf(t);
    if (i >= 0) return `${name}#${i}`;
  }
  return '?';
};

describe('R1: per-unit loop phase', () => {
  it('is a stable function of the unit id and the clip, spread evenly over consecutive ids', () => {
    expect(loopPhase(7, 'walk')).toBe(loopPhase(7, 'walk'));
    for (const anim of ['idle', 'walk', 'hover', 'ready']) {
      const ph = Array.from({ length: 8 }, (_, i) => loopPhase(i + 1, anim)).sort((x, y) => x - y);
      for (const p of ph) expect(p >= 0 && p < 1).toBe(true);
      const gaps = ph.map((p, i) => (i === ph.length - 1 ? (ph[0] as number) + 1 - p : (ph[i + 1] as number) - p));
      // eight ids on a golden-ratio sequence: no two within a twelfth of a cycle of each other
      expect(Math.min(...gaps)).toBeGreaterThan(1 / 12);
    }
    // the clip shifts the whole sequence, so idle and hover of one unit need not share a phase
    expect(loopPhase(3, 'idle')).not.toBe(loopPhase(3, 'hover'));
  });

  it('a queue of five units that starts walking in the same frame shows five different walk frames', () => {
    const s = loopSheet();
    const views = [1, 2, 3, 4, 5].map((id) => loopView(s, id));
    for (const v of views) {
      v.play('idle', { loop: true });
      v.update(16);
    }
    expect(new Set(views.map((v) => shownIn(s, v))).size).toBeGreaterThanOrEqual(4);
    for (const v of views) {
      v.play('walk', { loop: true });
      v.update(1);
    }
    const frames = views.map((v) => shownIn(s, v));
    expect(frames.every((f) => f.startsWith('walk#'))).toBe(true);
    expect(new Set(frames).size).toBe(5);
    // and they stay apart over the march
    for (const v of views) v.update(500);
    expect(new Set(views.map((v) => shownIn(s, v))).size).toBe(5);
  });

  it('a walk started after an attack starts at the unit phase too, and the same phase every time', () => {
    const s = loopSheet();
    const v = loopView(s, 4);
    const w = loopView(s, 4);
    v.play('attack', { impactAtMs: 200 });
    v.update(450);
    v.play('walk', { loop: true });
    v.update(1);
    w.play('idle', { loop: true });
    w.update(16);
    w.play('walk', { loop: true });
    w.update(1);
    const expected = `walk#${Math.floor(loopPhase(4, 'walk') * 8)}`;
    expect(shownIn(s, v)).toBe(expected);
    expect(shownIn(s, w)).toBe(expected);
  });

  it('asking again for the loop already playing keeps its phase (no restart on a repeated request)', () => {
    const s = loopSheet();
    const v = loopView(s, 2);
    v.play('walk', { loop: true });
    v.update(170);
    const before = shownIn(s, v);
    v.play('walk', { loop: true });
    v.update(1);
    expect(shownIn(s, v)).toBe(before);
  });

  it('a view with no identity (previews, the codex) keeps the authored start', () => {
    const s = loopSheet();
    const v = loopView(s, null);
    v.play('walk', { loop: true });
    v.update(1);
    expect(shownIn(s, v)).toBe('walk#0');
  });
});

// ---------------------------------------------------------------------------------------------
// R6: the cheer

describe('R6: the cheer (curves)', () => {
  it('picks the motion by gait and mass: soldiers hop, heavies stomp, animals and riders rear, cars rev, flyers swoop', () => {
    expect(cheerKind('biped', 'light')).toBe('hop');
    expect(cheerKind(null, 'medium')).toBe('hop');
    expect(cheerKind('biped', 'heavy')).toBe('stomp');
    expect(cheerKind('heavy', 'medium')).toBe('stomp');
    expect(cheerKind('walker', 'medium')).toBe('stomp');
    expect(cheerKind('quad', 'heavy')).toBe('rear');
    expect(cheerKind('rider', 'medium')).toBe('rear');
    expect(cheerKind('wheeled', 'medium')).toBe('rev');
    expect(cheerKind('tracked', 'heavy')).toBe('rev');
    expect(cheerKind('fly', 'light')).toBe('swoop');
    expect(cheerKind('hover', 'heavy')).toBe('swoop');
  });

  it('gives each unit its own delay within 0-250 ms, spread over a wave of consecutive ids', () => {
    const d = Array.from({ length: 8 }, (_, i) => cheerDelayMs(i + 1));
    for (const v of d) expect(v >= 0 && v < CHEER_DELAY_MAX_MS).toBe(true);
    expect(new Set(d).size).toBe(8);
    const sorted = [...d].sort((a, b) => a - b);
    expect((sorted[7] as number) - (sorted[0] as number)).toBeGreaterThan(180);
    expect(cheerDelayMs(5)).toBe(cheerDelayMs(5));
    expect(cheerDelayMs(0)).toBe(0);
  });

  const kinds: CheerKind[] = ['hop', 'stomp', 'rear', 'rev', 'swoop'];
  const sample = (kind: CheerKind, h: number, mass: 'light' | 'medium' | 'heavy', reduce = false) => {
    const total = cheerMs(kind, h, mass);
    return Array.from({ length: 200 }, (_, i) => cheerPose(kind, (i + 0.5) * (total / 200), h, mass, reduce));
  };

  it('starts and ends at rest, with no jump anywhere (every kind, small and big)', () => {
    for (const kind of kinds) {
      for (const [h, mass] of [[40, 'light'], [110, 'medium'], [190, 'heavy']] as const) {
        const total = cheerMs(kind, h, mass);
        expect(cheerPose(kind, 0, h, mass)).toMatchObject({ x: 0, y: 0, rot: 0, sx: 1, sy: 1, done: false });
        expect(cheerPose(kind, total, h, mass)).toMatchObject({ x: 0, y: 0, rot: 0, done: true });
        const ps = [cheerPose(kind, 0, h, mass), ...sample(kind, h, mass), cheerPose(kind, total, h, mass)];
        for (let i = 1; i < ps.length; i++) {
          const a = ps[i - 1] as ReturnType<typeof cheerPose>;
          const b = ps[i] as ReturnType<typeof cheerPose>;
          // a step of 1/200 of the motion never moves more than 1.6 lu, turns more than 2 degrees or rescales more than 4%
          expect(Math.abs(b.y - a.y)).toBeLessThan(1.6);
          expect(Math.abs(b.x - a.x)).toBeLessThan(1.6);
          expect(Math.abs(b.rot - a.rot)).toBeLessThan(0.035);
          expect(Math.abs(b.sy - a.sy)).toBeLessThan(0.04);
        }
        expect(total).toBeLessThan(1400);
      }
    }
  });

  it('a pup hops higher and quicker than a big soldier; a mammoth rears less than a horse; a mothership climbs less than a drone', () => {
    const peak = (ps: ReturnType<typeof cheerPose>[]) => Math.max(...ps.map((p) => -p.y));
    const tilt = (ps: ReturnType<typeof cheerPose>[]) => Math.max(...ps.map((p) => p.rot));
    expect(peak(sample('hop', 40, 'light'))).toBeGreaterThan(peak(sample('hop', 110, 'medium')));
    expect(cheerMs('hop', 40, 'light')).toBeLessThan(cheerMs('hop', 110, 'medium'));
    expect(tilt(sample('rear', 196, 'heavy'))).toBeLessThan(tilt(sample('rear', 118, 'medium')) * 0.6);
    expect(tilt(sample('rear', 118, 'medium'))).toBeGreaterThan(0.25);
    expect(peak(sample('swoop', 172, 'heavy'))).toBeLessThan(peak(sample('swoop', 40, 'light')));
    // the rear and the rev turn about the hind feet, the swoop about the middle, the rest about the feet
    expect(cheerPose('rear', 100, 118, 'medium').pivot).toBe('hind');
    expect(cheerPose('rev', 100, 90, 'medium').pivot).toBe('hind');
    expect(cheerPose('swoop', 100, 46, 'light').pivot).toBe('mid');
    expect(cheerPose('hop', 100, 46, 'light').pivot).toBe('feet');
  });

  it('Reduce motion halves the motion and drops the judder', () => {
    const peak = (ps: ReturnType<typeof cheerPose>[]) => Math.max(...ps.map((p) => Math.abs(p.y)));
    expect(peak(sample('hop', 46, 'light', true))).toBeCloseTo(peak(sample('hop', 46, 'light')) / 2, 5);
    const xs = sample('rev', 90, 'medium', true).map((p) => p.x);
    // without the judder the rev's x only eases back and forth once (no sign flips from a shake)
    let flips = 0;
    for (let i = 2; i < xs.length; i++) if (Math.sign((xs[i] as number) - (xs[i - 1] as number)) * Math.sign((xs[i - 1] as number) - (xs[i - 2] as number)) < 0) flips++;
    expect(flips).toBeLessThanOrEqual(2);
  });
});

describe('R6: the cheer on the atlas view', () => {
  const bodyY = (v: UnitView): number => body(v).y;

  it('waits for the unit delay, then hops, and finishes on its own beat after the battle view moves back to idle', () => {
    const s = loopSheet('biped');
    const id = 4;
    const v = loopView(s, id);
    v.play('idle', { loop: true });
    v.update(16);
    const rest = bodyY(v);
    v.play('victory');
    const delay = cheerDelayMs(id);
    v.update(Math.max(1, delay - 10));
    expect(bodyY(v)).toBeCloseTo(rest, 5);
    let top = 0;
    for (let t = 0; t < 400; t += 16) {
      v.update(16);
      top = Math.max(top, rest - bodyY(v));
    }
    expect(top).toBeGreaterThan(5);
    // the battle view's cheer window ends: the cheer is not cut off mid-air
    v.play('idle', { loop: true });
    v.update(16);
    expect(Math.abs(bodyY(v) - rest)).toBeGreaterThan(0.01);
    for (let t = 0; t < 1500; t += 16) v.update(16);
    expect(bodyY(v)).toBeCloseTo(rest, 5);
  });

  it('two units of one side do not leave the ground on the same frame', () => {
    const s = loopSheet('biped');
    const a = loopView(s, 1);
    const b = loopView(s, 2);
    const first: number[] = [];
    for (const v of [a, b]) {
      v.play('idle', { loop: true });
      v.update(16);
      const rest = bodyY(v);
      v.play('victory');
      let t = 0;
      while (Math.abs(bodyY(v) - rest) < 0.05 && t < 600) {
        v.update(8);
        t += 8;
      }
      first.push(t);
    }
    expect(Math.abs((first[0] as number) - (first[1] as number))).toBeGreaterThan(40);
  });

  it('a quad rears: the body turns front-up about its hind feet (feet stay on the ground)', () => {
    const s = loopSheet('quad');
    const v = loopView(s, 3);
    v.play('idle', { loop: true });
    v.update(16);
    const r0 = body(v).rotation;
    v.play('victory');
    let most = 0;
    for (let t = 0; t < 900; t += 16) {
      v.update(16);
      most = Math.min(most, body(v).rotation - r0);
    }
    // facing right, the front rises counter-clockwise (negative rotation)
    expect(most).toBeLessThan(-0.15);
  });

  it('a unit that is sent walking lets the cheer go at once', () => {
    const s = loopSheet('biped');
    const v = loopView(s, 6) as Looping & { setGait(o: { speedLuPerS: number }): void };
    v.play('idle', { loop: true });
    v.update(16);
    const rest = bodyY(v);
    v.play('victory');
    v.update(cheerDelayMs(6) + 120);
    expect(rest - bodyY(v)).toBeGreaterThan(0.5);
    v.setGait({ speedLuPerS: 60 });
    v.play('walk', { loop: true });
    for (let t = 0; t < 160; t += 16) v.update(16);
    // only the walk's own step remains (no hop height)
    expect(rest - bodyY(v)).toBeLessThan(4.5);
  });
});

// ---------------------------------------------------------------------------------------------
// C6: the ready loop between swings

describe('C6: the ready-loop hook', () => {
  const withReady = () => {
    const s = loopSheet('biped');
    const ready = Array.from({ length: 6 }, () => at(0));
    s.anims['ready'] = ready;
    return { ...s, animations: { ...s.animations, ready }, clips: { ...s.clips, ready: { durationsMs: Array(6).fill(110), loop: true } } };
  };
  type Engaging = Looping & { setEngaged(on: boolean): void; hasReadyLoop(): boolean };

  it('in contact a unit with a ready loop stands in it between swings, and goes back to the idle when the fight ends', () => {
    const s = withReady();
    const v = loopView(s, 3) as Engaging;
    expect(v.hasReadyLoop()).toBe(true);
    v.play('idle', { loop: true });
    v.update(16);
    expect(shownIn(s, v)).toMatch(/^idle#/);
    v.setEngaged(true);
    v.update(16);
    expect(shownIn(s, v)).toMatch(/^ready#/);
    // a swing, then back to the guard (the battle view asks for the idle after the swing)
    v.play('attack', { impactAtMs: 200 });
    v.update(100);
    expect(shownIn(s, v)).toMatch(/^attack#/);
    v.update(400);
    v.play('idle', { loop: true });
    v.update(16);
    expect(shownIn(s, v)).toMatch(/^ready#/);
    v.setEngaged(false);
    v.update(16);
    expect(shownIn(s, v)).toMatch(/^idle#/);
  });

  it('starts the ready loop at the unit phase (R1), so a line of fighters does not bob as one', () => {
    const s = withReady();
    const frames = [1, 2, 3, 4].map((id) => {
      const v = loopView(s, id) as Engaging;
      v.play('idle', { loop: true });
      v.update(16);
      v.setEngaged(true);
      v.update(1);
      return shownIn(s, v);
    });
    expect(new Set(frames).size).toBeGreaterThanOrEqual(3);
  });

  it('a sheet without a ready loop keeps its idle in contact (the staging gives it the guard room instead)', () => {
    const s = loopSheet('biped');
    const v = loopView(s, 3) as Engaging;
    expect(v.hasReadyLoop()).toBe(false);
    v.play('idle', { loop: true });
    v.update(16);
    v.setEngaged(true);
    v.update(16);
    expect(shownIn(s, v)).toMatch(/^idle#/);
  });
});

// ---------------------------------------------------------------------------------------------
// R3: the hover bob by size; R4: the turn as a hop

describe('R3: the hover bob by size', () => {
  it('a drone bobs 3 lu every second, a 200 lu craft 1 lu every 2.75 s, and sizes between in order', () => {
    expect(hoverMotion(40, 0.5)).toEqual({ ampLu: 3, periodMs: 1000 });
    const big = hoverMotion(200, 0.5);
    expect(big.ampLu).toBeCloseTo(1, 9);
    expect(big.periodMs).toBeCloseTo(2750, 9);
    let prev = hoverMotion(40, 0.5);
    for (let h = 50; h <= 220; h += 10) {
      const m = hoverMotion(h, 0.5);
      expect(m.ampLu).toBeLessThanOrEqual(prev.ampLu);
      expect(m.periodMs).toBeGreaterThanOrEqual(prev.periodMs);
      prev = m;
    }
    // per unit the period varies a little (no two flyers of a kind bob in step), the height not at all
    expect(hoverMotion(100, 0).periodMs).toBeLessThan(hoverMotion(100, 1).periodMs * 0.87);
    expect(hoverMotion(100, 0).ampLu).toBe(hoverMotion(100, 1).ampLu);
  });
});

describe('R4: the turn for home is a hop', () => {
  it('lifts the body most at the flip and lands it at the end; a heavy body barely leaves the ground', () => {
    expect(turnHop(0, 'light')).toBe(0);
    expect(turnHop(TURN_MS, 'light')).toBe(0);
    expect(turnHop(TURN_MS / 2, 'light')).toBeCloseTo(4, 9);
    expect(turnHop(TURN_MS / 2, 'heavy')).toBeLessThan(turnHop(TURN_MS / 2, 'medium'));
    expect(turnHop(TURN_MS / 2, 'medium')).toBeLessThan(turnHop(TURN_MS / 2, 'light'));
  });

  it('a unit that falls back turns round in the air', () => {
    const s = loopSheet('biped');
    const v = loopView(s, 2) as Looping & { setGait(o: { speedLuPerS: number }): void };
    v.setGait({ speedLuPerS: -60 });
    v.play('walk', { loop: true });
    let top = 0;
    let flipped = false;
    const x0 = Math.sign(body(v).scale.x);
    for (let t = 0; t < RETREAT_TURN_MS + TURN_MS + 200; t += 10) {
      v.update(10);
      // the walk's own code step bounce is at most 4 lu down and up; the turn adds its hop on top
      if (Math.sign(body(v).scale.x) !== x0) flipped = true;
      top = Math.max(top, -body(v).y);
    }
    expect(flipped).toBe(true);
    expect(top).toBeGreaterThan(2.5);
  });
  it('REVIEW fix: a turn never narrows past half the body, flips once at the top of the hop, and shows no sliver at 30 fps', () => {
    expect(turnScale(0)).toBe(1);
    expect(turnScale(TURN_MS)).toBeCloseTo(1, 9);
    expect(turnScale(TURN_MS / 2)).toBeCloseTo(TURN_MIN_WIDTH, 9);
    for (let t = 0; t <= TURN_MS; t += 1) expect(turnScale(t)).toBeGreaterThanOrEqual(TURN_MIN_WIDTH - 1e-9);
    const s = loopSheet('biped');
    const v = loopView(s, 2) as Looping & { setGait(o: { speedLuPerS: number }): void };
    v.setGait({ speedLuPerS: -60 });
    v.play('walk', { loop: true });
    v.update(10);
    const full = Math.abs(body(v).scale.x);
    let sign = Math.sign(body(v).scale.x);
    let flips = 0;
    let narrow = Infinity;
    let liftAtFlip = 0;
    const frame = 1000 / 30;
    for (let t = 0; t < RETREAT_TURN_MS + TURN_MS + 300; t += frame) {
      v.update(frame);
      const sx = body(v).scale.x;
      narrow = Math.min(narrow, Math.abs(sx) / full);
      if (Math.sign(sx) !== sign) {
        flips++;
        sign = Math.sign(sx);
        liftAtFlip = -body(v).y;
      }
    }
    expect(flips).toBe(1);
    expect(narrow).toBeGreaterThanOrEqual(TURN_MIN_WIDTH - 0.02);
    // the flip frame is in the air (the hop is 4 lu at its top for a light body)
    expect(liftAtFlip).toBeGreaterThan(2);
  });
});

describe('item 57 R2: step-and-stop below the slowest walk cycle', () => {
  // a walk of 8 frames x 100 ms at a natural 60 lu/s: the slowest cycle (3x) follows 20 lu/s, a frame then lasts 300 ms
  function walker(): AtlasData {
    const s = sheet();
    const walk = Array.from({ length: 8 }, (_, i) => at(i - 4, 40, 30));
    return {
      ...s,
      animations: { ...s.animations, walk },
      clips: { ...s.clips, walk: { durationsMs: Array(8).fill(100), loop: true, naturalSpeedLuPerS: 60 } },
    } as AtlasData;
  }
  const pose = (x: number) => ({ x, y: -118, facing: 1 as const, hpBp: 10000, shieldBp: 0, stunned: false, frozen: false, alpha: 1, levelTrim: 'none' as const, roleGlyph: 'epic' as const });
  type Walker = Dying & { setGait(o: { speedLuPerS: number }): void };
  const clockOf = (v: UnitView): number => (v as unknown as { base: { t: number } }).base.t;

  function run(speed: number, ms = 6000) {
    const v = view(walker()) as Walker;
    let x = 0;
    v.setPose(pose(x));
    v.setGait({ speedLuPerS: speed });
    v.play('walk', { loop: true });
    const out: { x: number; drawn: number; clock: number }[] = [];
    for (let t = 0; t < ms; t += 16) {
      x += (speed * 16) / 1000;
      v.setPose(pose(x));
      v.update(16);
      out.push({ x, drawn: v.root.x + body(v).x, clock: clockOf(v) });
    }
    return out;
  }

  it('at half the slowest pace it stands between steps, keeps the sim pace on average and is never more than half a stride behind', () => {
    const r = run(10);
    // stands: the walk clock waits for at least a few frames at a time
    let standFrames = 0;
    let longest = 0;
    for (let i = 1; i < r.length; i++) {
      if (r[i]!.clock === r[i - 1]!.clock) standFrames++;
      else standFrames = 0;
      longest = Math.max(longest, standFrames);
    }
    expect(longest * 16).toBeGreaterThan(200);
    // the body never runs ahead of its sim x and lags at most half a stride (20 lu/s x 2400 ms / 2 = 24 lu)
    for (const p of r.slice(10)) {
      expect(p.x - p.drawn).toBeGreaterThan(-0.01);
      expect(p.x - p.drawn).toBeLessThan(24.5);
    }
    // on average it keeps the sim pace (6 s at 10 lu/s = 60 lu)
    const last = r[r.length - 1]!;
    expect(last.drawn).toBeGreaterThan(60 - 25);
  });

  it('the body moves only with the feet: each step of the body is the slowest cycle pace times a frame (no skating)', () => {
    const r = run(10);
    const jumps: number[] = [];
    for (let i = 1; i < r.length; i++) {
      const d = r[i]!.drawn - r[i - 1]!.drawn;
      if (Math.abs(d) > 1e-6) jumps.push(d);
    }
    expect(jumps.length).toBeGreaterThan(5);
    // forward only, and never more than one frame of the feet (20 lu/s x 300 ms = 6 lu)
    for (const d of jumps) {
      expect(d).toBeGreaterThan(0);
      expect(d).toBeLessThanOrEqual(6 + 1e-6);
    }
    // and most are a whole frame of the feet: a slowed walk would move the body 3 lu a frame while its feet move 6
    const whole = jumps.filter((d) => d > 6 - 1e-6).length;
    expect(whole / jumps.length).toBeGreaterThan(0.6);
  });

  it('at or above the slowest pace it never stands (the plain walk and its frame lock)', () => {
    const r = run(30);
    for (let i = 20; i < r.length; i++) expect(r[i]!.clock).not.toBe(r[i - 1]!.clock);
  });
});
