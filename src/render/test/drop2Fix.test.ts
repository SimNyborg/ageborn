/**
 * DROP2-FIX (drop 2's fix round from the play reviews, `docs/signatures/reports/drop2-review-art.md`): the overlay's
 * drawn-x staging for the Tunnel at a gate (S2-3) and the Backstep squad's echelon (S3-1), the landing puff (S3-1) and
 * the Rampage's squash and stretch (S3-3). View only: nothing here reads or changes sim state, and on live content
 * (no Tunnel, no Backstep, no Rampage) nothing moves.
 */
import type { Side, UnitDef, UnitView } from '@/contracts';
import { contentFor } from '@/content/drops';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { createArtProvider } from '@/visuals/provider';
import { Container, Sprite } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { stage as stageUnits, type Reach, type StageUnit } from '../contact';
import { SIGNATURE_DEFAULTS, SignatureOverlay, SignatureState, type SignatureHost, type SigUnit } from '../signatureFeel';

const D2 = contentFor({ signatures: 2 });

interface Stub {
  host: SignatureHost;
  art: FakeArtProvider;
  units: Map<number, SigUnit>;
  setTick(t: number): void;
  reduce: boolean;
}

function stub(): Stub {
  const art = new FakeArtProvider();
  const units = new Map<number, SigUnit>();
  const layers = { ground: new Container(), bars: new Container(), vfx: new Container() };
  let tick = 0;
  const s: Stub = {
    art,
    units,
    reduce: false,
    setTick: (t) => (tick = t),
    host: {
      unit: (id) => units.get(id),
      units: () => units.values(),
      art,
      layers,
      scale: () => 1,
      near: () => true,
      motion: () => ({ lite: false, reduce: s.reduce }),
      teamColor: () => 0x3366ff,
      tick: () => tick,
      alpha: () => 0,
      barTop: (u) => u.y - 80,
      barWidth: () => 30,
      emitOn: () => {},
    },
  };
  return s;
}

function unit(id: number, side: Side, def: UnitDef | undefined, x: number, y = 0): SigUnit {
  const view = { root: new Container(), play: () => {}, update: () => {} } as unknown as UnitView;
  return { id, side, def, x, drawX: x, y, sizeLu: 60, air: false, dying: false, view };
}

function overlay(s: Stub, state = new SignatureState()): { o: SignatureOverlay; state: SignatureState } {
  return { o: new SignatureOverlay(s.host, state, { ...SIGNATURE_DEFAULTS, drop2: { ...SIGNATURE_DEFAULTS.drop2 } }), state };
}

/** A few staging frames of `ms` each (the staging eases the drawn shifts in game time). */
function stageFor(o: SignatureOverlay, ms: number, duels: { a: number; b: number }[] = []): void {
  for (let t = 0; t < ms; t += 20) o.stage(new Map(), duels, 20);
}

describe('DROP2-FIX: a Backstep squad stands in echelon (art review S3-1)', () => {
  it('three skirmishers of one squad stand apart along the lane by their depth, front rows ahead', () => {
    const s = stub();
    const def = D2.units['voltigeurs'];
    expect(def?.abilities.some((a) => a.kind === 'backstep')).toBe(true);
    s.units.set(4, unit(4, 0, def, 500, -24));
    s.units.set(5, unit(5, 0, def, 500, 0));
    s.units.set(6, unit(6, 0, def, 500, 24));
    const { o } = overlay(s);
    stageFor(o, 2000);
    const [back, mid, front] = [o.gatherOf(4), o.gatherOf(5), o.gatherOf(6)];
    expect(back).toBeLessThan(mid);
    expect(mid).toBeLessThan(front);
    // side 0 faces +x: the front row is drawn ahead toward the enemy, at most `backstepSpreadLu`
    expect(front).toBeGreaterThan(10);
    expect(Math.max(Math.abs(back), Math.abs(front))).toBeLessThanOrEqual(SIGNATURE_DEFAULTS.drop2.backstepSpreadLu + 1e-6);
    // the enemy's squad mirrors it
    s.units.clear();
    s.units.set(7, unit(7, 1, def, 900, -24));
    s.units.set(8, unit(8, 1, def, 900, 0));
    s.units.set(9, unit(9, 1, def, 900, 24));
    stageFor(o, 2000);
    expect(o.gatherOf(9)).toBeLessThan(-10);
    expect(o.gatherOf(4)).toBe(0);
  });

  it("cards without Backstep (and drop 0's Voltigeurs) never move", () => {
    const s = stub();
    // drop 0 by name: once drop 2 is live, the live Voltigeurs have Backstep
    const d0 = contentFor({ signatures: 0 });
    s.units.set(1, unit(1, 0, d0.units['voltigeurs'], 500, -24));
    s.units.set(2, unit(2, 0, d0.units['voltigeurs'], 500, 24));
    s.units.set(3, unit(3, 0, D2.units['fusilier'], 520, 24));
    const { o } = overlay(s);
    stageFor(o, 1000);
    expect([o.gatherOf(1), o.gatherOf(2), o.gatherOf(3)]).toEqual([0, 0, 0]);
  });

  it('a backstep lands with a puff of ochre dust where the hop ends', () => {
    const s = stub();
    const def = D2.units['voltigeurs'];
    s.units.set(4, unit(4, 0, def, 500));
    const { o, state } = overlay(s);
    state.backstep(4);
    o.update(16);
    const landed = (puff: boolean): number =>
      s.art.calls.filter((c) => c.method === 'createEffect' && c.args[0] === 'fx.backstep_dust' && (c.args[1] as Record<string, number>)['land'] === 1 && ((c.args[1] as Record<string, number>)['puff'] === 1) === puff).length;
    expect(landed(false) + landed(true)).toBe(0);
    for (let t = 0; t < 400; t += 20) o.update(20);
    // signature-polish (review N10): the skid on the ground and the puff over the bodies, once each
    expect(landed(false)).toBe(1);
    expect(landed(true)).toBe(1);
    o.destroy();
  });
});

describe('DROP2-FIX: a tunneler surfaces in front of the gate (art review S2-3)', () => {
  it('is drawn surfacePushLu toward the lane for the warning, its cracks stand there, and it eases back once up', () => {
    const s = stub();
    const def = D2.units['sapper'];
    // the enemy's Sapper (side 1) comes up 40 lu in front of your gate at x 0: toward the lane is +x
    s.units.set(4, unit(4, 1, def, 40));
    const { o, state } = overlay(s);
    state.tunnel(4, 'surfacing', 0);
    stageFor(o, 100);
    const push = SIGNATURE_DEFAULTS.drop2.surfacePushLu;
    expect(o.gatherOf(4)).toBeCloseTo(push, 5);
    o.update(16);
    const crack = s.host.layers.ground.children.find((c) => c.label === 'fx.surface_crack');
    expect(crack?.x).toBeCloseTo(40 + push, 5);
    state.tunnel(4, 'up', 30);
    s.setTick(30);
    stageFor(o, 600);
    expect(Math.abs(o.gatherOf(4))).toBeLessThan(0.5);
    o.destroy();
  });

  it('a one-sided melee on it (the staging, not a hand-made duel) pulls it back before the blow lands', () => {
    // review round 1, F1: a surfacing Sapper does not swing, so the Riveter hitting it is never a mutual pair; the
    // contact staging still marks both engaged, and that set is what pulls it home
    const s = stub();
    s.units.set(4, unit(4, 1, D2.units['sapper'], 56));
    s.units.set(5, unit(5, 0, D2.units['riveter'], 20));
    const { o, state } = overlay(s);
    state.tunnel(4, 'surfacing', 1079);
    s.setTick(1079);
    const club: Reach = { tipLu: 64, lungeLu: 13, frontLu: 20, backLu: 18, torsoFrontLu: 15 };
    const sapper: StageUnit = { id: 4, side: 1, x: 56, air: false, sizeLu: 24, target: null, reach: null, body: null };
    const riveter: StageUnit = { id: 5, side: 0, x: 20, air: false, sizeLu: 24, target: null, reach: club, body: null };
    const frame = (ms: number): void => {
      for (let t = 0; t < ms; t += 20) {
        const r = stageUnits([riveter, sapper]);
        o.stage(r.row, r.pairs, 20, r.engaged);
      }
    };
    frame(200);
    expect(o.gatherOf(4)).toBeGreaterThan(40);
    // the Riveter starts its swing at 1099 and hits 8 ticks (400 ms) later
    s.setTick(1099);
    riveter.target = 4;
    const r = stageUnits([riveter, sapper]);
    expect(r.pairs).toEqual([]);
    expect(r.engaged.has(4)).toBe(true);
    // home before the impact tick (frames up to 380 ms of the 400 ms wind-up)
    frame(380);
    expect(Math.abs(o.gatherOf(4))).toBeLessThan(0.5);
    o.update(16);
    const crack = s.host.layers.ground.children.find((c) => c.label === 'fx.surface_crack');
    expect(crack?.x).toBeCloseTo(56 + o.gatherOf(4), 5);
    o.destroy();
  });

  it('eases home over the last surfaceReturnMs of the warning, so it bursts out where it will fight', () => {
    const s = stub();
    s.units.set(4, unit(4, 1, D2.units['sapper'], 40));
    const { o, state } = overlay(s);
    state.tunnel(4, 'surfacing', 0);
    const tele = D2.units['sapper']?.abilities.find((a) => a.kind === 'tunnel');
    const ms = tele && 'telegraphMs' in tele ? (tele.telegraphMs as number) : 1500;
    const push = SIGNATURE_DEFAULTS.drop2.surfacePushLu;
    s.setTick(Math.floor((ms - 600) / 50));
    stageFor(o, 200);
    expect(o.gatherOf(4)).toBeCloseTo(push, 3);
    s.setTick(Math.floor((ms - 150) / 50));
    stageFor(o, 300);
    expect(o.gatherOf(4)).toBeGreaterThan(push * 0.3);
    expect(o.gatherOf(4)).toBeLessThan(push * 0.7);
    s.setTick(Math.ceil(ms / 50));
    stageFor(o, 400);
    expect(Math.abs(o.gatherOf(4))).toBeLessThan(0.5);
  });
});

describe('DROP2-FIX: a Rampage stack pulses (art review S3-3)', () => {
  it('stretches up to about 110% tall on a new stack, then settles at its grown size', () => {
    const s = stub();
    const u = unit(1, 0, D2.units['hydra'], 500);
    s.units.set(1, u);
    const { o, state } = overlay(s);
    state.rampaged(1, 1, 0);
    let tallest = 0;
    for (let tick = 0; tick <= 12; tick++) {
      s.setTick(tick);
      o.update(50);
      tallest = Math.max(tallest, u.view.root.scale.y / u.view.root.scale.x);
    }
    const grown = 1 + SIGNATURE_DEFAULTS.drop2.rampageGrowBp / 10000;
    expect(tallest).toBeGreaterThan(1.1);
    expect(tallest).toBeLessThan(1.2);
    expect(u.view.root.scale.x).toBeCloseTo(grown, 5);
    expect(u.view.root.scale.y).toBeCloseTo(grown, 5);
    // Reduce motion: no pulse, the growth alone
    s.reduce = true;
    state.rampaged(1, 2, 20);
    s.setTick(22);
    o.update(50);
    expect(u.view.root.scale.y).toBeCloseTo(u.view.root.scale.x, 5);
    o.destroy();
  });
});

describe('DROP2-FIX round 1: the Focus heat reads between hits (review F2)', () => {
  const art = createArtProvider({ warn: () => {}, dpr: 1 });
  const shown = (c: Container): number => {
    let n = 0;
    for (const ch of c.children) {
      if (ch instanceof Sprite) n += ch.visible && ch.alpha > 0.05 ? 1 : 0;
      else if (ch instanceof Container) n += shown(ch);
    }
    return n;
  };

  it('keeps the bit, the hand glow and the stack pip up for the whole swing interval after a bite', () => {
    const e = art.createEffect('fx.focus_heat', { step: 3, dir: 1, durationMs: 400 });
    e.playAt({ x: 100, y: -30 }, { step: 3, dir: 1, durationMs: 400 });
    for (let t = 0; t < 400 + 1100; t += 20) e.update(20);
    // 1.1 s after the bite (the Driller swings every 1.2 s): still drawn
    expect(e.done).toBe(false);
    expect(shown(e.root)).toBeGreaterThanOrEqual(3);
    for (let t = 0; t < 2000 && !e.done; t += 20) e.update(20);
    expect(e.done).toBe(true);
    e.destroy();
  });

  it('a new wind-up on the same bite takes over: the last heat cools out at once', () => {
    const a = art.createEffect('fx.focus_heat', { step: 2, dir: 1, durationMs: 400 });
    a.playAt({ x: 100, y: -30 }, { step: 2, dir: 1, durationMs: 400 });
    for (let t = 0; t < 800; t += 20) a.update(20);
    expect(shown(a.root)).toBeGreaterThan(0);
    const b = art.createEffect('fx.focus_heat', { step: 3, dir: 1, durationMs: 400 });
    b.playAt({ x: 102, y: -30 }, { step: 3, dir: 1, durationMs: 400 });
    // a far heat (another Driller's) is left alone
    const c = art.createEffect('fx.focus_heat', { step: 2, dir: 1, durationMs: 400 });
    c.playAt({ x: 600, y: -30 }, { step: 2, dir: 1, durationMs: 400 });
    for (let t = 0; t < 200; t += 20) {
      b.update(20);
      c.update(20);
      a.update(20);
    }
    expect(shown(a.root)).toBe(0);
    expect(shown(b.root)).toBeGreaterThan(0);
    expect(shown(c.root)).toBeGreaterThan(0);
    for (const e of [a, b, c]) e.destroy();
  });
});
