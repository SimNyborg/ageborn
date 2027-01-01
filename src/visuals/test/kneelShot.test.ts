/**
 * Signatures drop 2's Firing Line (items 51/52, A18.17.5; ART-2): the line's front member kneels (the battle view asks
 * its unit view for the stand pose `kneel_fire`, a stance that kneels in once and then holds a kneeling aim), and the
 * atlas view keeps it on its knee for its whole time in the line: its shots play the kneeling shot (`kneel_shot`, the
 * attack's timing, starting and ending in the held aim; at a flyer its aimed variant) and a hit shows as the reaction
 * alone. A line formed during a standing shot kneels once that shot ends. A sheet without the kneeling aimed clips keeps
 * the standing aimed clip for a flyer (the shot leaves along the drawn musket, item 44) and the kneel locks again after
 * it, as the Square's brace does after each standing shot. The installed sheets carry the clips with the attack's
 * timing. The Square (A18.17.5): a member standing in its brace takes its hits as the reaction alone, as the kneel does,
 * so a Carbineer in a Square (its installed sheets) never shows its guard; every line troop's installed sheets carry
 * the Square, the kneel and the kneeling shot. Visual only.
 */
import { Texture, type Container, type Sprite } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import type { UnitView, VisualDef } from '@/contracts/art';
import { contentFor, LATEST_SIGNATURE_DROP } from '@/content/drops';
import { AtlasAdapter, type AtlasData } from '@/visuals/adapters/atlas';
import { poseTimeline, timelineImpactMs } from '@/visuals/adapters/atlasMotion';
import { MANIFEST } from '@/visuals/manifest';
import { createArtProvider } from '@/visuals/provider';
import { UNIT_SHEETS } from '@/visuals/unitSheets.gen';

const tex = (n: number): Texture[] => Array.from({ length: n }, () => new Texture());

/** The shot timing every Fusilier shot clip shares (art/blender/units/fusilier.py ATTACK_MS: the shot at step 5). */
const SHOT_MS = [40, 50, 54, 160, 70, 70, 60, 60, 56, 50, 50, 70];
const SHOT = { durationsMs: SHOT_MS, impactAt: 0.4734, impactStep: 5, impactFrame: 5, holdStep: 3, holdLoop: [3, 4] as const, sequence: [0, 1, 2, 3, 4, 5, 6, 6, 7, 8, 9, 10] };

interface TestSheet {
  data: AtlasData;
  anims: Record<string, Texture[]>;
}

/**
 * A sheet in the Fusilier's layout: the base clips, the standing shot B, a shot aimed up at a flyer, and drop 2's poses:
 * the kneel (a 200 ms kneel-in, then a held aim from step 2) with its kneeling shot (unless `kneelShot` is false) and
 * that shot's aimed variant (unless `kneelAimed` is false), and the Square (a 180 ms brace-in, then a held loop from
 * step 2).
 */
function sheet(kneelShot = true, kneelAimed = true): TestSheet {
  const anims: Record<string, Texture[]> = {
    idle: tex(6), walk: tex(8), attack: tex(12), attack_b: tex(12), attack_up45: tex(12), hit: tex(5), die: tex(10),
    kneel_fire: tex(6), square: tex(6),
  };
  const clips: Record<string, AtlasData['clips'][string]> = {
    idle: { durationsMs: [153, 154, 153, 153, 154, 153], loop: true },
    walk: { durationsMs: Array(8).fill(82) as number[], loop: true, naturalSpeedLuPerS: 81.25 },
    attack: { ...SHOT, muzzle: [49.8, 18.3] },
    attack_b: { ...SHOT, muzzle: [48.1, 32.4] },
    attack_up45: { ...SHOT, aimDeg: 45, aimOf: 'attack', release: { frame: 5, atLu: [32.2, 56.7] } },
    hit: { durationsMs: [60, 60, 60, 60, 70] },
    die: { durationsMs: [70, 70, 70, 70, 70, 70, 70, 70, 70, 65], hideUnitAtMs: 695 },
    kneel_fire: { durationsMs: [90, 110, 240, 200, 240, 200], loop: true, loopFrom: 2, sequence: [0, 1, 2, 3, 4, 3] },
    square: { durationsMs: [80, 100, 260, 220, 260, 220], loop: true, loopFrom: 2, sequence: [0, 1, 2, 3, 4, 3] },
  };
  if (kneelShot) {
    anims['kneel_shot'] = tex(12);
    clips['kneel_shot'] = { ...SHOT, aimDeg: 0.8, release: { frame: 5, atLu: [52.8, 9.4] } };
  }
  if (kneelShot && kneelAimed) {
    anims['kneel_shot_up45'] = tex(12);
    clips['kneel_shot_up45'] = { ...SHOT, aimDeg: 45, aimOf: 'kneel_shot', release: { frame: 5, atLu: [38.0, 44.1] } };
  }
  return { data: { luPerUnit: 1, animations: anims, clips }, anims };
}

/** The atlas view's duck-typed battle hooks: the shot's variant and launch angle (C2), the poses, the hit reaction. */
type KneelView = Omit<UnitView, 'play'> & {
  play(clip: string, o?: { durationMs?: number; impactAtMs?: number; loop?: boolean; variant?: string; aimAt?: number }): void;
  setPoses(o: { stand: string | null; move: string | null }): void;
  react(tier: 'light', dir: 1 | -1): void;
};

function view(s: TestSheet, key = 'unit.fusilier'): KneelView {
  const def = MANIFEST[key];
  if (!def) throw new Error(key);
  const art = createArtProvider({ warn: () => {} });
  const a = new AtlasAdapter({ entries: () => [def], decor: art.procedural.baker });
  const d: VisualDef = { ...def, heightLu: def.heightLu };
  a.register(def.source, { ...s.data, heightLu: def.heightLu });
  const v = a.createUnit({ key, def: d, side: 0, teamPreset: 'default', seed: 9 }) as unknown as KneelView;
  v.setPose({ x: 100, y: 0, facing: 1, hpBp: 10000, shieldBp: 0, stunned: false, frozen: false, alpha: 1, levelTrim: 'none', roleGlyph: 'ranged' });
  v.play('idle', { loop: true });
  v.update(16);
  return v;
}

const body = (v: KneelView): Container => v.root.children[1] as Container;
const shown = (v: KneelView): Texture => (body(v).children[1] as Sprite).texture;
/** The ghost of the cross-dissolve (atlas.ts: team, base, ghost team, ghost base, flash). */
const ghost = (v: KneelView): Sprite => body(v).children[3] as Sprite;
/** The clip and step of a texture of the sheet. */
function clipOf(s: TestSheet, t: Texture): { anim: string; step: number } {
  for (const [anim, list] of Object.entries(s.anims)) {
    const step = list.indexOf(t);
    if (step >= 0) return { anim, step };
  }
  return { anim: '?', step: -1 };
}
/** The clip and step of the frame on screen. */
function frame(s: TestSheet, v: KneelView): { anim: string; step: number } {
  return clipOf(s, shown(v));
}
/** Runs the view `ms` in 16 ms frames and returns what each frame showed. */
function run(s: TestSheet, v: KneelView, ms: number): { anim: string; step: number }[] {
  const out: { anim: string; step: number }[] = [];
  for (let t = 0; t < ms; t += 16) {
    v.update(16);
    out.push(frame(s, v));
  }
  return out;
}
const KNEELING = new Set(['kneel_fire', 'kneel_shot']);

describe('the Firing Line kneel (signatures drop 2)', () => {
  it('the front member kneels for its whole time in the line, its shots and the hits it takes included', () => {
    const s = sheet();
    const v = view(s);
    v.setPoses({ stand: 'kneel_fire', move: null });
    const seen: { anim: string; step: number }[] = [];
    // ten seconds in the line: a shot every 2 s (the Fusilier's interval, its impact at the 1 s wind-up), a level aim
    // (the variant cycle alternates the hip shot and the shoulder shot), a hit every 700 ms, the guard asked for again
    // between shots as the battle view does
    for (let t = 0; t < 10_000; t += 16) {
      if (t % 2000 < 16 && t > 0) v.play('attack', { impactAtMs: 1000, aimAt: 2 });
      if (t % 700 < 16 && t > 0) v.react('light', -1);
      if (t % 2000 >= 1600 && t % 2000 < 1616) v.play('idle', { loop: true });
      v.update(16);
      seen.push(frame(s, v));
    }
    expect(seen.filter((f) => !KNEELING.has(f.anim))).toEqual([]);
    // it did shoot: every shot reached its impact step and its last step, on its knee
    const shot = seen.filter((f) => f.anim === 'kneel_shot').map((f) => f.step);
    expect(shot).toContain(5);
    expect(shot).toContain(11);
    // the kneel-in plays once, at the start; after every shot the held aim goes on (the shot ends kneeling)
    const lockAt = seen.map((f, i) => (f.anim === 'kneel_fire' && f.step < 2 ? i : -1)).filter((i) => i >= 0);
    expect(lockAt.length).toBeGreaterThan(0);
    expect(Math.max(...lockAt) * 16).toBeLessThanOrEqual(220);
    v.destroy();
  });

  it('a line formed during a standing shot kneels once that shot ends, from the first step of its kneel', () => {
    const s = sheet();
    const v = view(s);
    v.play('attack', { impactAtMs: 1000, aimAt: 2 });
    run(s, v, 300);
    expect(frame(s, v).anim).toMatch(/^attack/);
    v.setPoses({ stand: 'kneel_fire', move: null });
    const seen = run(s, v, 1600);
    const first = seen.findIndex((f) => f.anim === 'kneel_fire');
    expect(first).toBeGreaterThan(0);
    // the standing shot plays out on its feet, then the kneel locks from its start and holds
    expect(seen.slice(0, first).every((f) => /^attack/.test(f.anim))).toBe(true);
    expect(seen[first]).toEqual({ anim: 'kneel_fire', step: 0 });
    const held = seen.findIndex((f, i) => i > first && f.step >= 2);
    expect(seen.slice(first, held).every((f) => f.anim === 'kneel_fire' && f.step < 2)).toBe(true);
    expect(seen.slice(held).every((f) => f.anim === 'kneel_fire' && f.step >= 2)).toBe(true);
    // the next shot kneels
    v.play('attack', { impactAtMs: 1000, aimAt: 2 });
    expect(run(s, v, 1500).every((f) => KNEELING.has(f.anim))).toBe(true);
    v.destroy();
  });

  it('a shot aimed up at a flyer kneels too, on the kneeling shot aimed up, and the held aim goes on after it', () => {
    const s = sheet();
    const v = view(s);
    v.setPoses({ stand: 'kneel_fire', move: null });
    run(s, v, 400);
    v.play('attack', { impactAtMs: 1000, aimAt: 50, variant: 'attack' });
    const seen = run(s, v, 1900);
    const back = seen.findIndex((f) => f.anim === 'kneel_fire');
    expect(back).toBeGreaterThan(0);
    expect(seen.slice(0, back).every((f) => f.anim === 'kneel_shot_up45')).toBe(true);
    expect(seen.slice(back).every((f) => f.anim === 'kneel_fire' && f.step >= 2)).toBe(true);
    // and a level shot after it is the level kneeling shot
    v.play('attack', { impactAtMs: 1000, aimAt: 2 });
    v.update(16);
    expect(frame(s, v).anim).toBe('kneel_shot');
    v.destroy();
  });

  it('a sheet without the kneeling aimed shots keeps the standing aimed clip for a flyer, and the kneel locks again', () => {
    const s = sheet(true, false);
    const v = view(s);
    v.setPoses({ stand: 'kneel_fire', move: null });
    run(s, v, 400);
    v.play('attack', { impactAtMs: 1000, aimAt: 50, variant: 'attack' });
    const seen = run(s, v, 1900);
    const back = seen.findIndex((f) => f.anim === 'kneel_fire');
    expect(seen.slice(0, back).every((f) => f.anim === 'attack_up45')).toBe(true);
    expect(seen[back]).toEqual({ anim: 'kneel_fire', step: 0 });
    v.destroy();
  });

  it('a kneeling shot in flight when the line breaks ends on its knee, and the guard comes back dissolved', () => {
    const s = sheet();
    const v = view(s);
    v.setPoses({ stand: 'kneel_fire', move: null });
    run(s, v, 400);
    v.play('attack', { impactAtMs: 1000, aimAt: 2 });
    run(s, v, 1100);
    expect(frame(s, v).anim).toBe('kneel_shot');
    v.setPoses({ stand: null, move: null });
    let i = 0;
    while (frame(s, v).anim === 'kneel_shot' && i++ < 60) v.update(16);
    expect(frame(s, v).anim).toBe('idle');
    expect(ghost(v).visible).toBe(true);
    // a shot out of the line stands
    run(s, v, 600);
    v.play('attack', { impactAtMs: 1000, aimAt: 2 });
    v.update(16);
    expect(frame(s, v).anim).toMatch(/^attack/);
    v.destroy();
  });

  it("the Square's brace locks again after each standing shot", () => {
    const s = sheet();
    const v = view(s);
    v.setPoses({ stand: 'square', move: null });
    expect(run(s, v, 600).at(-1)?.step).toBeGreaterThanOrEqual(2);
    v.play('attack', { impactAtMs: 1000, aimAt: 2 });
    const seen = run(s, v, 1900);
    const back = seen.findIndex((f) => f.anim === 'square');
    expect(seen.slice(0, back).every((f) => /^attack/.test(f.anim))).toBe(true);
    expect(seen[back]).toEqual({ anim: 'square', step: 0 });
    expect(seen.slice(back).some((f) => f.step >= 2)).toBe(true);
    v.destroy();
  });

  it('a sheet without the kneeling shot (an older install) shoots its own shot from the kneel', () => {
    const s = sheet(false);
    const v = view(s);
    v.setPoses({ stand: 'kneel_fire', move: null });
    run(s, v, 400);
    v.play('attack', { impactAtMs: 1000, aimAt: 2 });
    v.update(16);
    expect(frame(s, v).anim).toMatch(/^attack/);
    v.destroy();
  });
});

describe("drop 2's one-shot poses (the tunnel, the backstep)", () => {
  it('cut straight in from the walk, with no dissolve ghost of the walk frame over them', () => {
    for (const clip of ['surface', 'hop_back']) {
      const s = sheet();
      // (the sheet's animation list is `anims` itself)
      s.anims[clip] = tex(6);
      (s.data.clips as Record<string, AtlasData['clips'][string]>)[clip] = { durationsMs: [260, 240, 200, 200, 280, 320] };
      const v = view(s);
      v.play('walk', { loop: true });
      run(s, v, 200);
      expect(frame(s, v).anim).toBe('walk');
      v.play(clip);
      v.update(16);
      expect(frame(s, v).anim, clip).toBe(clip);
      expect(ghost(v).visible, clip).toBe(false);
      v.destroy();
    }
  });
});

interface ClipMeta {
  durationsMs?: number[];
  sequence?: number[];
  loop?: boolean;
  loopFrom?: number;
  impactAt?: number;
  impactStep?: number;
  holdStep?: number;
  holdLoop?: number[];
  aimDeg?: number;
  release?: unknown;
}
interface SheetJson {
  animations: Record<string, string[]>;
  meta: { ageborn: { clips: Record<string, ClipMeta> } };
}
const SHEETS = import.meta.glob<SheetJson>('/public/art/units/*/*.json', { eager: true, import: 'default' });

describe('the installed kneel (signatures drop 2)', () => {
  it("every sheet with a kneeling shot gives it the attack's timing and aimed variants, and starts it on its stance's held aim", () => {
    let n = 0;
    for (const [path, x] of Object.entries(SHEETS)) {
      const shot = x.meta.ageborn.clips['kneel_shot'];
      // (ART-2: the kneel and its shots live in the drop-only pose sheet of drop 2, `<slug>.sig2.x.json`)
      if (!shot || !/\.sig\d*\.x\.(hd\.)?json$/.test(path)) continue;
      const core = SHEETS[path.replace(/\.sig\d*\.x\.(hd\.)?json$/, (_m, hd: string | undefined) => (hd ? '.hd.json' : '.json'))];
      const attack = core?.meta.ageborn.clips['attack'];
      expect(attack, path).toBeDefined();
      for (const k of ['durationsMs', 'impactAt', 'impactStep', 'holdStep', 'holdLoop'] as const) expect(shot[k], `${path} ${k}`).toEqual(attack?.[k]);
      expect(shot.loop === true, path).toBe(false);
      // a shot clip (its aim data: tests/integrity/aimData.test.ts) with its aimed variants, so a flyer is shot from the
      // knee too, with the same timing
      expect(shot.aimDeg, path).toBeDefined();
      for (const aim of ['kneel_shot_up45', 'kneel_shot_up70']) {
        const v = x.meta.ageborn.clips[aim];
        expect(v, `${path} ${aim}`).toBeDefined();
        for (const k of ['durationsMs', 'impactAt', 'impactStep', 'holdStep', 'holdLoop'] as const) expect(v?.[k], `${path} ${aim} ${k}`).toEqual(shot[k]);
        expect(x.animations[aim]?.[0], `${path} ${aim}`).toBe(x.animations['kneel_shot']?.[0]);
      }
      const stance = x.meta.ageborn.clips['kneel_fire'];
      expect(stance?.loop, path).toBe(true);
      const from = stance?.loopFrom ?? 0;
      expect(from, path).toBeGreaterThan(0);
      expect(x.animations['kneel_shot']?.[0], path).toBe(x.animations['kneel_fire']?.[from]);
      n++;
    }
    expect(n).toBeGreaterThan(0);
  });
});

/** A card's installed 1x sheets (the core, the extras and the pose sheets) as one atlas, each clip's frames its own textures. */
function installed(age: string, slug: string): TestSheet {
  const core = SHEETS[`/public/art/units/${age}/${slug}.json`];
  const x = SHEETS[`/public/art/units/${age}/${slug}.x.json`];
  if (!core || !x) throw new Error(`${age}/${slug}`);
  const poses = Object.entries(SHEETS)
    .filter(([path]) => path.startsWith(`/public/art/units/${age}/${slug}.sig`) && /\.sig\d*\.x\.json$/.test(path))
    .map(([, sh]) => sh);
  const anims: Record<string, Texture[]> = {};
  for (const sh of [core, x, ...poses]) for (const [anim, names] of Object.entries(sh.animations)) anims[anim] = tex(names.length);
  const clips = Object.assign({}, ...[core, x, ...poses].map((sh) => sh.meta.ageborn.clips)) as AtlasData['clips'];
  return { data: { luPerUnit: 1, animations: anims, clips }, anims };
}

describe('the Square (signatures drop 2)', () => {
  it('a member standing in its brace takes its hits as the reaction alone; one walking on takes the walk\'s hit pose', () => {
    const s = sheet();
    const v = view(s);
    v.setPoses({ stand: 'square', move: null });
    run(s, v, 600);
    const seen: { anim: string; step: number }[] = [];
    for (let t = 0; t < 3000; t += 16) {
      if (t % 500 < 16) v.react('light', -1);
      v.update(16);
      seen.push(frame(s, v));
    }
    expect(seen.filter((f) => f.anim !== 'square' || f.step < 2)).toEqual([]);
    // the Square's slowed pace: a member walking on is not in its brace, and a hit shows the walk's hit pose as before
    v.play('walk', { loop: true });
    run(s, v, 300);
    v.react('light', -1);
    expect(run(s, v, 200).some((f) => f.anim === 'hit')).toBe(true);
    v.destroy();
  });

  it('a Carbineer in a Square never shows its guard: its shots, a shot at a flyer, the hits it takes and the guard asked for between shots included', () => {
    const s = installed('industrial', 'carbineer');
    expect(s.anims['square']?.length ?? 0).toBeGreaterThan(0);
    const v = view(s, 'unit.carbineer');
    // it forms the Square from its guard (the pose swap's dissolve), then braces in
    v.setPoses({ stand: 'square', move: null });
    run(s, v, 300);
    const seen: { anim: string; step: number }[] = [];
    const ghosts: { anim: string; step: number }[] = [];
    // ten seconds in the Square against a charger: a shot every 2.4 s (the Carbineer's 1200 ms at the Square's half
    // rate, its impact at half of it), every third one at a flyer (an aimed clip); a hit every 700 ms; the guard asked
    // for again between shots, as the battle view does
    let shots = 0;
    for (let t = 16; t < 10_000; t += 16) {
      if (t % 2400 < 16) v.play('attack', { impactAtMs: 1200, aimAt: ++shots % 3 === 0 ? 50 : 2 });
      if (t % 700 < 16) v.react('light', -1);
      if (t % 2400 >= 2100 && t % 2400 < 2116) v.play('idle', { loop: true });
      v.update(16);
      seen.push(frame(s, v));
      if (ghost(v).visible) ghosts.push(clipOf(s, ghost(v).texture));
    }
    const guard = (f: { anim: string }): boolean => f.anim === 'idle' || f.anim === 'hit';
    expect(seen.filter(guard)).toEqual([]);
    expect(ghosts.filter(guard)).toEqual([]);
    expect(seen.filter((f) => f.anim !== 'square' && !/^attack/.test(f.anim))).toEqual([]);
    // it shot (an aimed clip among the shots), braced in again after each shot and held the brace between them
    expect(seen.some((f) => /^attack.*_up\d+$/.test(f.anim))).toBe(true);
    const braceIns = seen.filter((f, i) => f.anim === 'square' && f.step === 0 && seen[i - 1]?.anim !== 'square').length;
    expect(braceIns).toBeGreaterThanOrEqual(3);
    expect(seen.filter((f) => f.anim === 'square' && f.step >= 2).length).toBeGreaterThan(seen.length / 3);
    v.destroy();
  });

  it("every line troop's installed sheets carry the Square, the kneel and the kneeling shot, its skins' too", () => {
    const c = contentFor({ signatures: LATEST_SIGNATURE_DROP });
    const line = Object.values(c.units).filter((u) => u.formation === 'line');
    expect(line.length).toBeGreaterThan(0);
    for (const u of line) {
      const sum = UNIT_SHEETS.find((x) => x.visualId === u.visualId);
      expect(sum, u.id).toBeDefined();
      // (ART-2: in the drop-only pose sheets, `<slug>.sig<N>.x.json`; per sheet and density, their clips together)
      const re = new RegExp(`^/public/art/units/${sum?.age ?? ''}/(${sum?.slug ?? ''}(?:@[a-z0-9_]+)?)\\.sig\\d*\\.x\\.(hd\\.)?json$`);
      const sheets = new Map<string, SheetJson[]>();
      for (const [path, x] of Object.entries(SHEETS)) {
        const m = re.exec(path);
        if (m) sheets.set(`${m[1] ?? ''}${m[2] ? ' hd' : ''}`, [...(sheets.get(`${m[1] ?? ''}${m[2] ? ' hd' : ''}`) ?? []), x]);
      }
      // the card's own pose sheets, 1x and HD, and its skins'
      expect(sheets.size, u.id).toBeGreaterThanOrEqual(2);
      for (const [key, files] of sheets) {
        const has = (clip: string): SheetJson | undefined => files.find((f) => (f.animations[clip]?.length ?? 0) > 0);
        for (const clip of ['square', 'kneel_fire', 'kneel_shot']) expect(has(clip), `${key} ${clip}`).toBeDefined();
        // the stances hold their loop after their lock (the view keeps them while the formation holds)
        for (const clip of ['square', 'kneel_fire']) expect(has(clip)?.meta.ageborn.clips[clip]?.loopFrom ?? 0, `${key} ${clip}`).toBeGreaterThan(0);
      }
    }
  });
});

describe("drop 3's lock-in poses (ART-3, REV-MOTION d3-art nits 1 and 2)", () => {
  /** A shield lock in drop 3's layout: three lock steps (dip, slam, rebound), then a held loop from step 3. */
  function withLock(relock: boolean): TestSheet {
    const s = sheet();
    s.anims['shield_lock'] = tex(7);
    (s.data.clips as Record<string, AtlasData['clips'][string]>)['shield_lock'] = {
      durationsMs: [80, 90, 90, 220, 180, 220, 180],
      loop: true,
      loopFrom: 3,
      ...(relock ? { relock: true } : {}),
    };
    return s;
  }

  it('a pose that locks cuts straight in from the walk while its lock plays, with no dissolve ghost', () => {
    const s = withLock(false);
    const v = view(s);
    v.play('walk', { loop: true });
    run(s, v, 200);
    // the troop stops and takes its stance (the battle view's stand pose)
    v.setPoses({ stand: 'shield_lock', move: null });
    v.play('idle', { loop: true });
    v.update(16);
    expect(frame(s, v)).toEqual({ anim: 'shield_lock', step: 0 });
    expect(ghost(v).visible).toBe(false);
    v.destroy();
  });

  it('a stance whose sheet says `relock` locks again after each shot; without it the hold comes straight back', () => {
    for (const relock of [true, false]) {
      const s = withLock(relock);
      const v = view(s);
      v.setPoses({ stand: 'shield_lock', move: null });
      // into the held loop (steps 3-6)
      expect(run(s, v, 600).at(-1)?.step).toBeGreaterThanOrEqual(3);
      v.play('attack', { impactAtMs: 1000, aimAt: 2 });
      const seen = run(s, v, 1900);
      const back = seen.findIndex((f) => f.anim === 'shield_lock');
      expect(back, String(relock)).toBeGreaterThan(0);
      if (relock) {
        // the dip first, then the slam, then the hold
        expect(seen[back]).toEqual({ anim: 'shield_lock', step: 0 });
        expect(seen.slice(back).some((f) => f.step === 1)).toBe(true);
        expect(seen.slice(back).some((f) => f.step >= 3)).toBe(true);
      } else expect(seen[back]!.step, 'the held part').toBeGreaterThanOrEqual(3);
      v.destroy();
    }
  });
});

describe('a timed pose played late (drop 3: the Dive Bomber\'s `dive`)', () => {
  const STEPS = [150, 200, 250, 300, 300, 300, 250, 250, 140, 140, 140];

  it('on time it is the authored clip; late it skips its leading steps, never past the hold; the drop stays on time', () => {
    const on = poseTimeline(STEPS, 8, 2000, 5);
    expect(on.map((s) => s.step)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(timelineImpactMs(on, 8)).toBeCloseTo(2000, 6);
    // a second late: the climb and the roll-over go, the dive keeps its frame lengths (no squeeze)
    const late = poseTimeline(STEPS, 8, 1100, 5);
    expect(late[0]?.step).toBe(4);
    expect(timelineImpactMs(late, 8)).toBeCloseTo(1100, 6);
    for (const s of late) expect(s.ms).toBeCloseTo(STEPS[s.step] ?? 0, 6);
    // seen 400 ms before the strike: it starts at the held dive and only the held steps compress
    const veryLate = poseTimeline(STEPS, 8, 400, 5);
    expect(veryLate[0]?.step).toBe(5);
    expect(timelineImpactMs(veryLate, 8)).toBeCloseTo(400, 6);
    expect(Math.min(...veryLate.slice(0, 3).map((s) => s.ms))).toBeGreaterThan(100);
    // later than authored: the held step takes the extra, as an attack's wind-up
    const slow = poseTimeline(STEPS, 8, 2600, 5);
    expect(slow.find((s) => s.step === 5)?.ms).toBeGreaterThan(300);
    expect(timelineImpactMs(slow, 8)).toBeCloseTo(2600, 6);
  });

  it('the installed sheet: played 400 ms before the strike it opens on the held dive and drops on time', () => {
    const s = installed('modern', 'dive_bomber');
    const v = view(s, 'unit.dive_bomber');
    v.play('dive', { impactAtMs: 400 });
    const seen = run(s, v, 700);
    expect(seen[0]).toEqual({ anim: 'dive', step: 5 });
    const drop = seen.findIndex((f) => f.anim === 'dive' && f.step === 8);
    // frame k shows the view after (k + 1) x 16 ms: the drop first shows in the frame that crosses 400 ms
    expect((drop + 1) * 16).toBeGreaterThanOrEqual(400);
    expect((drop + 1) * 16).toBeLessThan(400 + 16);
  });

  it("the Strafer's installed `strafe`: on time it opens on the lock, late on the held dive; the first burst lands on time", () => {
    const s = installed('cosmic', 'star_fighter');
    const v = view(s, 'unit.star_fighter');
    v.play('strafe', { impactAtMs: 2000 });
    const onTime = run(s, v, 2100);
    expect(onTime[0]).toEqual({ anim: 'strafe', step: 0 });
    const burst = onTime.findIndex((f) => f.anim === 'strafe' && f.step === 8);
    expect((burst + 1) * 16).toBeGreaterThanOrEqual(2000);
    expect((burst + 1) * 16).toBeLessThan(2000 + 16);
    const late = view(s, 'unit.star_fighter');
    late.play('strafe', { impactAtMs: 500 });
    const seen = run(s, late, 700);
    expect(seen[0]).toEqual({ anim: 'strafe', step: 5 });
    const b2 = seen.findIndex((f) => f.anim === 'strafe' && f.step === 8);
    expect((b2 + 1) * 16).toBeGreaterThanOrEqual(500);
    expect((b2 + 1) * 16).toBeLessThan(500 + 16);
  });
});
