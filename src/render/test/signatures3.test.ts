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
import { glanceMatOf, PRIMED_ANCHORS, SignatureState, SIG_MAT_CODE, shieldMatOf, type SignatureOverlay } from '../signatureFeel';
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

  it('the strafe strip lies in front of the front row (no body covers it) in bold signal dashes, the stitch on it', () => {
    const e = play('fx.strafe_line', { durationMs: 2000, totalMs: 2000, halfLu: 60, dir: -1 });
    e.update(400);
    const dashes = sprites(e.root);
    expect(dashes.length).toBeGreaterThan(10);
    for (const d of dashes) expect(d.y).toBe(STRIP_Y_LU);
    expect(STRIP_Y_LU).toBeGreaterThan(16);
    // each dash points along the run (side 1 runs toward -x)
    expect(dashes.some((d) => d.scale.x < 0)).toBe(true);
    const st = play('fx.strafe_stitch', { halfLu: 60, dir: -1 });
    st.update(500);
    const hits = sprites(st.root);
    expect(hits.length).toBeGreaterThan(5);
    for (const h of hits) expect(Math.abs(h.y - STRIP_Y_LU)).toBeLessThan(12);
  });

  it('the dead glass is the face as drawn: it goes dark, its static stays on the face, and a new frame goes on where it was', () => {
    const f = HARDLIGHT_SCREEN_FRAMES['barrier_trooper']?.find((r) => r.f === 'attack_c_06') as ScreenFrame;
    // two parts either side of the blade in front of the screen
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
  constructor(
    private readonly clips: readonly string[] = [],
    private readonly trooper = false,
  ) {
    super();
  }
  override createUnit(o: Parameters<FakeArtProvider['createUnit']>[0]): FakeUnit {
    const v = super.createUnit(o) as FakeUnit & Record<string, unknown>;
    v['hasPose'] = (name: string) => this.clips.includes(name);
    v['setPoses'] = (p: { stand: string | null }) => (v['stand'] = p.stand);
    if (this.trooper && o.visualId === 'unit.barrier_trooper') v['trooper'] = new TrooperView(v);
    this.views.set(o.visualId, v);
    return v;
  }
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
/** Its steps as the sheets play them (the impact at step 6, the wind-up held on step 3) and its attack variant cycle. */
const ATTACK_MS = [30, 45, 50, 110, 35, 20, 120, 60, 50, 70, 90];
const ATTACK_FRAMES: Record<string, string[]> = {
  attack: ['attack_00', 'attack_01', 'attack_02', 'attack_03', 'attack_04', 'attack_05', 'attack_06', 'attack_07', 'attack_08', 'attack_09', 'attack_00'],
  attack_b: ['attack_00', 'attack_b_01', 'attack_b_02', 'attack_b_03', 'attack_b_04', 'attack_b_05', 'attack_b_06', 'attack_b_07', 'attack_b_08', 'attack_09', 'attack_00'],
  attack_c: ['attack_00', 'attack_c_01', 'attack_c_02', 'attack_c_03', 'attack_c_04', 'attack_c_05', 'attack_c_06', 'attack_c_07', 'attack_c_08', 'attack_09', 'attack_00'],
};
const CYCLE = ['attack', 'attack_b', 'attack', 'attack_c'];

/**
 * The Barrier Trooper's view as the atlas view plays it, on a fake: its idle, its flinch looped while stunned and its
 * swings (the variant cycle, the wind-up held to the sim's impact), the frame on screen by its measured extent
 * (`extentLu`), and a body its frame lock carries and its lean turns (`aimNow`, the manifest muzzle through the body).
 */
class TrooperView {
  frame = 'idle_00';
  action: { frames: string[]; ms: number[]; t: number } | null = null;
  private loop: { frames: string[]; ms: number[] } = { frames: ['idle_00', 'idle_01', 'idle_02', 'idle_03', 'idle_04', 'idle_05'], ms: [153, 154, 153, 153, 154, 153] };
  private loopT = 0;
  private stunLeft = 0;
  private plays = 0;
  private clock = 0;
  constructor(private readonly v: FakeUnit & Record<string, unknown>) {
    const root = v.root;
    v['setPose'] = (p: { x: number; y: number; alpha: number }) => {
      // the atlas view turns its body, not its root
      root.position.set(p.x, p.y);
      root.alpha = p.alpha;
    };
    v['play'] = (clip: string, o?: { impactAtMs?: number }) => {
      if (clip === 'stun') this.stunLeft = 1500;
      if (clip !== 'attack') return;
      const anim = CYCLE[(5 + this.plays++) % CYCLE.length] as string;
      const ms = [...ATTACK_MS];
      ms[3] = (ms[3] ?? 0) + Math.max(0, (o?.impactAtMs ?? 290) - 290);
      this.action = { frames: ATTACK_FRAMES[anim] as string[], ms, t: 0 };
    };
    v['update'] = (dt: number) => this.update(dt);
    v['extentLu'] = () => {
      const e = EXTENT.get(this.frame);
      return e ? { front: e[0], back: e[1], top: e[2] } : null;
    };
    v['muzzleNow'] = () => null;
    v['aimNow'] = () => {
      const b = this.body();
      const m = v.anchors.muzzle;
      const c = Math.cos(b.r);
      const s = Math.sin(b.r);
      return { x: b.x + (-m.x * c - m.y * s), y: b.y + (-m.x * s + m.y * c), deg: (b.r * 180) / Math.PI, drawnDeg: 0, leanDeg: 0, omni: false };
    };
  }
  /** The body's offset in its root (lu, y down) and turn (radians): a frame lock that slides and a little lean. */
  body(): { x: number; y: number; r: number } {
    return { x: 6 * Math.sin(this.clock / 170), y: -1.5 * Math.sin(this.clock / 90), r: 0.06 * Math.sin(this.clock / 230) };
  }
  /** Where the body's feet and the face of a frame are on the lane for this body (side 1 faces -x). */
  faceAt(f: ScreenFrame): { x: number; y: number; r: number; ox: number; oy: number; rot: number } {
    const b = this.body();
    const root = this.v.root;
    const ox = root.x + b.x;
    const oy = root.y + b.y;
    const c = Math.cos(b.r);
    const s = Math.sin(b.r);
    const lx = -f.r[0];
    const ly = -f.r[1];
    return { x: ox + lx * c - ly * s, y: oy + lx * s + ly * c, r: b.r - (f.r[4] * Math.PI) / 180, ox, oy, rot: b.r };
  }
  private update(dt: number): void {
    this.clock += dt;
    this.stunLeft = Math.max(0, this.stunLeft - dt);
    const hit = { frames: ['hit_00', 'hit_01', 'hit_02', 'hit_03', 'hit_04'], ms: [45, 75, 60, 60, 70] };
    const idle = { frames: ['idle_00', 'idle_01', 'idle_02', 'idle_03', 'idle_04', 'idle_05'], ms: [153, 154, 153, 153, 154, 153] };
    const want = this.stunLeft > 0 ? hit : idle;
    if (want.frames[0] !== this.loop.frames[0]) {
      this.loop = want;
      this.loopT = 0;
    }
    this.loopT += dt;
    if (this.action) {
      this.action.t += dt;
      const total = this.action.ms.reduce((a, b) => a + b, 0);
      if (this.action.t >= total) this.action = null;
    }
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

function setup(events: SimEvent[], o: { reduce?: boolean; clips?: string[]; panel?: boolean; trooper?: boolean } = {}) {
  const config: MatchConfig = { ...fakeMatchConfig(), content: DROP3 };
  const feel = cloneFeelConfig(defaultFeelConfig);
  if (o.panel) feel.tuning.signatures = { ...(feel.tuning.signatures ?? {}), drop3: { ...signatureTuning(defaultFeelConfig).drop3, hardlightPanel: true } };
  const sim = new FakeSim({ events: [...events, { tick: 400, e: 'queueChanged', side: 0 } as SimEvent], config });
  const spy = new SpyArt(o.clips ?? [], o.trooper === true);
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
const screensOf = (view: BattleView): Map<number, DeadScreenView> => (overlayOf(view) as unknown as { screens: Map<number, DeadScreenView> }).screens;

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

  it('a strafe shows its strip; a diver with a `dive` clip plays it and does not pitch', () => {
    const s = setup([spawn(4, 1, 'star_fighter', 900), ev('dive', { id: 4, phase: 'telegraph', shape: 'strafe', x: 700_000, halfLu: 60, impactTick: 45 }, 5)], { clips: ['dive'] });
    runTo(s, 3);
    const played: string[] = [];
    const view = s.art.views.get('unit.star_fighter') as FakeUnit;
    const orig = view.play.bind(view);
    view.play = (c) => {
      played.push(String(c));
      orig(c);
    };
    runTo(s, 40);
    expect(s.art.effects('fx.strafe_line')).toHaveLength(1);
    const v = s.art.views.get('unit.star_fighter') as FakeUnit;
    expect(v.root.rotation).toBe(0);
    expect(played).toContain('dive');
    s.view.destroy();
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

  it('the off look holds on every frame of the switch-off while the trooper is stunned, then fights at its real cadence', () => {
    // the Barrier Trooper's own cadence after the EMP's 1.5 s stun: a swing every 20 ticks, 8 of them its wind-up
    const s = setup([
      spawn(5, 1, 'barrier_trooper', 700),
      spawn(6, 0, 'emp_saboteur', 640),
      ev('hardlight', { id: 5, on: false, by: 6, untilTick: 70 }, 10),
      ev('statusApplied', { id: 5, kind: 'stun', ms: 1500, frozen: false }, 10),
      ev('attackStarted', { id: 5, targetId: 6, windupTicks: 8, attackIndex: 0 }, 40),
      ev('attackStarted', { id: 5, targetId: 6, windupTicks: 8, attackIndex: 0 }, 60),
      ev('hardlight', { id: 5, on: true }, 70),
    ], { trooper: true });
    runTo(s, 10);
    const v = (s.art.views.get('unit.barrier_trooper') as unknown as { trooper: TrooperView }).trooper;
    const seen = new Set<string>();
    let frames = 0;
    let fighting = 0;
    runTo(s, 70, (tick) => {
      if (tick <= 10 || tick >= 70) return;
      const d = screensOf(s.view).get(5);
      expect(d, `tick ${tick}`).toBeDefined();
      if (!d) return;
      frames++;
      if (v.action) fighting++;
      seen.add(v.frame);
      // the dead screen shows the frame the view shows, on every frame: it never steps back
      const f = d.frame as ScreenFrame;
      expect(f.f, `tick ${tick}`).toBe(v.frame);
      expect(d.drawn, `tick ${tick}`).toBe(f);
      expect(d.glass.root.visible && d.emit.root.visible, `tick ${tick}`).toBe(true);
      expect(d.glass.root.alpha, `tick ${tick}`).toBe(1);
      // the glass is that frame's face: its polygons, on the body's feet through its frame lock and lean (aimNow), facing
      const played = d.glass.played ?? {};
      expect(played['part'], `tick ${tick}`).toBe(1);
      expect(played['pn'], `tick ${tick}`).toBe(f.p.length);
      expect(played['pc0'], `tick ${tick}`).toBe((f.p[0]?.length ?? 0) / 2);
      expect(played['p1'], `tick ${tick}`).toBe(f.p[0]?.[1]);
      expect(played['rl'], `tick ${tick}`).toBe(f.r[4]);
      const want = v.faceAt(f);
      expect(d.glass.root.x, `tick ${tick}`).toBeCloseTo(want.ox, 6);
      expect(d.glass.root.y, `tick ${tick}`).toBeCloseTo(want.oy, 6);
      expect(d.glass.root.rotation, `tick ${tick}`).toBeCloseTo(want.rot, 6);
      expect(d.glass.root.scale.x).toBe(-1);
      // its emitter on the face's foot, turned with the face
      expect(d.emit.root.x, `tick ${tick}`).toBeCloseTo(want.x, 6);
      expect(d.emit.root.y, `tick ${tick}`).toBeCloseTo(want.y, 6);
      expect(d.emit.root.rotation, `tick ${tick}`).toBeCloseTo(want.r, 6);
    });
    // 60 ticks at 60 fps; stunned in its flinch, then two swings of each kind the cycle starts with
    expect(frames).toBeGreaterThan(170);
    expect(fighting).toBeGreaterThan(60);
    for (const f of ['hit_00', 'hit_01', 'attack_b_06', 'attack_b_07', 'attack_05', 'attack_06']) expect([...seen]).toContain(f);
    runTo(s, 74);
    expect(screensOf(s.view).size).toBe(0);
    expect(s.art.effects('fx.hardlight_on')).toHaveLength(1);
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
