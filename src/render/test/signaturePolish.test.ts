/**
 * SIGNATURE-POLISH (drop 2's switch-on polish; docs/briefs/signature-polish.md): the Focus reset ring
 * (docs/requests/drop2fix-focus-reset.md), the Focus pip hand-over (drop-2 review N8), the bit's steel body and
 * cherry nose (N9), the HUD's Tunnel warning (docs/requests/drop2fix-hud-tells.md 1-2) and the Hold flag's formation
 * test (3). View only, and nothing here fires on live content (no Focus, no Tunnel, no formations).
 */
import type { SimEvent, SimState } from '@/contracts';
import { contentFor } from '@/content/drops';
import { mulberry32 } from '@/core';
import { createArtProvider } from '@/visuals/provider';
import { Container, Sprite } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { EventMapper, type UnitInfo } from '../eventMapper';
import { defaultFeelConfig } from '../feelConfig';
import { tunnelWarningOf } from '../hudModel';
import type { ViewAction } from '../types';

const D2 = contentFor({ signatures: 2 });
const T = 100;

type EvBody<E extends SimEvent['e']> = SimEvent extends infer U ? (U extends { e: infer K } ? (E extends K ? Omit<U, 'e' | 'tick'> : never) : never) : never;
function ev<E extends SimEvent['e']>(e: E, body: EvBody<E>, tick = T): SimEvent {
  return { e, tick, ...body } as unknown as SimEvent;
}

const UNITS: Record<number, UnitInfo> = {
  1: { side: 0, card: 'steam_driller', x: 600 },
  2: { side: 1, card: 'woolly_rhino', x: 640, maxHp: 120_000 },
  3: { side: 1, card: 'pebbler', x: 660 },
};

function mapper(): EventMapper {
  return new EventMapper({ content: D2, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
}

function run(m: EventMapper, events: SimEvent[], tick = T, units: Record<number, UnitInfo> = UNITS): ViewAction[] {
  m.tick = tick;
  return m.map(events, (id) => units[id]);
}

const swing = (focus: number, targetId = 2, tick = T): SimEvent => ev('attackStarted', { id: 1, targetId, windupTicks: 8, attackIndex: 0, focus }, tick);
const resets = (out: ViewAction[]) => out.filter((a): a is Extract<ViewAction, { a: 'fx' }> => a.a === 'fx' && a.effectId === 'fx.focus_heat' && a.opts?.['reset'] === 1);

describe('Focus reset (drop2fix-focus-reset)', () => {
  it('a run of two or more that a stun breaks flashes the reset ring on the old target, once, with no sound', () => {
    const m = mapper();
    run(m, [swing(1)]);
    run(m, [swing(2)], T + 24);
    run(m, [swing(3)], T + 48);
    const out = run(m, [ev('statusApplied', { id: 1, kind: 'stun', ms: 1000, frozen: false })], T + 52);
    const r = resets(out);
    expect(r).toHaveLength(1);
    expect(r[0]?.at).toEqual({ k: 'unit', id: 2, part: 'hit' });
    expect(r[0]?.opts?.['step']).toBe(0);
    expect(r[0]?.opts?.['last']).toBe(3);
    expect(r[0]?.follow).toBe(true);
    expect(out.some((a) => a.a === 'sound' && a.id === 'focus_drill')).toBe(false);
    // the run is gone: the next swing (step 1) shows no second reset
    expect(resets(run(m, [swing(1)], T + 80))).toHaveLength(0);
  });

  it('a new target or a fresh step 1 after a run shows the reset at the old target; a knockback does too', () => {
    const m = mapper();
    run(m, [swing(2)]);
    const moved = run(m, [swing(1, 3)], T + 24);
    expect(resets(moved).map((a) => (a.at.k === 'unit' ? a.at.id : -1))).toEqual([2]);
    const m2 = mapper();
    run(m2, [swing(2)]);
    expect(resets(run(m2, [swing(1)], T + 60))).toHaveLength(1);
    const m3 = mapper();
    run(m3, [swing(3)]);
    expect(resets(run(m3, [ev('knockback', { id: 1, fromX: 600_000, toX: 560_000 })], T + 30))).toHaveLength(1);
  });

  it('no reset for a run of one, for a run that goes on, or when either troop dies', () => {
    const m = mapper();
    run(m, [swing(1)]);
    expect(resets(run(m, [ev('statusApplied', { id: 1, kind: 'stun', ms: 1000, frozen: false })], T + 10))).toHaveLength(0);
    const m2 = mapper();
    run(m2, [swing(2)]);
    expect(resets(run(m2, [swing(3)], T + 24))).toHaveLength(0);
    // the target dies: the kill was the run's last bite
    const m3 = mapper();
    run(m3, [swing(3)]);
    const died = ev('died', { id: 2, side: 1, card: 'woolly_rhino', x: 640_000, killerId: 1 } as never, T + 30);
    expect(resets(run(m3, [died, swing(1, 3, T + 30)], T + 30))).toHaveLength(0);
    // the attacker is stunned in the batch its target dies in
    const m4 = mapper();
    run(m4, [swing(3)]);
    expect(resets(run(m4, [died, ev('statusApplied', { id: 1, kind: 'stun', ms: 1000, frozen: false }, T + 30)], T + 30))).toHaveLength(0);
  });
});

describe('Focus effects in the art (N8, N9, the reset ring)', () => {
  const art = createArtProvider({ warn: () => {}, dpr: 1 });
  const shown = (c: Container): Sprite[] => {
    const out: Sprite[] = [];
    for (const ch of c.children) {
      if (ch instanceof Sprite) {
        if (ch.visible && ch.alpha > 0.05) out.push(ch);
      } else if (ch instanceof Container) out.push(...shown(ch));
    }
    return out;
  };
  const play = (layer: Container, o: Record<string, number>, x: number) => {
    const e = art.createEffect('fx.focus_heat', o);
    layer.addChild(e.root);
    e.playAt({ x, y: -30 }, o);
    return e;
  };

  it('N8: on a hand-over the old pip goes on the new heat\'s first frame, so two numerals never stand side by side', () => {
    const layer = new Container();
    const a = play(layer, { step: 5, dir: 1, durationMs: 400 }, 100);
    for (let t = 0; t < 600; t += 20) a.update(20);
    const pips = (): number => shown(a.root).length;
    const before = pips();
    const b = play(layer, { step: 6, dir: 1, durationMs: 400 }, 91);
    b.update(16);
    // a's pip and digit hide at once (its bit, hand and glow cool out over 90 ms)
    expect(pips()).toBeLessThanOrEqual(before - 2);
    for (let t = 0; t < 200; t += 20) {
      a.update(20);
      b.update(20);
    }
    expect(shown(a.root)).toHaveLength(0);
    expect(shown(b.root).length).toBeGreaterThan(0);
    for (const e of [a, b]) e.destroy();
  });

  it('N8: two battle views never take over each other\'s heats (one live set per layer)', () => {
    const one = new Container();
    const two = new Container();
    const a = play(one, { step: 3, dir: 1, durationMs: 400 }, 100);
    for (let t = 0; t < 600; t += 20) a.update(20);
    const b = play(two, { step: 4, dir: 1, durationMs: 400 }, 100);
    for (let t = 0; t < 200; t += 20) {
      a.update(20);
      b.update(20);
    }
    expect(shown(a.root).length).toBeGreaterThan(0);
    for (const e of [a, b]) e.destroy();
  });

  it('N9: at the second hit the bit is steel and its nose a dark cherry; from the third the steel warms', () => {
    const tintOf = (step: number): { bit: number; nose: number } => {
      const e = play(new Container(), { step, dir: 1, durationMs: 400 }, 100);
      e.update(100);
      const sprites = shown(e.root);
      // the bit is the first plain sprite after the hand's glow, the nose right after it (FocusHeatFx's order)
      const out = { bit: Number(sprites[1]?.tint), nose: Number(sprites[2]?.tint) };
      e.destroy();
      return out;
    };
    const sat = (c: number): number => {
      const r = (c >> 16) & 255;
      const g = (c >> 8) & 255;
      const b = c & 255;
      const hi = Math.max(r, g, b);
      return hi === 0 ? 0 : (hi - Math.min(r, g, b)) / hi;
    };
    const two = tintOf(2);
    // steel: a grey, not the salmon the old mix landed on
    expect(sat(two.bit)).toBeLessThan(0.12);
    // the nose: a dark, saturated red
    expect(sat(two.nose)).toBeGreaterThan(0.5);
    expect(((two.nose >> 16) & 255) < 170).toBe(true);
    expect(sat(tintOf(4).bit)).toBeGreaterThan(sat(two.bit));
  });

  it('the reset: the last pip greys and drops at its own anchor, then a steel ring 1.5 bits wide; the heat cools at once', () => {
    const layer = new Container();
    const heat = play(layer, { step: 4, dir: 1, durationMs: 400 }, 100);
    for (let t = 0; t < 600; t += 20) heat.update(20);
    expect(shown(heat.root).length).toBeGreaterThan(0);
    const reset = play(layer, { step: 0, reset: 1, last: 4, dir: 1 }, 102);
    reset.update(16);
    // beat 1 alone: the pip and its digit, up where the heat's pip stood (40 lu above the bite)
    const first = shown(reset.root);
    // beat 1 alone: the pip and its digit, up where the heat's pip stood (13 lu over the weapon tip)
    for (const s of first) expect(s.position.y).toBeCloseTo(-13, 0);
    for (let t = 0; t < 80; t += 20) {
      reset.update(20);
      heat.update(20);
    }
    // the pip has lost its heat to steel and dropped; beat 2, the ring pair, has opened
    const now = shown(reset.root);
    expect(now).toHaveLength(4);
    const pip = now.find((s) => s.position.y < -5)!;
    const c = Number(pip.tint);
    expect(Math.abs(((c >> 16) & 255) - (c & 255))).toBeLessThan(16);
    expect(pip.position.y).toBeGreaterThan(-13);
    const rings = now.filter((s) => s.position.y === 0);
    // about 1.5 bits across: the bit at step 4 is about 22 x 1.65 lu, the ring part 20 lu
    expect(Math.max(...rings.map((r) => r.scale.x)) * 20).toBeGreaterThan(1.2 * 22 * 1.65);
    // the effect's root sits on top of its layer (above the contact dust)
    expect(layer.children[layer.children.length - 1]).toBe(reset.root);
    for (let t = 0; t < 260; t += 20) {
      reset.update(20);
      heat.update(20);
    }
    expect(reset.done).toBe(true);
    expect(shown(heat.root)).toHaveLength(0);
    for (const e of [heat, reset]) e.destroy();
  });

  it('a reset after a run of one shows no pip, only the ring', () => {
    const e = play(new Container(), { step: 0, reset: 1, dir: 1 }, 100);
    e.update(100);
    expect(shown(e.root)).toHaveLength(2);
    e.destroy();
  });

  it('Reduce motion: the pip fades without the drop, the ring holds its size and only fades', () => {
    const e = play(new Container(), { step: 0, reset: 1, last: 3, dir: 1, reduce: 1 }, 100);
    e.update(70);
    const s0 = shown(e.root).map((s) => [s.scale.x, s.position.y, s.rotation]);
    e.update(60);
    const s1 = shown(e.root).map((s) => [s.scale.x, s.position.y, s.rotation]);
    // the pip shrinks a little as it fades; nothing drops, tips or grows
    expect(s1.map((v) => v[1])).toEqual(s0.map((v) => v[1]));
    expect(s1.map((v) => v[2])).toEqual(s0.map((v) => v[2]));
    const rings = (v: number[][]) => v.filter((x) => x[1] === 0).map((x) => x[0]);
    expect(rings(s1)).toEqual(rings(s0));
    e.destroy();
  });
});

describe('the HUD\'s Tunnel warning (drop2fix-hud-tells 1-2)', () => {
  const base = { side: 1, hp: 1000, mode: 'walk', tunnel: { phase: 'surfacing', untilTick: 40 } };
  const st = (units: object[]): Readonly<SimState> => ({ units }) as unknown as SimState;

  it('is on while an enemy tunneler surfaces, and only then', () => {
    expect(tunnelWarningOf(st([base]), 0)).toBe(true);
    expect(tunnelWarningOf(st([{ ...base, tunnel: { phase: 'under', untilTick: 0 } }]), 0)).toBe(false);
    expect(tunnelWarningOf(st([{ ...base, tunnel: { phase: 'up', untilTick: 0 } }]), 0)).toBe(false);
    // my own tunneler surfacing at their gate is their warning, not mine
    expect(tunnelWarningOf(st([{ ...base, side: 0 }]), 0)).toBe(false);
    expect(tunnelWarningOf(st([{ ...base, side: 0 }]), 1)).toBe(true);
    expect(tunnelWarningOf(st([{ ...base, mode: 'dying' }]), 0)).toBe(false);
    expect(tunnelWarningOf(st([{ side: 1, hp: 1000, mode: 'walk' }]), 0)).toBe(false);
  });

  it('drop 0 has no tunneler, so the model never carries the field', () => {
    for (const d of Object.values(contentFor({ signatures: 0 }).units)) expect(d.abilities?.some((a) => a.kind === 'tunnel') ?? false, d.id).toBe(false);
    expect(Object.values(D2.units).some((d) => d.abilities?.some((a) => a.kind === 'tunnel'))).toBe(true);
  });
});

describe('DROP2-TELLS (signature-polish review round 2)', () => {
  const art = createArtProvider({ warn: () => {}, dpr: 1 });
  const lit = (c: Container): Sprite[] => {
    const out: Sprite[] = [];
    for (const ch of c.children) {
      if (ch instanceof Sprite) {
        if (ch.visible && ch.alpha > 0.05) out.push(ch);
      } else if (ch instanceof Container) out.push(...lit(ch));
    }
    return out;
  };
  const play = (layer: Container, id: string, o: Record<string, number>, x: number, y: number) => {
    const e = art.createEffect(id, o);
    layer.addChild(e.root);
    e.playAt({ x, y }, o);
    return e;
  };

  it('1: the broken pip starts where the live pip was last drawn, whatever the reset\'s own anchor', () => {
    const layer = new Container();
    const heat = play(layer, 'fx.focus_heat', { step: 5, dir: 1, durationMs: 400 }, 100, -60);
    for (let t = 0; t < 600; t += 20) heat.update(20);
    const live = (heat.root.children[0] as Container).children.filter((c) => c instanceof Sprite && c.visible).map((c) => ({ x: heat.root.x + c.x, y: heat.root.y + c.y }));
    const livePip = live.reduce((a, b) => (b.y < a.y ? b : a));
    // the reset lands 30 lu lower (another anchor): its pip still starts at the live pip's place
    const reset = play(layer, 'fx.focus_heat', { step: 0, reset: 1, last: 5, dir: 1 }, 104, -30);
    reset.update(1);
    const pip = lit(reset.root).reduce((a, b) => (b.y < a.y ? b : a));
    expect(reset.root.x + pip.x).toBeCloseTo(livePip.x, 0);
    expect(reset.root.y + pip.y).toBeCloseTo(livePip.y, 0);
    for (const e of [heat, reset]) e.destroy();
  });

  it('2: the heat and its reset sit on the Driller\'s own weapon tip and follow it', () => {
    const m = mapper();
    run(m, [swing(1)]);
    const out = run(m, [swing(2)], T + 24);
    const heat = out.find((a): a is Extract<ViewAction, { a: 'fx' }> => a.a === 'fx' && a.effectId === 'fx.focus_heat');
    expect(heat?.contact).toEqual({ from: 1, tip: true });
    expect(heat?.follow).toBe(true);
    const reset = resets(run(m, [ev('statusApplied', { id: 1, kind: 'stun', ms: 1000, frozen: false })], T + 30));
    expect(reset[0]?.contact).toEqual({ from: 1, tip: true });
  });

  it('3: the War Cry keeps its team rim in Lite', () => {
    const tints = (o: Record<string, number>): number[] => {
      const e = play(new Container(), 'fx.war_cry_ring', { side: 0, variant: 0, radius: 180, heightLu: 100, ...o }, 0, 0);
      e.update(200);
      const out = lit(e.root).map((x) => Number(x.tint));
      e.destroy();
      return out;
    };
    // the team rim is the ring in the side's colour (not the call's steel); Lite used to drop it
    const steel = 0xe4e9ec;
    const full = tints({}).filter((c) => c !== steel && c !== 0xffffff);
    expect(full.length).toBeGreaterThan(0);
    const team = full[0];
    expect(tints({ lite: 1 })).toContain(team);
    expect(tints({ reduce: 1 })).toContain(team);
  });

  it('4: a plate Shield Wall\'s second shield comes up, lands with a clank, stands still, then tips off and falls', () => {
    const layer = new Container();
    const e = play(layer, 'fx.formation_band', { side: 0, kind: 0, plate: 1 }, 0, 0);
    e.update(40);
    // rising: below its seat
    expect(lit(e.root)[0]!.y).toBeGreaterThan(0);
    e.update(85);
    // landing (about 125 ms): squashed, and the light at the seam
    const landing = lit(e.root);
    // the body, its details and the seam's light
    expect(landing).toHaveLength(3);
    expect(landing[0]!.scale.y).toBeLessThan(1);
    e.update(200);
    // standing: the plate (its body and its details) on its seat, no glow
    const standing = lit(e.root);
    expect(standing).toHaveLength(2);
    expect(standing[0]!.position.x).toBe(0);
    expect(standing[0]!.position.y).toBe(0);
    expect(standing[0]!.scale.y).toBe(1);
    // the break: it tips forward and drops, with the spark, and is gone in about 200 ms
    const out = art.createEffect('fx.formation_band', { side: 0, kind: 0, plate: 1 });
    layer.addChild(out.root);
    out.playAt({ x: 0, y: 0 }, { out: 1 });
    out.update(120);
    const falling = lit(out.root);
    expect(falling[0]!.rotation).toBeGreaterThan(0.2);
    expect(falling[0]!.y).toBeGreaterThan(2);
    expect(falling.length).toBeGreaterThan(2);
    for (let t = 0; t < 400 && !out.done; t += 20) out.update(20);
    expect(out.done).toBe(true);
    // Lite: no spark; Reduce motion: a fade where it stands, no fall
    const lite = art.createEffect('fx.formation_band', { side: 0, kind: 0, plate: 1, lite: 1 });
    lite.playAt({ x: 0, y: 0 }, { out: 1 });
    lite.update(120);
    expect(lit(lite.root)).toHaveLength(2);
    const red = art.createEffect('fx.formation_band', { side: 0, kind: 0, plate: 1, reduce: 1 });
    red.playAt({ x: 0, y: 0 }, { out: 1 });
    red.update(120);
    const fading = lit(red.root);
    expect(fading).toHaveLength(2);
    expect(fading[0]!.rotation).toBe(0);
    expect(fading[0]!.alpha).toBeLessThan(1);
    const redIn = play(new Container(), 'fx.formation_band', { side: 0, kind: 0, plate: 1, reduce: 1 }, 0, 0);
    redIn.update(60);
    expect(lit(redIn.root)[0]!.position.y).toBe(0);
    // other formations keep their ground band
    const plain = play(new Container(), 'fx.formation_band', { side: 0, kind: 1 }, 0, 0);
    plain.update(300);
    expect(lit(plain.root).length).toBe(2);
    for (const x of [e, out, lite, red, redIn, plain]) x.destroy();
  });

  it('drop 0 forms nothing, so none of these tells can draw on it', () => {
    // drop 0 by name (the live game until drop 1 ships; R4-PREP's rule for tests of the game before the drops)
    for (const d of Object.values(contentFor({ signatures: 0 }).units)) expect(d.formation, d.id).toBeUndefined();
    expect(D2.units['iron_mantlet']?.formation).toBeDefined();
  });
});
