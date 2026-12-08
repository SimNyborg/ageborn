/**
 * Art round W0, aimed clips at runtime (queue item 44's art part, contract C2). A sheet's shot clips carry `aimDeg`,
 * `release {frame, atLu}` and `omni`, and aimed variants (`<clip>_up45`, `_up70`, `_down`, `aimOf`) with exactly the
 * base clip's timing live in its extras sheet. When the battle view asks for a shot's launch angle (`aimAt`), the atlas
 * view plays, within the attack variant it plays anyway, the aimed clip drawn closest to it, with the same timing; the
 * shot leaves from that clip's `release`; emitters (`omni`) neither aim nor lean; item 44's table stays the fallback for
 * clips without data; and before the extras sheet has loaded the base clip plays, as before.
 */
import { Texture, type Container, type Sprite } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import type { UnitView, VisualDef } from '@/contracts/art';
import { aimWantDeg, ARC_MIN_LOFT_DEG, leanFor, lineDegXY, MAX_LAUNCH_DEG, pickAimVariant } from '@/render/aim';
import { AtlasAdapter, type AtlasData } from '../adapters/atlas';
import { AIMED_SLACK_DEG, aimedBaseOf, aimedLean, aimedNamesOf, aimLevelOf, clipAimOf, holdOwnWay, LEAN_MAX_RATE_DEG_S, pickAimedClip, releasePoint, stepLeanSpring, type AimCandidate } from '../adapters/atlasAim';
import { MANIFEST } from '../manifest';
import { createArtProvider } from '../provider';

const C: AimCandidate[] = [
  { anim: 'attack', deg: 0 },
  { anim: 'attack_up45', deg: 44.6 },
  { anim: 'attack_up70', deg: 70.2 },
  { anim: 'attack_down', deg: -31 },
];
const pick = (want: number, prev: '' | 'up45' | 'up70' | 'down' | null = null): string => C[pickAimedClip(C, want, prev)]!.anim;

describe('choosing the aimed clip (atlasAim.ts)', () => {
  it('names: each shot clip has up45, up70 and down variants; nothing else is aimed', () => {
    expect(aimedNamesOf('attack_b')).toEqual(['attack_b_up45', 'attack_b_up70', 'attack_b_down']);
    expect(aimedNamesOf('walk')).toEqual([]);
    expect(aimedBaseOf('attack_alt_down')).toBe('attack_alt');
    expect(aimedBaseOf('attack_up45')).toBe('attack');
    expect(aimedBaseOf('attack_b')).toBeNull();
    expect(aimedBaseOf('walk_up45')).toBeNull();
    expect(aimLevelOf('attack_c_up70')).toBe('up70');
    expect(aimLevelOf('attack')).toBe('');
  });

  it('plays the clip drawn closest to the launch angle', () => {
    expect(pick(0)).toBe('attack');
    expect(pick(12)).toBe('attack');
    expect(pick(30)).toBe('attack_up45');
    expect(pick(50)).toBe('attack_up45');
    expect(pick(60)).toBe('attack_up70');
    expect(pick(85)).toBe('attack_up70');
    expect(pick(-20)).toBe('attack_down');
    expect(pick(-60)).toBe('attack_down');
    expect(pick(-14)).toBe('attack');
  });

  it('a tie goes to the pose nearer the base clip', () => {
    // halfway between the base (0) and up45 (44.6), and between up45 and up70 (57.4)
    expect(pick(22.3)).toBe('attack');
    expect(pick(57.4)).toBe('attack_up45');
    expect(pick(-15.5)).toBe('attack');
  });

  it("keeps the last shot's level near a midpoint (no pose switch at every shot), but not beyond the slack", () => {
    // 24 fits the base by 24 and up45 by 20.6: the base stays after a base shot, up45 wins after none
    expect(pick(24, null)).toBe('attack_up45');
    expect(pick(24, '')).toBe('attack');
    expect(pick(20, 'up45')).toBe('attack_up45');
    expect(pick(20 - AIMED_SLACK_DEG, 'up45')).toBe('attack');
    // a level the variant does not have is no reason to stay
    expect(C[pickAimedClip(C.slice(0, 2), 60, 'up70')]!.anim).toBe('attack_up45');
  });

  it('no aimed clip, or no angle: the base clip', () => {
    expect(pickAimedClip([C[0]!], 60)).toBe(0);
    expect(pickAimedClip([], 60)).toBe(0);
    expect(pickAimedClip(C, Number.NaN)).toBe(0);
  });

  it("an aimed clip leans its own way only where it draws its base pose; the clip is chosen by its two-way reach (W4 review S2)", () => {
    // where an aimed variant draws its base clip's pose (its first and last frames, the idle between shots) a lean held
    // against it points the weapon past level the other way (the rifle dip): there it only goes its own way
    expect(aimedLean('up45', -14)).toBe(0);
    expect(aimedLean('up70', 6)).toBe(6);
    expect(aimedLean('down', 9)).toBe(0);
    expect(aimedLean('down', -4)).toBe(-4);
    expect(aimedLean('', -14)).toBe(-14);
    // on its aimed frames it leans either way, so a clip is chosen by what it reaches both ways (the Ion Ranger's levels
    // and a biped's 14 degrees): the base clip -19.9..8.1, up45 31.1..59.1, up70 56..84
    const ion: AimCandidate[] = [{ anim: 'attack', deg: -5.9 }, { anim: 'attack_up45', deg: 45.1 }, { anim: 'attack_up70', deg: 70 }];
    const at = (want: number, prev: '' | 'up45' | null = null, lean = 14): string => ion[pickAimedClip(ion, want, prev, lean)]!.anim;
    expect(at(31)).toBe('attack_up45'); // up45 leaned 14 down (with one way it fell 22.9 short and the base played)
    expect(at(20)).toBe('attack_up45'); // 11.1 short of up45 leaned down, 11.9 over the base leaned up
    expect(at(60)).toBe('attack_up70'); // up70 leaned 10 down
    expect(at(5)).toBe('attack');
    // a target hovering between two reaches keeps its clip (the Rifleman and the Rail Gunner swung between the base
    // clip leaned up and up45 from shot to shot), within the slack
    expect(at(20, '')).toBe('attack');
    expect(at(18, 'up45')).toBe('attack_up45');
    expect(at(16, 'up45')).toBe('attack');
    // without a lean the drawn angle alone decides, as before
    expect(at(20, null, 0)).toBe('attack_up45');
  });

  it('a lean spring held to its way where the base pose shows, and turned no faster than asked (W4 review S2)', () => {
    const s = { x: -3, v: -40 };
    holdOwnWay(s, 'up45');
    expect(s).toEqual({ x: 0, v: 0 });
    const own = { x: 2, v: -40 };
    holdOwnWay(own, 'up70');
    expect(own).toEqual({ x: 2, v: -40 });
    const d = { x: 1.5, v: 10 };
    holdOwnWay(d, 'down');
    expect(d).toEqual({ x: 0, v: 0 });
    const lvl = { x: -9, v: 3 };
    holdOwnWay(lvl, '');
    expect(lvl).toEqual({ x: -9, v: 3 });
    // a swing from 14 up to 14 down: about 10 degrees a 33 ms frame, unless the turn is bounded
    const swing = (rate?: number): number => {
      const sp = { x: 14, v: 0 };
      let most = 0;
      for (let t = 0; t < 900; t += 1000 / 30) {
        const was = sp.x;
        stepLeanSpring(sp, -14, 1000 / 30, false, rate);
        most = Math.max(most, Math.abs(sp.x - was));
      }
      expect(sp.x).toBeCloseTo(-14, 0);
      return most;
    };
    expect(swing()).toBeGreaterThan(9);
    expect(swing(LEAN_MAX_RATE_DEG_S)).toBeLessThanOrEqual((LEAN_MAX_RATE_DEG_S * 1000) / 30 / 1000 + 1e-9);
    expect((LEAN_MAX_RATE_DEG_S * 1000) / 30 / 1000).toBeLessThanOrEqual(6);
    // a biped's whole lean from rest is not slowed by it
    const free = { x: 0, v: 0 };
    const capped = { x: 0, v: 0 };
    for (let t = 0; t < 600; t += 16) {
      stepLeanSpring(free, -14, 16, false);
      stepLeanSpring(capped, -14, 16, false, LEAN_MAX_RATE_DEG_S);
      expect(Math.abs(capped.x - free.x)).toBeLessThan(0.2);
    }
  });

  it('the launch angle a shot asks for: down the line, an arc with its least loft (render/aim.ts)', () => {
    expect(aimWantDeg('direct', 30)).toBe(30);
    expect(aimWantDeg('ballistic', -12)).toBe(-12);
    expect(aimWantDeg('arc', 5)).toBe(5 + ARC_MIN_LOFT_DEG);
    expect(aimWantDeg('arc', 60)).toBe(MAX_LAUNCH_DEG);
  });

  it("a variant with aimed clips fits a shot as well as the best of its poses (item 44's variant choice)", () => {
    const level = { anim: 'attack', deg: 0, omni: false };
    const raised = { anim: 'attack_b', deg: 38, omni: false };
    // a direct shot 50 degrees up: the level variant gives way to the raised one ...
    expect(pickAimVariant([level, raised], 'attack', 'direct', 50, 14)).toBe('attack_b');
    // ... unless it has an aimed clip that can start it: then the cycle plays on (and the view plays that clip)
    expect(pickAimVariant([{ ...level, aimed: [44.6, 70.2] }, raised], 'attack', 'direct', 50, 14)).toBeNull();
  });

  it("C2's release is `{frame, atLu}`; item 44's bare point still reads; the sheet's data wins over the table", () => {
    expect(releasePoint({ frame: 6, atLu: [31.2, 52.4] })).toEqual([31.2, 52.4]);
    expect(releasePoint([10, 50])).toEqual([10, 50]);
    expect(releasePoint(undefined)).toBeUndefined();
    const table = { deg: 38, release: [12, 40] as const };
    expect(clipAimOf({ aimDeg: 20, release: { frame: 2, atLu: [10, 50] } }, table)).toEqual({ deg: 20, release: [10, 50] });
    expect(clipAimOf({ aimDeg: 20 }, table)).toEqual({ deg: 20, release: [12, 40] });
    expect(clipAimOf(undefined, table)).toBe(table);
    expect(clipAimOf({}, undefined)).toEqual({ deg: 0 });
    // an emitter: by the sheet, or by the table when the sheet gives the clip no axis
    expect(clipAimOf({ omni: true }, undefined)).toEqual({ deg: 0, omni: true });
    expect(clipAimOf({ release: { frame: 1, atLu: [5, 5] } }, { deg: 0, omni: true })).toEqual({ deg: 0, release: [5, 5], omni: true });
    // a clip with its own aim has an axis: the table's omni does not apply to it
    expect(clipAimOf({ aimDeg: 3 }, { deg: 0, omni: true })).toEqual({ deg: 3 });
  });

  it('a clip with sheet data builds its aim once (the battle reads it every frame), per table entry', () => {
    const meta = { aimDeg: 20, release: { frame: 2, atLu: [10, 50] as const } };
    const table = { deg: 38, release: [12, 40] as const };
    const first = clipAimOf(meta, table);
    expect(clipAimOf(meta, table)).toBe(first);
    // the same clip under another table entry (or none) is worked out again, and kept in turn
    const other = clipAimOf(meta, undefined);
    expect(other).not.toBe(first);
    expect(other).toEqual({ deg: 20, release: [10, 50] });
    expect(clipAimOf(meta, undefined)).toBe(other);
    // another clip (another sheet's copy of it) has its own
    expect(clipAimOf({ ...meta }, undefined)).not.toBe(other);
  });
});

// ---------------------------------------------------------------------------------------------
// The atlas view

const frameSet = new Map<string, Texture[]>();
/** Four distinct frames per clip, so a test can tell which clip and step is on screen. */
function frames(clip: string): Texture[] {
  let f = frameSet.get(clip);
  if (!f) {
    f = Array.from({ length: 4 }, () => new Texture());
    frameSet.set(clip, f);
  }
  return f;
}

const TIMING = { durationsMs: [100, 200, 100, 200], durationMs: 600, impactAt: 0.5, impactStep: 2, holdStep: 1, frames: 4, sequence: [0, 1, 2, 3] };
type ClipMeta = Record<string, unknown>;

/** A shooter's sheet with aimed variants of attack A (as if its extras sheet had merged), the base clip level. */
function sheet(o: { aimed?: boolean; omni?: boolean; altAimed?: boolean; patch?: Record<string, ClipMeta> } = {}): AtlasData {
  const aimed = o.aimed !== false;
  const animations: Record<string, Texture[]> = { idle: frames('idle'), walk: frames('walk'), attack: frames('attack'), attack_alt: frames('attack_alt'), hit: frames('hit'), die: frames('die') };
  const clips: Record<string, ClipMeta> = {
    idle: { durationsMs: [200, 200, 200, 200], loop: true },
    walk: { durationsMs: [150, 150, 150, 150], loop: true, naturalSpeedLuPerS: 60 },
    attack: { ...TIMING, aimDeg: 0, release: { frame: 2, atLu: [30, 40] }, ...(o.omni ? { omni: true } : {}) },
    attack_alt: { ...TIMING, aimDeg: 5, release: { frame: 2, atLu: [10, 70] } },
    hit: { durationsMs: [100, 100, 100, 100] },
    die: { durationsMs: [100, 100, 100, 100], hideUnitAtMs: 400 },
  };
  if (aimed) {
    for (const [name, deg, at] of [
      ['attack_up45', 44.6, [31.2, 52.4]],
      ['attack_up70', 70.2, [24, 60]],
      ['attack_down', -31, [33, 30]],
    ] as const) {
      animations[name] = frames(name);
      clips[name] = { ...TIMING, aimOf: 'attack', aimDeg: deg, release: { frame: 2, atLu: at } };
    }
  }
  if (o.altAimed) {
    animations['attack_alt_up45'] = frames('attack_alt_up45');
    clips['attack_alt_up45'] = { ...TIMING, aimOf: 'attack_alt', aimDeg: 47, release: { frame: 2, atLu: [14, 80] } };
  }
  for (const [k, v] of Object.entries(o.patch ?? {})) clips[k] = { ...clips[k], ...v };
  return { luPerUnit: 1, animations, clips, heightLu: 68, gait: 'biped' } as unknown as AtlasData;
}

type AimHooks = UnitView & {
  aimInfo(): { variants: { anim: string; deg: number; omni: boolean; aimed?: number[] }[]; next: string | null; maxLeanDeg: number } | null;
  aimLean(deg: number): void;
  aimNow(i?: number): { x: number; y: number; deg: number; drawnDeg: number; leanDeg: number; omni: boolean } | null;
  muzzleNow(i?: number): { x: number; y: number } | null;
  playAlt(o: { impactAtMs?: number; aimAt?: number }): void;
  setIdentity(o: { id: number; seed: number }): void;
  setGait(o: { speedLuPerS: number }): void;
};

/** A Crossbowman-sheeted view (item 44's table says -4 degrees; a sheet with its own aim wins). */
function view(s: AtlasData, side: 0 | 1 = 0, source = 'art/units/medieval/crossbowman.json'): AimHooks {
  const base = MANIFEST['unit.crossbowman'] ?? MANIFEST['unit.bonker'];
  if (!base) throw new Error('no base entry');
  const def: VisualDef = { ...base, source, heightLu: 68, events: { attack: { impactAt: 0.5 } } };
  const art = createArtProvider({ warn: () => {} });
  const a = new AtlasAdapter({ entries: () => [def], decor: art.procedural.baker });
  a.register(source, s);
  const v = a.createUnit({ key: 'unit.crossbowman', def, side, teamPreset: 'default', seed: 3 }) as unknown as AimHooks;
  v.setIdentity({ id: 2, seed: 3 });
  v.setPose({ x: 100, y: 0, facing: side === 0 ? 1 : -1, hpBp: 10000, shieldBp: 0, stunned: false, frozen: false, alpha: 1, levelTrim: 'none', roleGlyph: 'ranged' });
  v.setGait({ speedLuPerS: 0 });
  return v;
}

const shown = (v: UnitView): Texture => ((v.root.children[1] as Container).children[1] as Sprite).texture;
/** The clip and step on screen. */
function onScreen(v: UnitView): string {
  const t = shown(v);
  for (const [clip, f] of frameSet) {
    const i = f.indexOf(t);
    if (i >= 0) return `${clip}:${i}`;
  }
  return '?';
}

/**
 * A shooter built like a real one (W4 review S2: the numbers of the Rifleman's and the Ion Ranger's sheets): each shot
 * clip with its drawn angle and release, an aimed variant reusing its base clip's frames where its weapon is not turned
 * (`B` in `poses`), as the pipeline writes them (aimed.py: a frame of weight 0 is the base frame, not rendered again).
 */
interface ShooterSpec {
  /** The shot clips' impact point (a share of the clip; the base clip and its variants share it). */
  impactAt: number;
  durations: number[];
  impact: number;
  clips: { name: string; deg: number; at: [number, number]; poses?: string }[];
  /** The flyer's hit centre, lu from the shooter's feet (x forward, y up). */
  target: [number, number];
}

const RIFLEMAN: ShooterSpec = {
  impactAt: 291 / 748,
  durations: [40, 60, 191, 60, 70, 60, 70, 60, 67, 70],
  impact: 3,
  clips: [
    { name: 'attack', deg: -2.8, at: [56.2, 27.2] },
    { name: 'attack_up45', deg: 45, at: [35.5, 68.4], poses: 'BaaaaaaaBB' },
    { name: 'attack_up70', deg: 70.1, at: [14.7, 82.5], poses: 'BaaaaaaaBB' },
    { name: 'attack_b', deg: 1.4, at: [53.7, 18.9] },
    { name: 'attack_b_up45', deg: 45, at: [33.3, 55.9], poses: 'BaaaaaaaBB' },
    { name: 'attack_b_up70', deg: 70.1, at: [12.2, 69.7], poses: 'BaaaaaaaBB' },
  ],
  // about 22 degrees over up45's raised muzzle standing, 37 over the base clip's (the review's 19-26 and 36-41)
  target: [190, 130],
};

const ION: ShooterSpec = {
  impactAt: 0.5,
  durations: [50, 60, 80, 184, 90, 70, 70, 60, 84],
  impact: 4,
  clips: [
    { name: 'attack', deg: -5.9, at: [61.6, 28] },
    { name: 'attack_up45', deg: 45.1, at: [36.7, 78.6], poses: 'BaaaaaaaB' },
    { name: 'attack_up70', deg: 70, at: [18, 88], poses: 'BaaaaaaaB' },
    { name: 'attack_b', deg: 6.9, at: [53.2, 20.9] },
  ],
  target: [190, 130],
};

function shooterSheet(s: ShooterSpec): AtlasData {
  const animations: Record<string, Texture[]> = { idle: frames('idle'), walk: frames('walk'), hit: frames('hit'), die: frames('die') };
  const total = s.durations.reduce((a, b) => a + b, 0);
  const timing = { durationsMs: s.durations, durationMs: total, impactAt: s.impactAt, impactStep: s.impact, impactFrame: s.impact, holdStep: s.impact - 1, frames: s.durations.length, sequence: s.durations.map((_, i) => i) };
  const clips: Record<string, ClipMeta> = {
    idle: { durationsMs: [200, 200, 200, 200], loop: true },
    walk: { durationsMs: [150, 150, 150, 150], loop: true, naturalSpeedLuPerS: 60 },
    hit: { durationsMs: [100, 100, 100, 100] },
    die: { durationsMs: [100, 100, 100, 100], hideUnitAtMs: 400 },
  };
  for (const c of s.clips) {
    const base = aimedBaseOf(c.name);
    const own = s.durations.map(() => new Texture());
    animations[c.name] = base ? own.map((t, i) => (c.poses?.[i] === 'B' ? animations[base]![i]! : t)) : own;
    clips[c.name] = { ...timing, aimDeg: c.deg, release: { frame: s.impact, atLu: c.at }, ...(base ? { aimOf: base } : {}) };
  }
  return { luPerUnit: 1, animations, clips, heightLu: 68, gait: 'biped' } as unknown as AtlasData;
}

/**
 * The review's aim runs (`dip_*`, its probe's per-frame log): the shooter fires at the flyer every `everyMs` (attack
 * variants in turn, each shot asking for the launch angle from the weapon as drawn, `render/aim.ts`), and every 30 fps
 * frame the battle view leans it from the drawn weapon to the target (`leanFor`). Returns the clip each shot played, the
 * miss of the drawn weapon against the shot's line at each aimed release (deg), the lowest lean where the base pose
 * shows after an up-aimed shot (its base-pose frames and the gap between shots) and how many such frames, the lowest
 * lean at an up-aimed release, and the largest step of the lean from one frame to the next.
 */
function runShooter(s: ShooterSpec, o: { variants: string[]; seconds?: number; everyMs?: number; impactMs?: number; hitAfterMs?: number; dieAtMs?: number }) {
  const base = MANIFEST['unit.crossbowman'] ?? MANIFEST['unit.bonker'];
  if (!base) throw new Error('no base entry');
  const source = 'art/units/medieval/crossbowman.json';
  const def: VisualDef = { ...base, source, heightLu: 68, events: { attack: { impactAt: s.impactAt } } };
  const art = createArtProvider({ warn: () => {} });
  const a = new AtlasAdapter({ entries: () => [def], decor: art.procedural.baker });
  const sheetData = shooterSheet(s);
  a.register(source, sheetData);
  const v = a.createUnit({ key: 'unit.crossbowman', def, side: 0, teamPreset: 'default', seed: 3 }) as unknown as AimHooks;
  v.setIdentity({ id: 2, seed: 3 });
  v.setPose({ x: 100, y: 0, facing: 1, hpBp: 10000, shieldBp: 0, stunned: false, frozen: false, alpha: 1, levelTrim: 'none', roleGlyph: 'ranged' });
  v.setGait({ speedLuPerS: 0 });
  const max = v.aimInfo()!.maxLeanDeg;
  const [tx, ty] = [s.target[0], -s.target[1]];
  const dt = 1000 / 30;
  // the sim's wind-up (the battle stretches the clip's hold to it: R5), the clip's own by default
  const impactMs = o.impactMs ?? s.impactAt * s.durations.reduce((x, y) => x + y, 0);
  const everyMs = o.everyMs ?? 1000;
  const action = (): { name: string; anim: string; frames: readonly Texture[] } | null => (v as unknown as { action: { name: string; anim: string; frames: readonly Texture[] } | null }).action;
  const out = { shots: [] as string[], misses: [] as number[], basePoseLow: Infinity, basePoseFrames: 0, releaseLow: Infinity, maxStep: 0, leanAtDeath: 0, deadBackMs: Infinity };
  let shotAt = 0;
  let hit = false;
  let deadAt = -1;
  let miss: number | null = null;
  let upShot = false;
  let prev = 0;
  for (let f = 0; f < (o.seconds ?? 7) * 30; f++) {
    if (deadAt < 0 && f * dt >= 200 + out.shots.length * everyMs) {
      if (miss !== null) out.misses.push(miss);
      miss = null;
      const now = v.aimNow(0)!;
      const line = lineDegXY(now.x, now.y, tx, ty, 1)!;
      v.play('attack', { impactAtMs: impactMs, aimAt: aimWantDeg('direct', line), variant: o.variants[out.shots.length % o.variants.length] } as never);
      out.shots.push(action()!.anim);
      shotAt = f * dt;
      hit = false;
      const lvl = aimLevelOf(action()!.anim);
      upShot = lvl === 'up45' || lvl === 'up70';
    }
    // a blow landing just after the release (the flyer shoots back), and a death
    if (o.hitAfterMs !== undefined && !hit && deadAt < 0 && f * dt >= shotAt + impactMs + o.hitAfterMs) {
      hit = true;
      (v as unknown as { react(tier: string, dir: 1 | -1): void }).react('medium', -1);
    }
    if (o.dieAtMs !== undefined && deadAt < 0 && f * dt >= o.dieAtMs) {
      deadAt = f * dt;
      out.leanAtDeath = prev;
      (v as unknown as { dieWith(o: { dir: 1 | -1; tier: string; heavy: boolean; lieMs: number; fadeMs: number }): void }).dieWith({ dir: -1, tier: 'kill', heavy: false, lieMs: 4000, fadeMs: 300 });
    }
    const now = v.aimNow(0)!;
    const line = lineDegXY(now.x, now.y, tx, ty, 1);
    if (deadAt < 0) v.aimLean(line === null ? 0 : leanFor('direct', line, now.drawnDeg, max));
    v.update(dt);
    const after = v.aimNow(0)!;
    out.maxStep = Math.max(out.maxStep, Math.abs(after.leanDeg - prev));
    prev = after.leanDeg;
    if (deadAt >= 0) {
      if (after.leanDeg >= -1 && out.deadBackMs === Infinity) out.deadBackMs = f * dt - deadAt;
      continue;
    }
    const act = action();
    const shot = act !== null && act.name === 'attack' ? act : null;
    const aimedOf = shot ? aimedBaseOf(shot.anim) : null;
    const i = shot ? shot.frames.indexOf(shown(v)) : -1;
    const basePose = shot ? aimedOf !== null && shot.frames[i] === sheetData.animations[aimedOf]?.[i] : upShot;
    if (basePose && upShot) {
      out.basePoseFrames++;
      out.basePoseLow = Math.min(out.basePoseLow, after.leanDeg);
    }
    if (shot && aimedOf !== null && i === s.impact) {
      const at = lineDegXY(after.x, after.y, tx, ty, 1)!;
      miss = Math.max(miss ?? 0, Math.abs(after.deg - at));
      if (upShot) out.releaseLow = Math.min(out.releaseLow, after.leanDeg);
    }
  }
  if (miss !== null) out.misses.push(miss);
  return out;
}

describe('the atlas view plays the aimed clip of its variant (contract C2)', () => {
  it('a shot up at about 45 degrees plays attack_up45; its weapon angle and release are that clip\'s', () => {
    const v = view(sheet());
    v.play('attack', { impactAtMs: 300, aimAt: 48 } as never);
    v.update(16);
    expect(onScreen(v)).toBe('attack_up45:0');
    expect(v.aimNow(0)?.drawnDeg).toBe(44.6);
    // the shot leaves from the clip's release (x forward, y up in the data; y down on screen)
    expect(v.muzzleNow(0)).toEqual({ x: 31.2, y: -52.4 });
  });

  it('down at a close target plays attack_down, level the base clip, steep up attack_up70', () => {
    for (const [want, clip] of [
      [-35, 'attack_down'],
      [3, 'attack'],
      [66, 'attack_up70'],
    ] as const) {
      const v = view(sheet());
      v.play('attack', { impactAtMs: 300, aimAt: want } as never);
      v.update(16);
      expect(onScreen(v), `${want}`).toBe(`${clip}:0`);
    }
  });

  it('an aimed clip keeps the base clip\'s timing step for step (the impact on the same moment)', () => {
    const base = view(sheet());
    const up = view(sheet());
    base.play('attack', { impactAtMs: 450 } as never);
    up.play('attack', { impactAtMs: 450, aimAt: 50 } as never);
    const raw = (v: UnitView): string[] => {
      const out: string[] = [];
      for (let t = 0; t < 900; t += 10) {
        v.update(10);
        out.push(onScreen(v));
      }
      return out;
    };
    const a = raw(base);
    const b = raw(up);
    const step = (s: string): string => s.replace(/^attack(_up45)?:/, 'attack:');
    expect(b.map(step)).toEqual(a.map(step));
    // the base played its own frames and the aimed one its own, through the impact step (2)
    expect(a).toContain('attack:2');
    expect(b).toContain('attack_up45:2');
    expect(b.some((s) => s.startsWith('attack:'))).toBe(false);
  });

  it('facing left chooses alike: the launch angle is relative to the facing direction', () => {
    const v = view(sheet(), 1);
    v.play('attack', { impactAtMs: 300, aimAt: 48 } as never);
    v.update(16);
    expect(onScreen(v)).toBe('attack_up45:0');
    // the weapon points up and away from the unit, mirrored on screen
    expect(v.aimNow(0)?.deg).toBeCloseTo(44.6, 6);
    expect(v.aimNow(0)?.x).toBeLessThan(0);
  });

  it('without an asked angle (the showcases), or for an emitter, the base clip plays', () => {
    const v = view(sheet());
    v.play('attack', { impactAtMs: 300 } as never);
    v.update(16);
    expect(onScreen(v)).toBe('attack:0');
    const o = view(sheet({ omni: true }));
    o.play('attack', { impactAtMs: 300, aimAt: 60 } as never);
    o.update(16);
    expect(onScreen(o)).toBe('attack:0');
    expect(o.aimNow(0)?.omni).toBe(true);
  });

  it('before the extras sheet has loaded (no aimed frames) the first shot plays the base clip, as before', () => {
    const v = view(sheet({ aimed: false }));
    v.play('attack', { impactAtMs: 300, aimAt: 60 } as never);
    v.update(16);
    expect(onScreen(v)).toBe('attack:0');
    expect(v.aimNow(0)?.drawnDeg).toBe(0);
  });

  it('an aimed clip without its aim is never chosen; a base clip without data falls back to the table', () => {
    const v = view(sheet({ patch: { attack_up45: { aimDeg: undefined }, attack_up70: { aimDeg: undefined } } }));
    v.play('attack', { impactAtMs: 300, aimAt: 50 } as never);
    v.update(16);
    expect(onScreen(v)).toBe('attack:0');
    // the base clip with no sheet data: item 44's table for the Crossbowman (-4 degrees)
    const t = view(sheet({ aimed: false, patch: { attack: { aimDeg: undefined, release: undefined } } }));
    expect(t.aimInfo()?.variants[0]?.deg).toBe(-4);
  });

  it('reports each variant\'s aimed angles (the battle view\'s variant choice counts them)', () => {
    expect(view(sheet()).aimInfo()?.variants).toEqual([{ anim: 'attack', deg: 0, omni: false, aimed: [44.6, 70.2, -31] }]);
    expect(view(sheet({ aimed: false })).aimInfo()?.variants).toEqual([{ anim: 'attack', deg: 0, omni: false }]);
  });

  it('a hit never cuts an aimed attack before its impact hold has shown (it is an attack like its base)', () => {
    const v = view(sheet());
    v.play('attack', { impactAtMs: 300, aimAt: 50 } as never);
    v.update(50);
    v.play('hit');
    v.update(16);
    expect(onScreen(v)).toMatch(/^attack_up45:/);
  });

  it("the second attacker's clip picks its aimed variant too, and its shot leaves that clip's release", () => {
    const v = view(sheet({ altAimed: true }));
    v.playAlt({ impactAtMs: 300, aimAt: 50 });
    v.update(16);
    expect(onScreen(v)).toBe('attack_alt_up45:0');
    expect(v.aimNow(1)?.drawnDeg).toBe(47);
    expect(v.muzzleNow(1)).toEqual({ x: 14, y: -80 });
    const plain = view(sheet({ altAimed: true }));
    plain.playAlt({ impactAtMs: 300 });
    plain.update(16);
    expect(onScreen(plain)).toBe('attack_alt:0');
  });

  it("W4 review S2: shot after shot at a flyer, the Rifleman stays on up45, leans into each shot so it leaves along the barrel, and stands up again with no dip", () => {
    const r = runShooter(RIFLEMAN, { variants: ['attack', 'attack_b'] });
    // one aimed level shot after shot (it swung between the base clip leaned up and up45 at a hovering target)
    expect(r.shots.length).toBeGreaterThanOrEqual(6);
    expect(r.shots.every((a) => aimLevelOf(a) === 'up45')).toBe(true);
    // the drawn weapon and the shot's line at the release: within 8 degrees (20-27 with the one-way lean)
    expect(r.misses.length).toBeGreaterThanOrEqual(r.shots.length - 1);
    expect(Math.max(...r.misses)).toBeLessThanOrEqual(8);
    // never a lean under level where the base pose shows after an up-aimed shot (the rifle dip), and no pop
    expect(r.basePoseFrames).toBeGreaterThan(30);
    expect(r.basePoseLow).toBeGreaterThanOrEqual(-1);
    expect(r.maxStep).toBeLessThanOrEqual(6);
    // it does lean into the shot: about 14 down at the release
    expect(r.releaseLow).toBeLessThan(-10);
  });

  it('W4 review S2: in battle (the sim\'s long wind-up, a blow just after each release) the Rifleman stays on up45, hits its line and never shows its base pose leaned down', () => {
    // the battle stretches the hold to the sim's wind-up (R5), and the flyer's shots land as each recovery starts: a
    // blow may cut a recovery for the hit pose, but not while the body still leans against its clip's way
    const r = runShooter(RIFLEMAN, { variants: ['attack', 'attack_b'], impactMs: 700, hitAfterMs: 70 });
    expect(r.shots.every((a) => aimLevelOf(a) === 'up45')).toBe(true);
    expect(Math.max(...r.misses)).toBeLessThanOrEqual(8);
    expect(r.basePoseLow).toBeGreaterThanOrEqual(-1);
    expect(r.maxStep).toBeLessThanOrEqual(6);
  });

  it('W4 review S2: a shooter killed while it leans into an up-aimed shot straightens as it falls (a lean its own way stays in the fall)', () => {
    // killed in the hold of its third shot, leaned about 14 down
    const r = runShooter(RIFLEMAN, { variants: ['attack', 'attack_b'], impactMs: 700, dieAtMs: 200 + 2000 + 500 });
    expect(r.leanAtDeath).toBeLessThan(-10);
    expect(r.deadBackMs).toBeLessThanOrEqual(150);
    expect(r.maxStep).toBeLessThanOrEqual(6);
  });

  it('W4 review S2: the Ion Ranger, whose attack_b has no aimed clip, swings from attack_b leaned up into up45 leaned down at most 6 degrees a frame', () => {
    const r = runShooter(ION, { variants: ['attack', 'attack_b'] });
    expect(r.shots.filter((a) => a === 'attack_up45')).toHaveLength(Math.ceil(r.shots.length / 2));
    expect(r.shots.filter((a) => a === 'attack_b')).toHaveLength(Math.floor(r.shots.length / 2));
    expect(Math.max(...r.misses)).toBeLessThanOrEqual(8);
    expect(r.basePoseLow).toBeGreaterThanOrEqual(-1);
    expect(r.maxStep).toBeLessThanOrEqual(6);
  });

  it('the lean covers the residual: between shots the weapon counts as aimed as in the last (aimed) shot', () => {
    const v = view(sheet());
    v.play('attack', { impactAtMs: 300, aimAt: 50 } as never);
    for (let t = 0; t < 1200; t += 16) v.update(16);
    // the attack is over: the drawn aim the battle view leans from is still the aimed clip's
    expect(v.aimNow(0)?.drawnDeg).toBe(44.6);
    v.aimLean(5.4);
    for (let t = 0; t < 800; t += 16) v.update(16);
    expect(v.aimNow(0)?.deg).toBeCloseTo(50, 1);
  });
});
