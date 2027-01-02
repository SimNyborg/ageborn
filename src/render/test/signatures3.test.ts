/**
 * The drop-3 signature tells (DESIGN A18.17.18; docs/signatures/PLAN-3.md 6.6, track VIEW-3): Fuse, Dive (bomb and
 * strafe), the hardlight Cover and the EMP switch, the Sandbag's glance and the primed glint, in the art (every id in
 * the manifest, the colour rule, Lite and Reduce motion), in the event mapper (each drop-3 event maps to its effects
 * and state) and in the battle view's overlay (the charges, the marks and the diving plane, the walls, the glints);
 * and the release switch: streams without drop-3 events or fields (live, drops 1 and 2) play none of it.
 */
import type { MatchConfig, SimEvent } from '@/contracts';
import { content } from '@/content';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { FakeSim, fakeMatchConfig } from '@/contracts/fakes/sim';
import type { EffectView } from '@/contracts/art';
import { mulberry32 } from '@/core';
import { withDrop3Preview } from '@/dev/sigfx/drop3Preview';
import { loopPhase, RETREAT_TURN_MS, RETREAT_UNTURN_MS, TURN_MS, turnHop, turnScale } from '@/visuals/adapters/atlasMotion';
import { effectColorRule } from '@/visuals/checks';
import { signatureFxVariants } from '@/visuals/effects/recipes';
import { SIGNATURE_FX_IDS_3, SIGNATURE_PARTS_3, STRIP_Y_LU } from '@/visuals/effects/signatureRecipes';
import { MANIFEST } from '@/visuals/manifest';
import { getPart } from '@/visuals/parts/registry';
import { createArtProvider } from '@/visuals/provider';
import { Container, Graphics, Sprite } from 'pixi.js';
import { afterEach, describe, expect, it } from 'vitest';
import { BattleView } from '../battleView';
import { EventMapper, type UnitInfo } from '../eventMapper';
import { cloneFeelConfig, defaultFeelConfig, signatureTuning } from '../feelConfig';
import type { LabelFactory } from '../feel/numbers';
import { HARDLIGHT_SCREEN_FRAMES, type ScreenFrame } from '../hardlightScreens';
import { glanceMatOf, PRIMED_ANCHORS, SignatureState, SIG_MAT_CODE, shieldMatOf, signatureClips, type SignatureOverlay } from '../signatureFeel';
import type { ViewAction } from '../types';
import { A14_EFFECT_IDS } from './designIds';

const T = 100;
const DROP3 = withDrop3Preview(content);
const SIG3 = new Set<string>(SIGNATURE_FX_IDS_3);

type EvBody<E extends SimEvent['e']> = SimEvent extends infer U ? (U extends { e: infer K } ? (E extends K ? Omit<U, 'e' | 'tick'> : never) : never) : never;
function ev<E extends SimEvent['e']>(e: E, body: EvBody<E>, tick = T): SimEvent {
  return { e, tick, ...body } as unknown as SimEvent;
}

/** Ours (side 0) on the left, theirs on the right. */
const UNITS: Record<number, UnitInfo> = {
  1: { side: 0, card: 'sticky_bomber', x: 600 },
  2: { side: 1, card: 'walker_mech', x: 640 },
  3: { side: 0, card: 'dive_bomber', x: 560 },
  4: { side: 1, card: 'star_fighter', x: 900 },
  5: { side: 1, card: 'barrier_trooper', x: 700 },
  6: { side: 0, card: 'emp_saboteur', x: 640 },
  7: { side: 1, card: 'sandbag_carrier', x: 720 },
  8: { side: 0, card: 'rifleman', x: 560 },
  9: { side: 1, card: 'ion_ranger', x: 760 },
};

function mapper(c = DROP3): EventMapper {
  return new EventMapper({ content: c, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
}

function run(m: EventMapper, events: SimEvent[], tick = T): ViewAction[] {
  m.tick = tick;
  return m.map(events, (id) => UNITS[id]);
}

function pick<A extends ViewAction['a']>(out: ViewAction[], a: A): Extract<ViewAction, { a: A }>[] {
  return out.filter((x): x is Extract<ViewAction, { a: A }> => x.a === a);
}
const fxOf = (out: ViewAction[], id: string) => pick(out, 'fx').filter((f) => f.effectId === id);
const fx = (out: ViewAction[]): string[] => pick(out, 'fx').map((f) => f.effectId);

// ------------------------------------------------------------------------------------------------
// The art

const art = createArtProvider({ warn: () => {}, dpr: 1 });
const open: EffectView[] = [];

function play(id: string, o: Record<string, number> = {}): EffectView {
  const e = art.createEffect(id, o);
  e.playAt({ x: 0, y: 0 }, o);
  open.push(e);
  return e;
}

afterEach(() => {
  for (const e of open.splice(0)) e.destroy();
});

function sprites(c: Container): Sprite[] {
  const out: Sprite[] = [];
  for (const ch of c.children) {
    if (ch instanceof Sprite) {
      if (ch.visible) out.push(ch);
    } else if (ch instanceof Container) out.push(...sprites(ch));
  }
  return out;
}

function runOut(e: EffectView, step = 20, max = 12_000): number {
  let t = 0;
  while (!e.done && t < max) {
    e.update(step);
    t += step;
  }
  return t;
}

describe('drop-3 effects: manifest, colour rule, Lite and Reduce motion (A11, A12, A18.17.18)', () => {
  it('registers every drop-3 id in the manifest and in the effect ids the feel rules may name', () => {
    for (const id of SIGNATURE_FX_IDS_3) {
      expect(MANIFEST[id], id).toBeDefined();
      expect(A14_EFFECT_IDS.has(id), id).toBe(true);
    }
    // A18.17.18's list
    expect(SIGNATURE_FX_IDS_3).toEqual(
      expect.arrayContaining(['fx.fuse_charge', 'fx.fuse_blast', 'fx.fuse_dud', 'fx.dive_shadow', 'fx.strafe_line', 'fx.dive_bomb', 'fx.strafe_stitch', 'fx.dive_spoiled', 'fx.hardlight_glance', 'fx.sand_glance', 'fx.hardlight_off', 'fx.hardlight_on', 'fx.emp_switch', 'fx.primed']),
    );
  });

  it('every drop-3 feel rule names a registered drop-3 effect and no sound yet (AUDIO-3 maps them, S3)', () => {
    const keys = ['sig.fuse.blast', 'sig.fuse.dud', 'sig.dive.bomb', 'sig.dive.strafe', 'sig.dive.spoiled', 'sig.glance.hardlight', 'sig.glance.sand'];
    for (const k of keys) {
      const r = defaultFeelConfig.events[k];
      expect(r, k).toBeDefined();
      for (const p of r?.particles ?? []) expect(SIG3.has(p.effectId), `${k} ${p.effectId}`).toBe(true);
      expect(r?.sound, k).toBeUndefined();
    }
  });

  it.each(SIGNATURE_PARTS_3.map((p) => [p] as const))('part %s exists and keeps the colour rule', (p) => {
    expect(getPart(p), p).toBeDefined();
    expect(effectColorRule({ id: p, durationMs: 1, sprites: [{ sprite: p, life: 1, keys: [{ t: 0 }] }] }, getPart).share).toBeLessThanOrEqual(0.1);
  });

  it('every drop-3 variant recipe keeps the colour rule', () => {
    const mine = signatureFxVariants().filter((r) => SIG3.has(r.id.split('/')[0] ?? ''));
    expect(mine.length).toBeGreaterThan(40);
    for (const r of mine) expect(effectColorRule(r, getPart).share, r.id).toBeLessThanOrEqual(0.1);
  });

  const ONE_SHOTS: [string, Record<string, number>, number][] = [
    ['fx.fuse_blast', { radius: 40, size: 1 }, 1000],
    ['fx.fuse_dud', { dir: 1, size: 1 }, 1000],
    ['fx.fuse_hand', { dir: 1 }, 300],
    ['fx.dive_bomb', { halfLu: 50 }, 1300],
    ['fx.strafe_stitch', { halfLu: 60, dir: -1 }, 1600],
    ['fx.dive_spoiled', { halfLu: 50 }, 480],
    ['fx.hardlight_glance', { dir: -1 }, 320],
    ['fx.sand_glance', { dir: 1 }, 460],
    ['fx.hardlight_off', { heightLu: 70, dir: 1 }, 560],
    ['fx.hardlight_on', { heightLu: 70, dir: 1 }, 380],
    ['fx.emp_switch', { dx: 80, dy: -20 }, 340],
    ['fx.overrun_kick', { rig: 0, size: 1, dir: 1 }, 540],
    ['fx.overrun_kick', { rig: 1, size: 0, dir: -1 }, 540],
    ['fx.mend', { bio: 0 }, 820],
    ['fx.mend', { bio: 1 }, 820],
    ['fx.mend', { bio: 1, crowd: 1 }, 820],
    ['fx.geode_burst', { radius: 60 }, 820],
    ['fx.geode_cracks', { crack: 1, last: 1, durationMs: 400 }, 460],
    ['fx.pulse_ring', { radius: 120 }, 820],
    ['fx.pulse_tint', { radius: 20, durationMs: 900 }, 960],
    ['fx.ring_pull', { dir: -1 }, 620],
    ['fx.stagger_splash', { dir: 1 }, 540],
    ['fx.star_land', { delayMs: 20 }, 700],
  ];

  it.each(ONE_SHOTS)('%s draws and ends', (id, o, max) => {
    for (const motion of [{}, { lite: 1 }, { reduce: 1 }] as Record<string, number>[]) {
      const e = play(id, { ...o, ...motion });
      e.update(30);
      expect(sprites(e.root).length, `${id} ${JSON.stringify(motion)}`).toBeGreaterThan(0);
      expect(runOut(e)).toBeLessThanOrEqual(max);
    }
  });

  it('Lite draws fewer pieces than High for the busy one-shots', () => {
    for (const [id, o] of [['fx.fuse_blast', { radius: 40, size: 1 }], ['fx.dive_bomb', { halfLu: 50 }]] as const) {
      const hi = play(id, o);
      const lo = play(id, { ...o, lite: 1 });
      hi.update(120);
      lo.update(120);
      expect(sprites(lo.root).length, id).toBeLessThan(sprites(hi.root).length);
    }
  });

  it('the fuse burns down to the blast: its cord shortens, in quarters with Reduce motion', () => {
    const beads = (e: EffectView): number => sprites(e.root).length;
    const e = play('fx.fuse_charge', { durationMs: 2000, totalMs: 2000, dir: 1 });
    e.update(20);
    const full = beads(e);
    e.update(1200);
    expect(beads(e)).toBeLessThan(full);
    const r = play('fx.fuse_charge', { durationMs: 2000, totalMs: 2000, dir: 1, reduce: 1 });
    const seen = new Set<number>();
    for (let t = 0; t < 2000; t += 40) {
      r.update(40);
      seen.add(beads(r));
    }
    // a stepped cord: at most five lengths (4/4 to 0/4), and no sputter motes
    expect(seen.size).toBeLessThanOrEqual(5);
    // a charge the view never ends goes by itself
    expect(runOut(e, 20, 4000)).toBeLessThan(4000);
  });

  it('a charge seen late starts with its cord already part burnt', () => {
    const fresh = play('fx.fuse_charge', { durationMs: 2000, totalMs: 2000, dir: 1, lite: 1 });
    const late = play('fx.fuse_charge', { durationMs: 600, totalMs: 2000, dir: 1, lite: 1 });
    fresh.update(10);
    late.update(10);
    expect(sprites(late.root).length).toBeLessThan(sprites(fresh.root).length);
  });

  it('the loops end on `out`, and the primed glint is still in Lite and Reduce motion', () => {
    for (const [id, o] of [
      ['fx.dive_shadow', { durationMs: 2000, halfLu: 50 }],
      ['fx.strafe_line', { durationMs: 2000, halfLu: 60, dir: 1 }],
      ['fx.hardlight_panel', { heightLu: 70, dir: 1 }],
      ['fx.hardlight_dead', { heightLu: 70, dir: 1 }],
      ['fx.primed', {}],
      ['fx.fuse_charge', { durationMs: 2000 }],
    ] as const) {
      const e = play(id, o);
      e.update(200);
      expect(sprites(e.root).length, id).toBeGreaterThan(0);
      e.playAt({ x: 0, y: 0 }, { ...o, out: 1 });
      expect(runOut(e, 20, 2000), id).toBeLessThan(2000);
    }
    for (const m of [{ lite: 1 }, { reduce: 1 }] as Record<string, number>[]) {
      const g = play('fx.primed', m);
      g.update(300);
      const rot = sprites(g.root).map((s) => s.rotation);
      g.update(500);
      expect(sprites(g.root).map((s) => s.rotation)).toEqual(rot);
    }
  });

  it('the dive shadow is a dark ground shadow 2 x halfLu wide that darkens and tightens toward the drop', () => {
    // its pieces: the soft penumbra, the crisp umbra, the dark middle, the rim (REVIEW-D3V 1)
    const e = play('fx.dive_shadow', { durationMs: 2000, totalMs: 2000, halfLu: 50 });
    e.update(200);
    const umbra = (): Sprite => sprites(e.root)[1] as Sprite;
    const w0 = umbra().scale.x;
    const a0 = umbra().alpha;
    expect(umbra().tint).toBeLessThan(0x303030);
    e.update(1790);
    expect(umbra().scale.x).toBeLessThan(w0);
    expect(umbra().alpha).toBeGreaterThan(a0);
    // at the drop: the hit zone exactly (the part is 100 lu wide: 2 x 50), ink at 35-60%
    expect(umbra().scale.x).toBeCloseTo(1, 1);
    expect(umbra().alpha).toBeGreaterThan(0.35);
    expect(umbra().alpha).toBeLessThan(0.6);
    // wider for a wider zone
    const wide = play('fx.dive_shadow', { durationMs: 2000, totalMs: 2000, halfLu: 80 });
    wide.update(1990);
    expect((sprites(wide.root)[1] as Sprite).scale.x).toBeCloseTo(1.6, 1);
  });

  it('the strafe strip lies in front of the front row (no body covers it) in bold signal dashes', () => {
    const e = play('fx.strafe_line', { durationMs: 2000, totalMs: 2000, halfLu: 60, dir: -1 });
    e.update(400);
    const dashes = sprites(e.root);
    expect(dashes.length).toBeGreaterThan(10);
    for (const d of dashes) expect(d.y).toBe(STRIP_Y_LU);
    expect(STRIP_Y_LU).toBeGreaterThan(16);
    // each dash points along the run (side 1 runs toward -x)
    expect(dashes.some((d) => d.scale.x < 0)).toBe(true);
  });

  it("the strafe's bolts come down from the plane's guns through the bodies to the ground, one end to the other", () => {
    for (const motion of [{}, { lite: 1 }, { reduce: 1 }] as Record<string, number>[]) {
      const st = play('fx.strafe_stitch', { halfLu: 60, dir: -1, ...motion });
      const ends: number[] = [];
      for (let t = 0; t < 300; t += 20) {
        for (const b of sprites(st.root).filter((p) => p.y < -90)) {
          // a bolt is 10 lu long at scale 1: its far end is on the ground
          const len = Math.abs((b as Sprite).scale.x) * 10;
          expect(b.y + Math.sin(b.rotation) * len).toBeCloseTo(-4, 0);
          const x = b.x + Math.cos(b.rotation) * len;
          if (!ends.some((e) => Math.abs(e - x) < 1)) ends.push(x);
        }
        st.update(20);
      }
      // the run is side 1's, toward -x: the stitch starts at the near end and never turns back
      expect(ends.length).toBe(motion['lite'] ? 4 : 6);
      expect(ends[0]).toBeGreaterThan(50);
      expect(ends[ends.length - 1]).toBeLessThan(-50);
      for (let i = 1; i < ends.length; i++) expect(ends[i] as number).toBeLessThan(ends[i - 1] as number);
    }
  });

  it('the dead glass is the face as drawn: it goes dark, its static stays on the face, and a new frame goes on where it was', () => {
    const f = HARDLIGHT_SCREEN_FRAMES['barrier_trooper']?.find((r) => r.f === 'attack_b_05') as ScreenFrame;
    // two parts either side of the blade in front of the screen (the stab's wind-through)
    expect(f.p.length).toBe(2);
    const o: Record<string, number> = { part: 1, pn: f.p.length, rx: f.r[0], ry: f.r[1], rw: f.r[2], rh: f.r[3], rl: f.r[4], t0: 0, phase: 0 };
    let k = 0;
    f.p.forEach((p, i) => {
      o[`pc${i}`] = p.length / 2;
      for (const v of p) o[`p${k++}`] = v;
    });
    const graphics = (e: EffectView): Graphics[] => e.root.children.flatMap((c) => (c as Container).children).filter((c): c is Graphics => c instanceof Graphics);
    const e = play('fx.hardlight_dead', o);
    const [glass, lines] = graphics(e);
    expect(glass?.alpha).toBe(0);
    e.update(700);
    expect(glass?.alpha).toBeCloseTo(0.86, 2);
    // the static lies on the face (inside its rect: x along the facing, y down on the layer)
    const b = lines?.getLocalBounds();
    expect(b?.width).toBeGreaterThan(4);
    expect(b?.minX).toBeGreaterThan(f.r[0] - f.r[2] / 2 - 1);
    expect(b?.maxX).toBeLessThan(f.r[0] + f.r[2] / 2 + 1);
    expect(b?.minY).toBeGreaterThan(-f.r[1] - f.r[3] / 2 - 1);
    // played again for the next frame 700 ms in, it is dark at once
    const again = play('fx.hardlight_dead', { ...o, t0: 700 });
    expect(graphics(again)[0]?.alpha).toBeCloseTo(0.86, 2);
    // Lite: one line of static
    const lite = play('fx.hardlight_dead', { ...o, t0: 700, lite: 1 });
    lite.update(16);
    expect(graphics(lite)[1]?.getLocalBounds().height).toBeLessThan(3);
  });

  it('the primed glint is the signal star on an ink rim, its solid body at least 6 px on screen', () => {
    const part = getPart('fx.sig.p.primed');
    expect(part?.layers[1]?.zone).toBe('#E04C9A');
    // the body star's inner radius is 5.4 of the part's 24 lu: at `primedPx` on screen that is the solid core
    const px = (signatureTuning(defaultFeelConfig).drop3.primedPx / 24) * 5.4 * 2;
    expect(px).toBeGreaterThanOrEqual(6);
  });
});

// ------------------------------------------------------------------------------------------------
// The mapper

describe('drop 3 in the mapper: the release switch', () => {
  it('drop-1 and drop-2 events and fields play no drop-3 effect and leave the drop-3 state empty', () => {
    const m = mapper(content);
    const out = [
      ...run(m, [ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 0 }), ev('glanced', { id: 8, by: 7, sourceId: 9, kind: 'cover', x: 720_000 })]),
      ...run(m, [ev('abilityUsed', { id: 6, ability: 'emp', x: 640_000 }), ev('tunnel', { id: 1, phase: 'digging' }), ev('rampage', { id: 2, stacks: 1 })], T + 8),
    ];
    expect(fx(out).filter((id) => SIG3.has(id))).toEqual([]);
    const s = m.sig;
    expect(s.fuses.size + s.hands.size + s.dives.size + s.coverOff.size + s.primed.size).toBe(0);
  });

  it('the live and drop-1 shields keep their glance materials (drop 3 adds sand and hardlight only through data)', () => {
    const t = signatureTuning(defaultFeelConfig);
    for (const u of Object.values(content.units)) expect(glanceMatOf(u, t), u.id).toBe(shieldMatOf(u, t));
    expect(glanceMatOf(DROP3.units['barrier_trooper'], t)).toBe(SIG_MAT_CODE.hardlight);
    expect(glanceMatOf(DROP3.units['sandbag_carrier'], t)).toBe(SIG_MAT_CODE.sand);
    // a shatter or a clink never reads the glance-only codes
    expect(shieldMatOf(DROP3.units['sandbag_carrier'], t)).toBeLessThanOrEqual(SIG_MAT_CODE.stone);
  });
});

describe('drop 3 in the mapper: Fuse', () => {
  it('a charge sticks (state and the hand), blows with its radius on the ground, or fizzles', () => {
    const m = mapper();
    const stuck = run(m, [ev('fuse', { id: 2, by: 1, phase: 'stuck', x: 640_000, blastTick: T + 40 })]);
    expect(fx(stuck)).toEqual([]);
    expect(m.sig.fuses.get(2)).toEqual([{ by: 1, blastTick: T + 40, tick: T, radius: 40 }]);
    expect(m.sig.hands.has(1)).toBe(true);
    // a second planter's charge on the same hull
    run(m, [ev('fuse', { id: 2, by: 6, phase: 'stuck', x: 640_000, blastTick: T + 50 }, T + 10)], T + 10);
    expect(m.sig.fuses.get(2)?.map((f) => f.by)).toEqual([1, 6]);
    const blast = run(m, [ev('fuse', { id: 2, by: 1, phase: 'blast', x: 640_000, blastTick: T + 40 }, T + 40)], T + 40);
    const b = fxOf(blast, 'fx.fuse_blast');
    expect(b).toHaveLength(1);
    expect(b[0]?.opts?.['radius']).toBe(40);
    expect(b[0]?.at).toEqual({ k: 'unit', id: 2, part: 'feet' });
    expect(pick(blast, 'trauma').length).toBe(1);
    expect(m.sig.fuses.get(2)?.map((f) => f.by)).toEqual([6]);
    const dud = run(m, [ev('fuse', { id: 2, by: 6, phase: 'dud', x: 640_000, blastTick: T + 50 }, T + 50)], T + 50);
    expect(fxOf(dud, 'fx.fuse_dud')).toHaveLength(1);
    // the dead satchel at the hull's size, as the overlay drew the charge
    expect(fxOf(dud, 'fx.fuse_dud')[0]?.opts?.['size']).toBeGreaterThanOrEqual(0);
    expect(fxOf(dud, 'fx.fuse_blast')).toEqual([]);
    expect(m.sig.fuses.size).toBe(0);
  });

  it('a blast on a carrier that is gone plays on the ground where it was; a carrier that falls takes its charges', () => {
    const m = mapper();
    run(m, [ev('fuse', { id: 2, by: 1, phase: 'stuck', x: 640_000, blastTick: T + 40 })]);
    m.tick = T + 40;
    const out = m.map([ev('fuse', { id: 99, by: 1, phase: 'blast', x: 655_000, blastTick: T + 40 }, T + 40)], (id) => UNITS[id]);
    expect(fxOf(out, 'fx.fuse_blast')[0]?.at).toEqual({ k: 'world', x: 655, y: 0 });
    m.sig.died(2);
    expect(m.sig.fuses.size).toBe(0);
  });
});

describe('drop 3 in the mapper: Dive', () => {
  it('a telegraph locks the mark; the strike drops the bomb or runs the stitch at the point; a spoil breaks it', () => {
    const m = mapper();
    const tele = run(m, [ev('dive', { id: 3, phase: 'telegraph', shape: 'bomb', x: 700_000, halfLu: 50, impactTick: T + 40 })]);
    expect(fx(tele)).toEqual([]);
    expect(m.sig.dives.get(3)).toEqual({ x: 700, shape: 'bomb', halfLu: 50, tick: T, impactTick: T + 40, side: 0 });
    const strike = run(m, [ev('dive', { id: 3, phase: 'strike', shape: 'bomb', x: 700_000, halfLu: 50, impactTick: T + 40 }, T + 40)], T + 40);
    const bomb = fxOf(strike, 'fx.dive_bomb');
    expect(bomb).toHaveLength(1);
    expect(bomb[0]?.at).toEqual({ k: 'world', x: 700, y: 0 });
    expect(bomb[0]?.opts?.['halfLu']).toBe(50);
    expect(m.sig.dives.size).toBe(0);
    run(m, [ev('dive', { id: 4, phase: 'telegraph', shape: 'strafe', x: 620_000, halfLu: 60, impactTick: T + 40 })]);
    const strafe = run(m, [ev('dive', { id: 4, phase: 'strike', shape: 'strafe', x: 620_000, halfLu: 60, impactTick: T + 40 }, T + 40)], T + 40);
    expect(fxOf(strafe, 'fx.strafe_stitch')[0]?.opts).toEqual({ halfLu: 60, dir: -1 });
    run(m, [ev('dive', { id: 3, phase: 'telegraph', shape: 'bomb', x: 700_000, halfLu: 50, impactTick: T + 90 }, T + 50)], T + 50);
    const spoiled = run(m, [ev('dive', { id: 3, phase: 'spoiled', shape: 'bomb', x: 700_000, halfLu: 50, impactTick: T + 90 }, T + 90)], T + 90);
    expect(fxOf(spoiled, 'fx.dive_spoiled')).toHaveLength(1);
    expect(fxOf(spoiled, 'fx.dive_bomb')).toEqual([]);
    expect(m.sig.dives.size).toBe(0);
  });

  it('a diver that falls before its spoil still breaks its mark where it was', () => {
    const m = mapper();
    run(m, [ev('dive', { id: 3, phase: 'telegraph', shape: 'bomb', x: 700_000, halfLu: 50, impactTick: T + 40 })]);
    m.tick = T + 20;
    const out = m.map([ev('died', { id: 3, side: 0, card: 'dive_bomber', x: 560_000, killerSide: 1, bountyGold: 0, bountyXp: 0 } as never, T + 20), ev('dive', { id: 3, phase: 'spoiled', shape: 'bomb', x: 700_000, halfLu: 50, impactTick: T + 40 }, T + 20)], (id) => (id === 3 ? undefined : UNITS[id]));
    expect(fxOf(out, 'fx.dive_spoiled')[0]?.at).toEqual({ k: 'world', x: 700, y: 0 });
    expect(m.sig.dives.size).toBe(0);
  });
});

describe('drop 3 in the mapper: the hardlight Cover, the EMP switch, the Sandbag, primed', () => {
  it('the EMP switches a wall off until its tick and it comes back on', () => {
    const m = mapper();
    run(m, [ev('hardlight', { id: 5, on: false, by: 6, untilTick: T + 60 })]);
    expect(m.sig.coverOff.get(5)).toEqual({ untilTick: T + 60, by: 6, tick: T });
    run(m, [ev('hardlight', { id: 5, on: true }, T + 60)], T + 60);
    expect(m.sig.coverOff.size).toBe(0);
  });

  it('a shot that glances off a hardlight wall or a sandbag plays its own glance; a drop-1 shield its old one', () => {
    const m = mapper();
    const hl = run(m, [ev('glanced', { id: 5, by: 5, sourceId: 8, kind: 'cover', x: 700_000 })]);
    expect(fxOf(hl, 'fx.hardlight_glance')).toHaveLength(1);
    expect(fxOf(hl, 'fx.cover_glance')).toEqual([]);
    const sand = run(m, [ev('glanced', { id: 7, by: 7, sourceId: 9, kind: 'cover', x: 720_000 })], T + 4);
    expect(fxOf(sand, 'fx.sand_glance')).toHaveLength(1);
    expect(fxOf(sand, 'fx.cover_glance')).toEqual([]);
  });

  it('primed flips the glint state on and off, silently', () => {
    const m = mapper();
    const on = run(m, [ev('primed', { id: 3, on: true })]);
    expect(on).toEqual([]);
    expect([...m.sig.primed]).toEqual([3]);
    run(m, [ev('primed', { id: 3, on: false })], T + 1);
    expect(m.sig.primed.size).toBe(0);
  });

  it('a fallen unit leaves every drop-3 state', () => {
    const s = new SignatureState();
    s.fuseStuck(2, { by: 1, blastTick: 10, tick: 1, radius: 40 });
    s.hands.add(2);
    s.dive(2, { x: 10, shape: 'bomb', halfLu: 50, tick: 1, impactTick: 41, side: 0 });
    s.hardlight(2, false, 6, 60, 1);
    s.setPrimed(2, true);
    s.died(2);
    expect(s.fuses.size + s.hands.size + s.dives.size + s.coverOff.size + s.primed.size).toBe(0);
  });
});

// ------------------------------------------------------------------------------------------------
// The overlay in the battle view

type FakeUnit = ReturnType<FakeArtProvider['createUnit']>;

/** Fake art that records the effects made and answers `hasPose` (the clips named in `clips`). */
class SpyArt extends FakeArtProvider {
  readonly views = new Map<string, FakeUnit>();
  /** Every `hasPose` question, in order: [visual id, clip]. */
  readonly asked: [string, string][] = [];
  constructor(
    private readonly clips: readonly string[] = [],
    private readonly trooper: false | 'hook' | 'aim' = false,
  ) {
    super();
  }
  override createUnit(o: Parameters<FakeArtProvider['createUnit']>[0]): FakeUnit {
    const v = super.createUnit(o) as FakeUnit & Record<string, unknown>;
    v['hasPose'] = (name: string) => (this.asked.push([o.visualId, name]), this.clips.includes(name));
    v['setPoses'] = (p: { stand: string | null }) => (v['stand'] = p.stand);
    if (this.trooper && o.visualId === 'unit.barrier_trooper') {
      const t = new TrooperView(v, this.trooper === 'hook');
      v['trooper'] = t;
      (this.troopers ??= []).push(t);
    }
    this.views.set(o.visualId, v);
    return v;
  }
  /** The trooper views made, in order. */
  troopers?: TrooperView[];
  effects(id: string): Record<string, number>[] {
    return this.calls.filter((c) => c.method === 'createEffect' && c.args[0] === id).map((c) => (c.args[1] ?? {}) as Record<string, number>);
  }
  /** Each effect keeps the options of its last play (as the effect views merge them over the creation's). */
  override createEffect(id: Parameters<FakeArtProvider['createEffect']>[0], o?: Record<string, number>): EffectView {
    const fx = super.createEffect(id, o) as EffectView & { played?: Record<string, number> };
    const play = fx.playAt.bind(fx);
    fx.playAt = (at, p) => {
      fx.played = { ...(o ?? {}), ...(p ?? {}) };
      play(at, p);
    };
    return fx;
  }
}

const labels: LabelFactory = () => {
  const root = new Container();
  return { root, setText: (s) => (root.label = s), setStyle: () => {} };
};

const spawn = (id: number, side: 0 | 1, card: string, x: number): SimEvent => ({ tick: 1, e: 'unitSpawned', id, side, card, x: x * 1000, summoned: false, level: 1 });

const EXTENT = new Map((HARDLIGHT_SCREEN_FRAMES['barrier_trooper'] ?? []).map((f) => [f.f, f.e]));

/** The Barrier Trooper's sheets (hd): the fake plays its clips as they are drawn and timed, so it follows a re-render. */
const TROOPER_SHEETS = import.meta.glob<string>('/public/art/units/future/barrier_trooper{,.x}.hd.json', { query: '?raw', import: 'default', eager: true });
interface TrooperSheet {
  frames: Record<string, { spriteSourceSize: { x: number; y: number; w: number; h: number }; sourceSize: { w: number; h: number }; anchor: { x: number; y: number } }>;
  animations: Record<string, string[]>;
  meta: { ageborn: { pxPerLu: number; clips: Record<string, { durationsMs: number[]; impactStep?: number; holdStep?: number; naturalSpeedLuPerS?: number }> } };
}
const TROOPER = Object.values(TROOPER_SHEETS).map((raw) => JSON.parse(raw) as TrooperSheet);
/** A frame's table row: its own, or the row of the same drawing the table keeps once (a walk's two contacts), by extent. */
function rowOf(name: string): string {
  const own = name.replace(/^barrier_trooper_/, '');
  if (EXTENT.has(own)) return own;
  const sh = TROOPER.find((s) => s.frames[name]) as TrooperSheet;
  const f = sh.frames[name] as TrooperSheet['frames'][string];
  const k = 1 / sh.meta.ageborn.pxPerLu;
  const ax = f.anchor.x * f.sourceSize.w;
  const ay = f.anchor.y * f.sourceSize.h;
  const s = f.spriteSourceSize;
  const e = [(s.x + s.w - ax) * k, (ax - s.x) * k, (ay - s.y) * k];
  const row = [...EXTENT].find(([, x]) => x.every((v, i) => Math.abs(v - (e[i] as number)) < 0.06));
  if (!row) throw new Error(`${name}: no row of the screen table has its extent`);
  return row[0];
}
/** A clip as its sheet plays it: the table row of each step and the step's time. */
function clipOf(clip: string): { frames: string[]; ms: number[]; impactStep: number; holdStep: number } {
  const sh = TROOPER.find((s) => (s.animations[clip]?.length ?? 0) > 0 && s.meta.ageborn.clips[clip]) as TrooperSheet;
  const meta = sh.meta.ageborn.clips[clip] as TrooperSheet['meta']['ageborn']['clips'][string];
  return { frames: (sh.animations[clip] as string[]).map(rowOf), ms: [...meta.durationsMs], impactStep: meta.impactStep ?? 0, holdStep: meta.holdStep ?? 0 };
}
/** Its swings as the sheets play them (the wind-up held on `holdStep` until the sim's impact) and its variant cycle. */
const ATTACKS: Record<string, ReturnType<typeof clipOf>> = { attack: clipOf('attack'), attack_b: clipOf('attack_b'), attack_c: clipOf('attack_c') };
const CYCLE = ['attack', 'attack_b', 'attack', 'attack_c'];

/** Its idle (main's idle_v3: two breaths, 9 steps over 6 drawings), walk, and melee guard loop (`ready`, in contact). */
const IDLE_LOOP = clipOf('idle');
const WALK_LOOP = clipOf('walk');
const READY_LOOP = clipOf('ready');
/** The walk's natural speed in its sheet (lu/s): a retreat faster than `MOVING_SHARE` of it counts (`atlas.ts`). */
const WALK_NATURAL = TROOPER.find((s) => s.meta.ageborn.clips['walk'])?.meta.ageborn.clips['walk']?.naturalSpeedLuPerS ?? NaN;
const MOVING_SHARE = 0.3;
const TURN_SPREAD_MS = 180;

/**
 * The Barrier Trooper's view as the atlas view plays it, on a fake: its idle, its walk, its swings (the variant cycle,
 * the wind-up held to the sim's impact) and, while the battle view has it in melee contact (`setEngaged`), its `ready`
 * guard loop in place of the idle between swings; the frame on screen by its measured extent (`extentLu`), and its body
 * as placed (`bodyXformNow`): a frame lock that slides, a little lean, a breath of squash, and the facing it is drawn
 * with. A retreat longer than `RETREAT_TURN_MS` (plus up to 180 ms by id) turns it for home through the 140 ms turn (it
 * narrows to half its width and flips at the middle, a little hop); 150 ms without retreating turns it back; a swing
 * turns it back at once; Reduce motion flips at once. `hook: false` takes `bodyXformNow` away (a view that has only
 * `aimNow`).
 */
class TrooperView {
  frame = 'idle_00';
  action: { frames: string[]; ms: number[]; t: number } | null = null;
  /** In melee contact, as the battle view last said (`setEngaged`). */
  engaged = false;
  private base: 'idle' | 'walk' = 'idle';
  private loop: { frames: string[]; ms: number[] } = IDLE_LOOP;
  private loopT = 0;
  private plays = 0;
  private clock = 0;
  private id = 0;
  private reduce = false;
  private gaitV = 0;
  private poseFacing: 1 | -1 = 1;
  private facing: 1 | -1 = 1;
  private turned = false;
  private retreatMs = 0;
  private calmMs = 0;
  turnT = -1;
  constructor(
    private readonly v: FakeUnit & Record<string, unknown>,
    private readonly hook = true,
  ) {
    const root = v.root;
    v['setIdentity'] = (o: { id: number }) => (this.id = o.id);
    v['setMotion'] = (m: { reduce: boolean }) => (this.reduce = m.reduce);
    v['setGait'] = (o: { speedLuPerS: number }) => (this.gaitV = o.speedLuPerS);
    v['setPose'] = (p: { x: number; y: number; alpha: number; facing: 1 | -1 }) => {
      // the atlas view turns and mirrors its body, not its root
      root.position.set(p.x, p.y);
      root.alpha = p.alpha;
      this.poseFacing = p.facing;
      if (this.turnT < 0) this.facing = this.drawnFacing();
    };
    v['play'] = (clip: string, o?: { impactAtMs?: number }) => {
      if (clip === 'walk' || clip === 'idle') {
        this.base = clip;
        this.setLoop();
      }
      if (clip !== 'attack') return;
      // an attack faces the enemy at once
      this.setTurned(false, true);
      const a = ATTACKS[CYCLE[(5 + this.plays++) % CYCLE.length] as string] as ReturnType<typeof clipOf>;
      const ms = [...a.ms];
      // the wind-up holds until the sim's impact (the atlas view retimes the held step)
      const natural = ms.slice(0, a.impactStep).reduce((x, y) => x + y, 0);
      ms[a.holdStep] = (ms[a.holdStep] ?? 0) + Math.max(0, (o?.impactAtMs ?? natural) - natural);
      this.action = { frames: a.frames, ms, t: 0 };
    };
    // `atlas.ts` C6: in contact, the idle gives way to the sheet's guard loop between swings
    v['setEngaged'] = (on: boolean) => {
      this.engaged = on;
      this.setLoop();
    };
    v['hasReadyLoop'] = () => true;
    // its melee reach as the atlas view reports it (the tip tracker's, measured on the bash's impact frame), so the
    // battle view's staging stands it in contact with the foe it swings at
    v['reach'] = () => ({ tipLu: 63, lungeLu: 24, frontLu: 31.7, backLu: 22.8 });
    v['update'] = (dt: number) => this.update(dt);
    v['extentLu'] = () => {
      const e = EXTENT.get(this.frame);
      return e ? { front: e[0], back: e[1], top: e[2] } : null;
    };
    if (this.hook) v['bodyXformNow'] = () => {
      const b = this.body();
      return { x: b.x, y: b.y, rotation: b.r, sx: b.sx, sy: b.sy };
    };
    v['muzzleNow'] = () => null;
    // the manifest muzzle through the body (`throughBody`), the weapon's angle with the body's turn (`angleThroughBody`)
    v['aimNow'] = () => {
      const b = this.body();
      const m = v.anchors.muzzle;
      const c = Math.cos(b.r);
      const s = Math.sin(b.r);
      const lx = m.x * b.sx;
      const ly = m.y * b.sy;
      const wx = b.sx * c;
      const wy = b.sx * s;
      return { x: b.x + lx * c - ly * s, y: b.y + lx * s + ly * c, deg: (Math.atan2(-wy, wx * this.facing) * 180) / Math.PI, drawnDeg: 0, leanDeg: 0, omni: false };
    };
  }
  /**
   * The body as placed in its root: offset (lu, y down), turn (radians) and scale per lu, x signed by the drawn facing
   * and narrowed by the turn, both breathing a little (squash).
   */
  body(): { x: number; y: number; r: number; sx: number; sy: number } {
    // (a view without the hook shows no squash the overlay could miss)
    const sq = this.hook ? 1 + 0.04 * Math.sin(this.clock / 130) : 1;
    const hop = this.turnT >= 0 ? turnHop(this.turnT, 'light') : 0;
    const turn = this.turnT >= 0 ? turnScale(this.turnT) : 1;
    return { x: 6 * Math.sin(this.clock / 170), y: -1.5 * Math.sin(this.clock / 90) - hop, r: 0.06 * Math.sin(this.clock / 230), sx: this.facing * turn * sq, sy: 2 - sq };
  }
  /** Where the body's feet and the face of a frame are on the lane for this body as drawn. */
  faceAt(f: ScreenFrame): { x: number; y: number; r: number; ox: number; oy: number; rot: number; sx: number; sy: number } {
    const b = this.body();
    const root = this.v.root;
    const ox = root.x + b.x;
    const oy = root.y + b.y;
    const c = Math.cos(b.r);
    const s = Math.sin(b.r);
    const lx = b.sx * f.r[0];
    const ly = -b.sy * f.r[1];
    return { x: ox + lx * c - ly * s, y: oy + lx * s + ly * c, r: b.r + (Math.sign(b.sx) * f.r[4] * Math.PI) / 180, ox, oy, rot: b.r, sx: b.sx, sy: b.sy };
  }
  /** The facing the body is drawn with: toward the enemy, or toward home while turned. */
  drawnFacing(): 1 | -1 {
    return this.turned ? (-this.poseFacing as 1 | -1) : this.poseFacing;
  }
  get isTurned(): boolean {
    return this.turned;
  }
  /** The base loop (a different clip starts from its top, the same keeps its phase): the walk, the guard, the idle. */
  private setLoop(): void {
    const want = this.base === 'walk' ? WALK_LOOP : this.engaged ? READY_LOOP : IDLE_LOOP;
    if (want === this.loop) return;
    this.loop = want;
    this.loopT = 0;
  }
  private setTurned(on: boolean, instant = false): void {
    if (this.turned === on) return;
    this.turned = on;
    this.retreatMs = 0;
    this.calmMs = 0;
    if (instant || this.reduce) {
      this.turnT = -1;
      this.facing = this.drawnFacing();
    } else this.turnT = 0;
  }
  /** `atlas.ts` `updateRetreat`. */
  private updateRetreat(dt: number): void {
    if (this.gaitV < -MOVING_SHARE * WALK_NATURAL && !this.action) {
      this.retreatMs += dt;
      this.calmMs = 0;
      if (!this.turned && this.retreatMs >= RETREAT_TURN_MS + (this.id > 0 ? Math.floor(loopPhase(this.id, 'turn') * TURN_SPREAD_MS) : 0)) this.setTurned(true);
    } else {
      this.calmMs += dt;
      if (this.calmMs >= RETREAT_UNTURN_MS) this.retreatMs = 0;
      if (this.turned && this.calmMs >= RETREAT_UNTURN_MS) this.setTurned(false);
    }
    if (this.turnT >= 0) {
      this.turnT += dt;
      if (this.turnT >= TURN_MS / 2 && this.facing !== this.drawnFacing()) this.facing = this.drawnFacing();
      if (this.turnT >= TURN_MS) this.turnT = -1;
    }
  }
  private update(dt: number): void {
    this.clock += dt;
    this.loopT += dt;
    if (this.action) {
      this.action.t += dt;
      const total = this.action.ms.reduce((a, b) => a + b, 0);
      if (this.action.t >= total) this.action = null;
    }
    this.updateRetreat(dt);
    const tr = this.action ?? { ...this.loop, t: this.loopT % this.loop.ms.reduce((a, b) => a + b, 0) };
    let acc = 0;
    for (let i = 0; i < tr.ms.length; i++) {
      acc += tr.ms[i] ?? 0;
      if (tr.t < acc) {
        this.frame = tr.frames[i] as string;
        return;
      }
    }
    this.frame = tr.frames[tr.frames.length - 1] as string;
  }
}

/**
 * A fake sim that also walks units by script (lu per tick from tick `from` to `to`), as the dev page's `ScriptSim`, and
 * keeps a swinging unit's target on its attack 0 (as the sim does), so the battle view stages the pair in contact.
 */
class MovingSim extends FakeSim {
  constructor(
    o: { events: readonly SimEvent[]; config: MatchConfig },
    private readonly moves: Record<number, [from: number, to: number, luPerTick: number][]>,
  ) {
    super(o);
  }
  override step(cmds: Parameters<FakeSim['step']>[0]): ReturnType<FakeSim['step']> {
    const out = super.step(cmds);
    const t = this.state.tick;
    for (const e of out) {
      if (e.e !== 'attackStarted') continue;
      const u = this.state.units.find((x) => x.id === e.id);
      if (u) u.attacks[0] = { targetId: e.targetId, impactTick: e.tick + e.windupTicks, nextAttackTick: 0, lastAttackTick: e.tick };
    }
    for (const u of this.state.units) {
      const list = this.moves[u.id];
      if (!list) continue;
      const move = list.find(([a, b]) => t >= a && t < b);
      if (move) u.x += move[2] * 1000;
    }
    return out;
  }
}

function setup(events: SimEvent[], o: { reduce?: boolean; clips?: string[]; panel?: boolean; trooper?: false | 'hook' | 'aim'; moves?: Record<number, [number, number, number][]> } = {}) {
  const config: MatchConfig = { ...fakeMatchConfig(), content: DROP3 };
  const feel = cloneFeelConfig(defaultFeelConfig);
  if (o.panel) feel.tuning.signatures = { ...(feel.tuning.signatures ?? {}), drop3: { ...signatureTuning(defaultFeelConfig).drop3, hardlightPanel: true } };
  const all = { events: [...events, { tick: 400, e: 'queueChanged', side: 0 } as SimEvent], config };
  const sim = new MovingSim(all, o.moves ?? {});
  const spy = new SpyArt(o.clips ?? [], o.trooper ?? false);
  const view = new BattleView({ sim, art: spy, audio: new FakeAudio(), labelFactory: labels, feel, settings: { graphics: 'high', ...(o.reduce ? { reduceMotion: true } : {}) } });
  view.resize(1280, 720);
  return { sim, art: spy, view };
}

function runTo(s: ReturnType<typeof setup>, tick: number, each?: (tick: number) => void): void {
  let acc = 0;
  for (let f = 0; f < 4000 && s.sim.state.tick < tick; f++) {
    acc += 1000 / 60;
    while (acc >= 50 && s.sim.state.tick < tick) {
      acc -= 50;
      s.view.onEvents(s.sim.step([]));
    }
    s.view.render(acc / 50, 1000 / 60);
    each?.(s.sim.state.tick);
  }
  s.view.render(0, 1000 / 60);
}

const overlayOf = (view: BattleView): SignatureOverlay => (view as unknown as { sigOverlay: SignatureOverlay }).sigOverlay;

interface DeadScreenView {
  glass: EffectView & { played?: Record<string, number> };
  emit: EffectView;
  frame: ScreenFrame | null;
  drawn: ScreenFrame | null;
}
/** Drop 3's tells of the view's overlay (`signatureFeel3.ts`'s `Drop3Overlay`, which the overlay makes once drop 3's view is loaded). */
const drop3Of = (view: BattleView): unknown => (overlayOf(view) as unknown as { d3: unknown }).d3;
const screensOf = (view: BattleView): Map<number, DeadScreenView> => (drop3Of(view) as { screens: Map<number, DeadScreenView> }).screens;

describe('drop 3 in the battle view: the overlay', () => {
  it('a charge rides the hull with its cord for the rest of its fuse and goes at the blast', () => {
    const s = setup([spawn(1, 0, 'sticky_bomber', 600), spawn(2, 1, 'walker_mech', 640), ev('fuse', { id: 2, by: 1, phase: 'stuck', x: 640_000, blastTick: 45 }, 5), ev('fuse', { id: 2, by: 1, phase: 'blast', x: 640_000, blastTick: 45 }, 45)]);
    runTo(s, 10);
    const made = s.art.effects('fx.fuse_charge');
    expect(made).toHaveLength(1);
    // the fuse's remaining time (2 s at the stick, less the frame it was seen in) and its full length
    expect(made[0]?.['durationMs']).toBeGreaterThan(1600);
    expect(made[0]?.['durationMs']).toBeLessThanOrEqual(2000);
    expect(made[0]?.['totalMs']).toBe(2000);
    // the bomber's hand sparks as it lights the charge (no `detonate` clip)
    expect(s.art.effects('fx.fuse_hand').length).toBeGreaterThan(0);
    runTo(s, 48);
    expect(s.art.effects('fx.fuse_charge')).toHaveLength(1);
    expect(s.art.effects('fx.fuse_hand').length).toBeGreaterThan(1);
    s.view.destroy();
  });

  it('a bomb dive shows its shadow at the point for the telegraph while the plane pitches down over it, then levels out', () => {
    const s = setup([spawn(3, 0, 'dive_bomber', 560), ev('dive', { id: 3, phase: 'telegraph', shape: 'bomb', x: 700_000, halfLu: 50, impactTick: 45 }, 5), ev('dive', { id: 3, phase: 'strike', shape: 'bomb', x: 700_000, halfLu: 50, impactTick: 45 }, 45)]);
    const ov = (): SignatureOverlay => overlayOf(s.view);
    runTo(s, 8);
    const shadows = s.art.effects('fx.dive_shadow');
    expect(shadows).toHaveLength(1);
    expect(shadows[0]?.['halfLu']).toBe(50);
    expect(s.art.effects('fx.strafe_line')).toEqual([]);
    const v = s.art.views.get('unit.dive_bomber') as FakeUnit;
    expect(v.root.rotation).toBe(0);
    runTo(s, 42);
    // nose down toward the point (side 0 faces +x: a clockwise pitch), drawn over the point
    expect(v.root.rotation).toBeGreaterThan(0.2);
    expect(ov().gatherOf(3)).toBeGreaterThan(100);
    runTo(s, 70);
    expect(v.root.rotation).toBe(0);
    expect(ov().gatherOf(3)).toBe(0);
    s.view.destroy();
  });

  it('a strafe shows its strip; a Strafer with a `strafe` clip plays it and does not pitch', () => {
    const s = setup([spawn(4, 1, 'star_fighter', 900), ev('dive', { id: 4, phase: 'telegraph', shape: 'strafe', x: 700_000, halfLu: 60, impactTick: 45 }, 5)], { clips: ['strafe'] });
    runTo(s, 3);
    const played: string[] = [];
    const impacts: (number | undefined)[] = [];
    const view = s.art.views.get('unit.star_fighter') as FakeUnit;
    const orig = view.play.bind(view);
    view.play = (c, o?: { impactAtMs?: number }) => {
      played.push(String(c));
      if (c === 'strafe') impacts.push(o?.impactAtMs);
      orig(c);
    };
    runTo(s, 40);
    expect(s.art.effects('fx.strafe_line')).toHaveLength(1);
    const v = s.art.views.get('unit.star_fighter') as FakeUnit;
    expect(v.root.rotation).toBe(0);
    expect(played).toContain('strafe');
    expect(played).not.toContain('dive');
    // played once, its first burst timed to the sim's strike (impact tick 45 from the telegraph at tick 5: 40 ticks, 2 s)
    expect(impacts).toHaveLength(1);
    expect(impacts[0]).toBeGreaterThan(1900);
    expect(impacts[0]).toBeLessThanOrEqual(2000);
    s.view.destroy();
  });

  it('a pose sheet that lands mid-dive keeps that dive\'s fallback pitch; the next dive plays the clip', () => {
    // the Strafer's pose sheet is not in at its first telegraph (it loads on first use) and arrives a tick later
    const s = setup([
      spawn(4, 1, 'star_fighter', 900),
      ev('dive', { id: 4, phase: 'telegraph', shape: 'strafe', x: 700_000, halfLu: 60, impactTick: 45 }, 5),
      ev('dive', { id: 4, phase: 'telegraph', shape: 'strafe', x: 700_000, halfLu: 60, impactTick: 140 }, 100),
    ]);
    runTo(s, 3);
    const view = s.art.views.get('unit.star_fighter') as FakeUnit & Record<string, unknown>;
    let loaded = false;
    view['hasPose'] = (name: string) => loaded && name === 'strafe';
    const played: { clip: string; tick: number }[] = [];
    const orig = view.play.bind(view);
    view.play = (c) => {
      played.push({ clip: String(c), tick: s.sim.state.tick });
      orig(c);
    };
    let pitched = false;
    runTo(s, 44, (tick) => {
      if (tick >= 6) loaded = true;
      if (view.root.rotation !== 0) pitched = true;
    });
    expect(loaded).toBe(true);
    expect(played.filter((p) => p.clip === 'strafe')).toEqual([]);
    expect(pitched).toBe(true);
    runTo(s, 139);
    expect(played.filter((p) => p.clip === 'strafe').map((p) => p.tick)).toEqual([100]);
    s.view.destroy();
  });

  it('the view asks for a card\'s signature clips when it first sees the unit, before any event needs them', () => {
    const s = setup([spawn(1, 0, 'dive_bomber', 470), spawn(2, 0, 'sticky_bomber', 520)]);
    runTo(s, 6);
    const asked = (id: string) => s.art.asked.filter(([v]) => v === id).map(([, n]) => n);
    expect(asked('unit.dive_bomber')).toContain('dive');
    expect(asked('unit.sticky_bomber')).toContain('detonate');
    // once per unit, not every frame
    expect(asked('unit.dive_bomber').filter((n) => n === 'dive')).toHaveLength(1);
    s.view.destroy();
  });

  it('signatureClips names the one-shot clip of each signature that starts on an instant event', () => {
    const def = (id: string) => DROP3.units[id as keyof typeof DROP3.units];
    expect(signatureClips(def('dive_bomber'))).toEqual(['dive']);
    expect(signatureClips(def('sticky_bomber'))).toEqual(['detonate']);
    const strafer = def('dive_bomber');
    if (!strafer) throw new Error('dive_bomber');
    const strafe = { ...strafer, abilities: strafer.abilities.map((a) => (a.kind === 'dive' ? { ...a, shape: 'strafe' as const } : a)) };
    expect(signatureClips(strafe)).toEqual(['strafe']);
    expect(signatureClips(def('rifleman'))).toEqual([]);
    const rifleman = def('rifleman');
    if (!rifleman) throw new Error('rifleman');
    expect(signatureClips({ ...rifleman, abilities: [{ kind: 'backstep', triggerLu: 30, hopLu: 60, hopMs: 300, everyMs: 5000 }] })).toEqual(['hop_back']);
    expect(signatureClips({ ...rifleman, abilities: [{ kind: 'overrun', maxSize: 'small', trampleBp: 5000, everyMs: 2000 }] })).toEqual(['board_hop']);
    expect(signatureClips(undefined)).toEqual([]);
  });

  it("a bomb dive plays a `dive` clip, and a strafe never plays the bomber's clip (it pitches instead)", () => {
    for (const shape of ['bomb', 'strafe'] as const) {
      const s = setup([spawn(4, 1, 'star_fighter', 900), ev('dive', { id: 4, phase: 'telegraph', shape, x: 700_000, halfLu: 60, impactTick: 45 }, 5)], { clips: ['dive'] });
      runTo(s, 3);
      const played: string[] = [];
      const view = s.art.views.get('unit.star_fighter') as FakeUnit;
      const orig = view.play.bind(view);
      view.play = (c) => {
        played.push(String(c));
        orig(c);
      };
      runTo(s, 40);
      const v = s.art.views.get('unit.star_fighter') as FakeUnit;
      if (shape === 'bomb') {
        expect(played).toContain('dive');
        expect(v.root.rotation).toBe(0);
      } else {
        expect(played).not.toContain('dive');
        expect(played).not.toContain('strafe');
        // the fallback: the sprite pitches nose down near the strike
        expect(v.root.rotation).not.toBe(0);
      }
      s.view.destroy();
    }
  });

  it('a hardlight Cover holds its guard while up; the EMP switch flickers it out with its arc, it sputters, and boots up again', () => {
    const s = setup([spawn(5, 1, 'barrier_trooper', 700), spawn(6, 0, 'emp_saboteur', 640), ev('hardlight', { id: 5, on: false, by: 6, untilTick: 70 }, 10), ev('hardlight', { id: 5, on: true }, 70)]);
    runTo(s, 8);
    // the art draws the held wall (the view's own panel is off by default: `tuning.drop3.hardlightPanel`)
    expect(s.art.effects('fx.hardlight_panel')).toEqual([]);
    const v = s.art.views.get('unit.barrier_trooper') as FakeUnit & { stand?: string | null };
    expect(v.stand).toBe('shield_lock');
    runTo(s, 20);
    expect(s.art.effects('fx.hardlight_off')).toHaveLength(1);
    expect(s.art.effects('fx.emp_switch')).toHaveLength(1);
    // the art holds the wall as a screen (REVIEW-D3V 4): the flicker-out sits on its face, the dead screen is its glass
    // (the face's polygons: static, stutter) and its emitter (glow, sparks)
    expect(HARDLIGHT_SCREEN_FRAMES['barrier_trooper']?.length).toBeGreaterThan(40);
    const dead = s.art.effects('fx.hardlight_dead');
    expect(dead.map((o) => o['part']).sort()).toEqual([1, 2]);
    const glass = dead.find((o) => o['part'] === 1) ?? {};
    expect(glass['pn']).toBeGreaterThanOrEqual(1);
    expect(glass['pc0']).toBeGreaterThanOrEqual(3);
    for (const o of [s.art.effects('fx.hardlight_off')[0] ?? {}, dead.find((d) => d['part'] === 2) ?? {}]) {
      expect(o['screenW']).toBeGreaterThan(0);
      expect(o['screenH']).toBeGreaterThan(o['screenW'] ?? 0);
      expect(o['heightLu']).toBeUndefined();
    }
    // switched off, it holds nothing up
    expect(v.stand).toBeNull();
    runTo(s, 80);
    expect(s.art.effects('fx.hardlight_on')).toHaveLength(1);
    expect(s.art.effects('fx.hardlight_dead')).toHaveLength(2);
    expect(screensOf(s.view).size).toBe(0);
    expect(v.stand).toBe('shield_lock');
    s.view.destroy();
  });

  it('the off look holds on every frame of the switch-off while the trooper fights at its real cadence', () => {
    // the EMP stuns mechs only (A18.17.18): the light-bio trooper fights on through the window, a swing every 20 ticks,
    // 8 of them its wind-up, standing in its guard loop (`ready`) in contact between swings; on a view without
    // `bodyXformNow` the overlay reads the body from `aimNow` (the side's facing)
    for (const trooper of ['hook', 'aim'] as const) {
      const s = setup([
        spawn(5, 1, 'barrier_trooper', 700),
        spawn(6, 0, 'emp_saboteur', 640),
        ev('hardlight', { id: 5, on: false, by: 6, untilTick: 70 }, 10),
        ev('attackStarted', { id: 5, targetId: 6, windupTicks: 8, attackIndex: 0 }, 12),
        ev('attackStarted', { id: 5, targetId: 6, windupTicks: 8, attackIndex: 0 }, 32),
        ev('attackStarted', { id: 5, targetId: 6, windupTicks: 8, attackIndex: 0 }, 52),
        ev('hardlight', { id: 5, on: true }, 70),
      ], { trooper });
      runTo(s, 10);
      const v = s.art.troopers?.[0] as TrooperView;
      const seen = new Set<string>();
      let frames = 0;
      let fighting = 0;
      let guard = 0;
      runTo(s, 70, (tick) => {
        if (tick <= 10 || tick >= 70) return;
        const d = screensOf(s.view).get(5);
        expect(d, `${trooper} tick ${tick}`).toBeDefined();
        if (!d) return;
        frames++;
        if (v.action) fighting++;
        if (v.frame.startsWith('ready')) guard++;
        seen.add(v.frame);
        // the dead screen shows the frame the view shows, on every frame: it never steps back
        const f = d.frame as ScreenFrame;
        expect(f.f, `${trooper} tick ${tick}`).toBe(v.frame);
        expect(d.drawn, `${trooper} tick ${tick}`).toBe(f);
        expect(d.glass.root.visible && d.emit.root.visible, `${trooper} tick ${tick}`).toBe(true);
        expect(d.glass.root.alpha, `${trooper} tick ${tick}`).toBe(1);
        // the glass is that frame's face: its polygons, on the body's feet through its frame lock and lean, scaled and
        // facing with the body as drawn
        const played = d.glass.played ?? {};
        expect(played['part'], `${trooper} tick ${tick}`).toBe(1);
        expect(played['pn'], `${trooper} tick ${tick}`).toBe(f.p.length);
        expect(played['pc0'], `${trooper} tick ${tick}`).toBe((f.p[0]?.length ?? 0) / 2);
        expect(played['p1'], `${trooper} tick ${tick}`).toBe(f.p[0]?.[1]);
        expect(played['rl'], `${trooper} tick ${tick}`).toBe(f.r[4]);
        const want = v.faceAt(f);
        expect(d.glass.root.x, `${trooper} tick ${tick}`).toBeCloseTo(want.ox, 6);
        expect(d.glass.root.y, `${trooper} tick ${tick}`).toBeCloseTo(want.oy, 6);
        expect(d.glass.root.rotation, `${trooper} tick ${tick}`).toBeCloseTo(want.rot, 6);
        expect(d.glass.root.scale.x, `${trooper} tick ${tick}`).toBeCloseTo(want.sx, 6);
        expect(d.glass.root.scale.y, `${trooper} tick ${tick}`).toBeCloseTo(want.sy, 6);
        expect(want.sx, `${trooper} tick ${tick}`).toBeLessThan(0);
        // its emitter on the face's foot, turned and scaled with the face
        expect(d.emit.root.x, `${trooper} tick ${tick}`).toBeCloseTo(want.x, 6);
        expect(d.emit.root.y, `${trooper} tick ${tick}`).toBeCloseTo(want.y, 6);
        expect(d.emit.root.rotation, `${trooper} tick ${tick}`).toBeCloseTo(want.r, 6);
        expect(d.emit.root.scale.y, `${trooper} tick ${tick}`).toBeCloseTo((f.r[3] / 32) * want.sy, 6);
      });
      // 60 ticks at 60 fps: three swings, two of the kinds the cycle starts with, and the guard loop between them
      expect(frames).toBeGreaterThan(170);
      expect(fighting).toBeGreaterThan(90);
      expect(v.engaged, trooper).toBe(true);
      expect(guard, trooper).toBeGreaterThan(30);
      for (const f of ['attack_b_06', 'attack_b_07', 'attack_05', 'attack_06', 'attack_c_06', 'ready_00', 'ready_01', 'ready_02']) expect([...seen], trooper).toContain(f);
      runTo(s, 74);
      expect(screensOf(s.view).size).toBe(0);
      expect(s.art.effects('fx.hardlight_on')).toHaveLength(1);
      s.view.destroy();
    }
  });

  it('a switched-off wall that falls back turns for home, and its dead glass, emitter and boot-up turn with the body as drawn', () => {
    // pulled back out of the Saboteur's reach (Fall back, or a Hold flag behind it): after 0.7 s (and up to 180 ms by
    // id) the atlas view turns it for home through its 140 ms turn, and back 150 ms after it stops; it walks home either
    // until it stops while still off (and boots up facing the enemy), or through the boot-up
    const boots = (view: BattleView): Map<number, EffectView> => (drop3Of(view) as { boots: Map<number, EffectView> }).boots;
    const frameOf = (name: string): ScreenFrame | undefined => HARDLIGHT_SCREEN_FRAMES['barrier_trooper']?.find((f) => f.f === name);
    for (const [stop, reduce] of [[54, false], [54, true], [84, false], [84, true]] as const) {
      const label = `stop ${stop}${reduce ? ' reduce' : ''}`;
      const s = setup([
        spawn(5, 1, 'barrier_trooper', 700),
        spawn(6, 0, 'emp_saboteur', 640),
        ev('hardlight', { id: 5, on: false, by: 6, untilTick: 70 }, 10),
        ev('hardlight', { id: 5, on: true }, 70),
      ], { trooper: 'hook', reduce, moves: { 5: [[14, stop, 2]] } });
      runTo(s, 10);
      const v = s.art.troopers?.[0] as TrooperView;
      let off = 0;
      let home = 0;
      let narrow = 0;
      let walking = 0;
      let booted = 0;
      let bootHome = 0;
      runTo(s, 78, (tick) => {
        if (tick <= 10) return;
        const want = (f: ScreenFrame): ReturnType<TrooperView['faceAt']> => v.faceAt(f);
        if (tick < 70) {
          const d = screensOf(s.view).get(5);
          expect(d, `${label} tick ${tick}`).toBeDefined();
          if (!d) return;
          off++;
          if (v.frame.startsWith('walk')) walking++;
          if (v.isTurned) home++;
          const f = d.frame as ScreenFrame;
          expect(f.f, `${label} tick ${tick}`).toBe(v.frame);
          const w = want(f);
          // the glass on the body as drawn: its facing (toward home once turned), the turn's narrowing and flip
          expect(d.glass.root.scale.x, `${label} tick ${tick}`).toBeCloseTo(w.sx, 6);
          expect(d.glass.root.scale.y, `${label} tick ${tick}`).toBeCloseTo(w.sy, 6);
          // out of a turn, a side-1 trooper turned for home faces +x, and so does its glass; facing the enemy, -x
          if (v.turnT < 0) expect(Math.sign(d.glass.root.scale.x), `${label} tick ${tick}`).toBe(v.isTurned ? 1 : -1);
          if (Math.abs(w.sx) < 0.9) narrow++;
          expect(d.glass.root.x, `${label} tick ${tick}`).toBeCloseTo(w.ox, 6);
          expect(d.glass.root.y, `${label} tick ${tick}`).toBeCloseTo(w.oy, 6);
          expect(d.glass.root.rotation, `${label} tick ${tick}`).toBeCloseTo(w.rot, 6);
          // the face (the emitter at its centre) sits ahead of the feet along the facing drawn now, never on the back
          expect(d.emit.root.x, `${label} tick ${tick}`).toBeCloseTo(w.x, 6);
          expect(d.emit.root.y, `${label} tick ${tick}`).toBeCloseTo(w.y, 6);
          expect(d.emit.root.rotation, `${label} tick ${tick}`).toBeCloseTo(w.r, 6);
          expect((d.emit.root.x - d.glass.root.x) * Math.sign(w.sx), `${label} tick ${tick}`).toBeGreaterThan(7);
          expect(d.emit.root.scale.x, `${label} tick ${tick}`).toBeCloseTo((f.r[2] / 20) * Math.abs(w.sx), 6);
          expect(d.glass.root.visible && d.glass.root.alpha === 1, `${label} tick ${tick}`).toBe(true);
          return;
        }
        // the boot-up rides the face as drawn, through the walk home and any turn
        const b = boots(s.view).get(5);
        const f = frameOf(v.frame);
        if (!b || !f) return;
        booted++;
        if (v.isTurned) bootHome++;
        const w = want(f);
        expect(b.root.x, `${label} tick ${tick}`).toBeCloseTo(w.x, 6);
        expect(b.root.y, `${label} tick ${tick}`).toBeCloseTo(w.y, 6);
        expect(b.root.rotation, `${label} tick ${tick}`).toBeCloseTo(w.r, 6);
        expect(b.root.scale.x, `${label} tick ${tick}`).toBeCloseTo(Math.abs(w.sx), 6);
        expect((b.root.x - w.ox) * Math.sign(w.sx), `${label} tick ${tick}`).toBeGreaterThan(7);
      });
      expect(off, label).toBeGreaterThan(170);
      expect(walking, label).toBeGreaterThan(90);
      // turned for home for most of the walk (from about 0.9 s on), and back before the boot when it stopped
      expect(home, label).toBeGreaterThan(stop === 54 ? 50 : 100);
      expect(narrow > 0, label).toBe(!reduce);
      expect(booted, label).toBeGreaterThan(10);
      if (stop === 54) expect(bootHome, label).toBe(0);
      else expect(bootHome, label).toBeGreaterThan(10);
      s.view.destroy();
    }
  });

  it('the primed glint and the charges ride the body as drawn: a unit turned for home carries them to its other side', () => {
    const s = setup([
      spawn(6, 1, 'emp_saboteur', 700),
      spawn(2, 1, 'walker_mech', 760),
      spawn(1, 0, 'sticky_bomber', 720),
      ev('primed', { id: 6, on: true }, 3),
      ev('fuse', { id: 2, by: 1, phase: 'stuck', x: 760_000, blastTick: 90 }, 4),
      ev('fuse', { id: 2, by: 1, phase: 'stuck', x: 760_000, blastTick: 92 }, 5),
    ]);
    runTo(s, 8);
    const ov = drop3Of(s.view) as { glints: Map<number, EffectView>; charges: Map<string, { fx: EffectView }> };
    const sab = s.art.views.get('unit.emp_saboteur') as FakeUnit & Record<string, unknown>;
    const mech = s.art.views.get('unit.walker_mech') as FakeUnit & Record<string, unknown>;
    const glintX = (): number => (ov.glints.get(6)?.root.x ?? NaN) - sab.root.x;
    const chargeX = (): number[] => [...ov.charges.values()].map((c) => c.fx.root.x - mech.root.x);
    const before = { glint: glintX(), charges: chargeX() };
    expect(before.charges).toHaveLength(2);
    // side 1 faces -x; turned for home, the atlas view draws both facing +x
    for (const v of [sab, mech]) v['bodyXformNow'] = () => ({ x: 0, y: 0, rotation: 0, sx: 1, sy: 1 });
    runTo(s, 10);
    expect(glintX()).toBeCloseTo(-before.glint, 6);
    chargeX().forEach((x, i) => expect(x).toBeCloseTo(-(before.charges[i] as number), 6));
    for (const c of ov.charges.values()) expect(c.fx.root.scale.x).toBe(-1);
    // and back, facing the enemy
    for (const v of [sab, mech]) v['bodyXformNow'] = () => ({ x: 0, y: 0, rotation: 0, sx: -1, sy: 1 });
    runTo(s, 12);
    expect(glintX()).toBeCloseTo(before.glint, 6);
    for (const c of ov.charges.values()) expect(c.fx.root.scale.x).toBe(1);
    s.view.destroy();
  });

  it('a swing while the wall is up leaves the drop-3 state alone (live play has no switched-off wall)', () => {
    const m = mapper();
    run(m, [ev('attackStarted', { id: 5, targetId: 6, windupTicks: 8, attackIndex: 0 })]);
    expect(m.sig.coverOff.size).toBe(0);
  });

  it('with `hardlightPanel` on (for art without a held wall) the view draws the wall while up, and again after the boot-up', () => {
    const s = setup([spawn(5, 1, 'barrier_trooper', 700), ev('hardlight', { id: 5, on: false, by: 6, untilTick: 50 }, 10), ev('hardlight', { id: 5, on: true }, 50)], { panel: true });
    runTo(s, 8);
    expect(s.art.effects('fx.hardlight_panel')).toHaveLength(1);
    runTo(s, 20);
    // the view's own wall: the switch-off plays on the wall in front of it, not on a screen
    expect(s.art.effects('fx.hardlight_dead')[0]?.['heightLu']).toBeGreaterThan(0);
    expect(s.art.effects('fx.hardlight_dead')[0]?.['screenW']).toBeUndefined();
    runTo(s, 60);
    expect(s.art.effects('fx.hardlight_panel')).toHaveLength(2);
    s.view.destroy();
  });

  it('the formation glyph holds 0.5 s after a switched-off member leaves (lesson 6)', () => {
    const s = setup([
      spawn(5, 1, 'barrier_trooper', 700),
      spawn(7, 1, 'barrier_trooper', 712),
      ev('formed', { side: 1, kind: 'shieldWall', ids: [5, 7] }, 3),
      ev('hardlight', { id: 5, on: false, by: 6, untilTick: 90 }, 30),
      ev('unformed', { side: 1, kind: 'shieldWall', ids: [5] }, 30),
    ]);
    const shown = (): number => (overlayOf(s.view) as unknown as { shown: Map<number, unknown> }).shown.size;
    runTo(s, 28);
    expect(s.art.effects('fx.formation_glyph')).toHaveLength(1);
    expect(shown()).toBe(1);
    runTo(s, 37);
    // 350 ms after the switched-off member left: the glyph still holds over the one still standing
    expect(shown()).toBe(1);
    runTo(s, 44);
    // past the 0.5 s linger: it has exited, and no second glyph was made for the flicker
    expect(shown()).toBe(0);
    expect(s.art.effects('fx.formation_glyph')).toHaveLength(1);
    s.view.destroy();
  });

  it('the primed glints agree with the observation over a scripted battle', () => {
    const flips: [number, number, boolean][] = [
      [4, 3, true],
      [6, 6, true],
      [30, 3, false],
      [44, 4, true],
      [60, 6, false],
      [80, 3, true],
    ];
    const events: SimEvent[] = [spawn(3, 0, 'dive_bomber', 560), spawn(4, 1, 'star_fighter', 900), spawn(6, 0, 'emp_saboteur', 640)];
    for (const [tick, id, on] of flips) events.push(ev('primed', { id, on }, tick));
    const s = setup(events);
    // the observation's `primed` at a tick: the flag the same helper sets (here: the scripted flips up to it)
    const observed = (tick: number): number[] => {
      const on = new Set<number>();
      for (const [t, id, v] of flips) {
        if (t > tick) continue;
        if (v) on.add(id);
        else on.delete(id);
      }
      return [...on].sort((a, b) => a - b);
    };
    let checked = 0;
    runTo(s, 100, (tick) => {
      expect(overlayOf(s.view).primedShown(), `tick ${tick}`).toEqual(observed(tick));
      checked++;
    });
    expect(checked).toBeGreaterThan(100);
    // one glint per flip on, kept at a constant size on screen, and no state pip for it
    expect(s.art.effects('fx.primed').filter((o) => !o['out'])).toHaveLength(4);
    expect(s.art.effects('fx.state_icon')).toEqual([]);
    s.view.destroy();
  });

  it('every primed card has a hand-placed anchor (until ART-3 draws them)', () => {
    for (const id of ['dive_bomber', 'star_fighter', 'emp_saboteur', 'chrono_titan', 'gravity_sage']) {
      expect(PRIMED_ANCHORS[id], id).toBeDefined();
      expect(DROP3.units[id]?.signature?.primed, id).toBe(true);
    }
  });

  it('Reduce motion keeps every state tell (the charge, the mark, the glint)', () => {
    const s = setup(
      [
        spawn(1, 0, 'sticky_bomber', 600),
        spawn(2, 1, 'walker_mech', 640),
        spawn(3, 0, 'dive_bomber', 560),
        spawn(5, 1, 'barrier_trooper', 700),
        ev('fuse', { id: 2, by: 1, phase: 'stuck', x: 640_000, blastTick: 45 }, 5),
        ev('dive', { id: 3, phase: 'telegraph', shape: 'bomb', x: 700_000, halfLu: 50, impactTick: 45 }, 5),
        ev('primed', { id: 3, on: true }, 5),
      ],
      { reduce: true },
    );
    runTo(s, 30);
    for (const id of ['fx.fuse_charge', 'fx.dive_shadow', 'fx.primed']) {
      const made = s.art.effects(id);
      expect(made.length, id).toBeGreaterThan(0);
      expect(made[0]?.['reduce'], id).toBe(1);
    }
    s.view.destroy();
  });
});
