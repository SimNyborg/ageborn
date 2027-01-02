/**
 * Drop 3's tells on the real sim with the real cards (`contentFor({ signatures: 3 })`, the sigfx page's real scenes;
 * track VIEW-3 round 7): each scene plays the tell it is there to show, on the body it belongs to, and the release
 * switch: the same rules (an Overrun, a heal) on live and drop-2 content keep their own effects.
 */
import type { CompiledContent, SimEvent } from '@/contracts';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { content as live } from '@/content';
import { contentFor } from '@/content/drops';
import { mulberry32 } from '@/core';
import { RealRun, type RealScene } from '@/dev/sigfx/real';
import { REAL_SCENES_3 } from '@/dev/sigfx/scenes3';
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { BattleView } from '../battleView';
import { EventMapper, type UnitInfo } from '../eventMapper';
import type { LabelFactory } from '../feel/numbers';
import { defaultFeelConfig } from '../feelConfig';
import type { ViewAction } from '../types';

const C3 = contentFor({ signatures: 3 }) as CompiledContent;
const C2 = contentFor({ signatures: 2 }) as CompiledContent;
const labels: LabelFactory = () => {
  const root = new Container();
  return { root, setText: (s) => (root.label = s), setStyle: () => {} };
};

/** The scene's cards by id, and each tick's events with the actions they map to. */
function mapped(scene: RealScene, c: CompiledContent, ticks: number): { tick: number; events: readonly SimEvent[]; out: ViewAction[]; card: (id: number) => string | undefined }[] {
  const run = new RealRun(scene, c);
  const m = new EventMapper({ content: c, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
  const cards = new Map<number, string>();
  const units = new Map<number, UnitInfo>();
  const read = (s: RealRun['sim']['state']): void => {
    for (const u of s.units) {
      cards.set(u.id, u.card);
      units.set(u.id, { side: u.side, card: u.card, x: u.x / 1000 });
    }
  };
  const rows: ReturnType<typeof mapped> = [];
  read(run.sim.state);
  while (!run.done && run.sim.state.tick < ticks) {
    const events = run.step();
    read(run.sim.state);
    m.tick = run.sim.state.tick;
    rows.push({ tick: m.tick, events, out: m.map([...events], (id) => units.get(id), () => units), card: (id) => cards.get(id) });
  }
  return rows;
}

const scene = (id: string): RealScene => REAL_SCENES_3[id] as RealScene;
type DrawnUnit = ReturnType<FakeArtProvider['createUnit']>;
type Fx = Extract<ViewAction, { a: 'fx' }>;
const fxOf = (out: readonly ViewAction[], id: string): Fx[] => out.filter((a): a is Fx => a.a === 'fx' && a.effectId === id);
const allFx = (rows: ReturnType<typeof mapped>, id: string): Fx[] => rows.flatMap((r) => fxOf(r.out, id));

/** Plays a scene in the battle view; `each` sees the drawn units after every tick. */
function played(s: RealScene, c: CompiledContent, ticks: number, each: (tick: number, view: (id: number) => DrawnUnit | undefined, events: readonly SimEvent[]) => void): void {
  const run = new RealRun(s, c);
  const view = new BattleView({ sim: run.sim, art: new FakeArtProvider(), audio: new FakeAudio(), labelFactory: labels, settings: { graphics: 'high' } });
  view.resize(844, 390);
  const units = (view as unknown as { units: Map<number, { view: DrawnUnit }> }).units;
  while (!run.done && run.sim.state.tick < ticks) {
    const evs = run.step();
    view.onEvents([...evs]);
    for (let i = 0; i < 3; i++) view.render(i / 3, 50 / 3);
    each(run.sim.state.tick, (id) => units.get(id)?.view, evs);
  }
  view.destroy();
}

/** Plays a scene in the battle view; `each` sees the world's tree and the sim's state after every tick. */
function watch(s: RealScene, c: CompiledContent, ticks: number, each: (tick: number, root: Container, sim: RealRun['sim']['state']) => void, art = new FakeArtProvider()): void {
  const run = new RealRun(s, c);
  const view = new BattleView({ sim: run.sim, art, audio: new FakeAudio(), labelFactory: labels, settings: { graphics: 'high' } });
  view.resize(844, 390);
  while (!run.done && run.sim.state.tick < ticks) {
    view.onEvents([...run.step()]);
    for (let i = 0; i < 3; i++) view.render(i / 3, 50 / 3);
    each(run.sim.state.tick, view.root, run.sim.state);
  }
  view.destroy();
}

describe('drop 3 on the real sim: the heal variants', () => {
  it.each([
    ['r.repair', 'mech', 0],
    ['r.mend', 'bio', 1],
  ] as const)('%s: only %s bodies show the healer at work, at most once a second each', (id, tag, bio) => {
    const rows = mapped(scene(id), C3, 300);
    const last = new Map<number, number>();
    let n = 0;
    for (const r of rows) {
      for (const f of fxOf(r.out, 'fx.mend')) {
        n++;
        if (f.at.k !== 'unit') throw new Error('on a unit');
        expect(f.at.part).toBe('hit');
        expect(f.opts?.['bio']).toBe(bio);
        expect(C3.units[r.card(f.at.id) as string]?.tags).toContain(tag);
        expect(r.tick - (last.get(f.at.id) ?? -99)).toBeGreaterThanOrEqual(20);
        last.set(f.at.id, r.tick);
      }
    }
    expect(n).toBeGreaterThan(1);
    expect(allFx(rows, 'fx.heal_glyph')).toEqual([]);
  });

  it('a healer without tags keeps the plain glyph', () => {
    const rows = mapped({ title: '', format: 'w1.modern', placements: [[0, 0, 'rifleman', 900], [0, 0, 'combat_medic', 840], [0, 1, 'rifleman', 1000]], ticks: 300 }, C3, 300);
    expect(allFx(rows, 'fx.heal_glyph').length).toBeGreaterThan(0);
    expect(allFx(rows, 'fx.mend')).toEqual([]);
  });
});

describe('drop 3 on the real sim: the machine Overruns', () => {
  it.each([
    ['r.board', 1],
    ['r.dozer', 0],
  ] as const)('%s: every trample is the rig\'s own kick, never a hoof-print', (id, rig) => {
    const rows = mapped(scene(id), C3, 300);
    const tramples = rows.flatMap((r) => r.events).filter((e) => e.e === 'trampled');
    expect(tramples.length).toBeGreaterThan(2);
    const kicks = allFx(rows, 'fx.overrun_kick');
    expect(kicks).toHaveLength(tramples.length);
    for (const k of kicks) expect(k.opts?.['rig']).toBe(rig);
    expect(allFx(rows, 'fx.trample')).toEqual([]);
  });

  it("the Mammoth's feet stay drop 2's, in drop 2 and in drop 3", () => {
    const s: RealScene = { title: '', format: 'w1.stone', placements: [[0, 0, 'mammoth_matriarch', 900], [0, 1, 'pebbler', 1000], [0, 1, 'pebbler', 980]], ticks: 200 };
    for (const c of [C2, C3]) {
      const rows = mapped(s, c, 200);
      expect(allFx(rows, 'fx.trample').length).toBeGreaterThan(0);
      expect(allFx(rows, 'fx.overrun_kick')).toEqual([]);
    }
  });

  it('the Board Bandit passes in front of everyone he runs down, and not after', () => {
    let by = 0;
    let first = 0;
    let after: number | null = null;
    played(scene('r.board'), C3, 110, (tick, v, evs) => {
      for (const e of evs) {
        if (e.e !== 'trampled') continue;
        by = e.by;
        first ||= tick;
        expect(v(e.by)?.root.zIndex as number, `tick ${tick}`).toBeGreaterThan(v(e.id)?.root.zIndex as number);
        // in front of the whole ground row, not only his victim
        expect(v(e.by)?.root.zIndex as number).toBeGreaterThan((60 * 16 - 40 * 16 + 4096) * 1000);
      }
      if (tick === 100) after = v(by)?.root.zIndex ?? null;
    });
    expect(first).toBeGreaterThan(0);
    expect(after).not.toBeNull();
    expect(after as unknown as number).toBeLessThan((30 * 16 + 4096) * 1000);
  });

  it('two Board Bandits stop at each other: neither runs the other down', () => {
    const rows = mapped(scene('r.board'), C3, 300);
    for (const r of rows) for (const e of r.events) if (e.e === 'trampled') expect(r.card(e.id)).not.toBe('void_skimmer');
  });
});

describe('the release switch on the same rules', () => {
  it('live and drop-2 content never map to the round-7 tells', () => {
    const heal: RealScene = { title: '', format: 'w1.future', placements: [[0, 0, 'walker_mech', 900], [0, 0, 'repair_drone', 820], [0, 1, 'photon_knight', 1000]], ticks: 200 };
    for (const c of [live as CompiledContent, C2]) {
      const rows = mapped(heal, c, 200);
      expect(allFx(rows, 'fx.heal_glyph').length).toBeGreaterThan(0);
      expect(allFx(rows, 'fx.mend')).toEqual([]);
      expect(allFx(rows, 'fx.overrun_kick')).toEqual([]);
    }
  });
});

describe('drop 3 on the real sim: the strafe starts on the enemy', () => {
  it("r.strafe: the sweep starts at the nearest enemy's near edge, past the Strafer's own front troop", () => {
    const s = scene('r.strafe');
    const run = new RealRun(s, C3);
    const m = new EventMapper({ content: C3, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
    let n = 0;
    while (!run.done && run.sim.state.tick < 200) {
      const events = run.step();
      const units = new Map(run.sim.state.units.map((u) => [u.id, { side: u.side, card: u.card, x: u.x / 1000 }] as const));
      m.tick = run.sim.state.tick;
      for (const f of fxOf(m.map([...events], (id) => units.get(id), () => units), 'fx.strafe_stitch')) {
        n++;
        if (f.at.k !== 'world') throw new Error('in the world');
        const dir = f.opts?.['dir'] as number;
        const from = f.at.x + (f.opts?.['fromLu'] as number) * dir;
        for (const u of units.values()) {
          if (C3.units[u.card]?.tags.includes('air')) continue;
          const half = C3.economy.sizes[(C3.units[u.card] as { size: 'small' }).size];
          const own = (u.side === 0 ? 1 : -1) === dir;
          // every own troop stands behind the first bolt; no enemy stands before it
          if (own) expect((from - u.x) * dir, u.card).toBeGreaterThanOrEqual(half - 1);
          else expect((u.x - from) * dir, u.card).toBeGreaterThanOrEqual(-1);
        }
      }
    }
    expect(n).toBeGreaterThan(0);
  });

  const strike = (units: readonly [number, UnitInfo][], dir: 0 | 1 = 0): Fx => {
    const m = new EventMapper({ content: C3, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
    const all = new Map<number, UnitInfo>([[1, { side: dir, card: 'star_fighter', x: 900 }], ...units]);
    const ev = { e: 'dive', tick: 50, id: 1, phase: 'strike', shape: 'strafe', x: 1_000_000, halfLu: 60, impactTick: 50 } as unknown as SimEvent;
    return fxOf(m.map([ev], (id) => all.get(id), () => all), 'fx.strafe_stitch')[0] as Fx;
  };
  const size = C3.economy.sizes[(C3.units['photon_knight'] as { size: 'small' }).size];

  it('never lands on the own front troop, even where the two touch; with nobody there it rakes the whole strip', () => {
    expect(strike([[2, { side: 1, card: 'photon_knight', x: 1010 }]]).opts?.['fromLu']).toBe(10 - size);
    // the own troop in the enemy's arms: the first bolt lands past its front edge
    expect(strike([[2, { side: 1, card: 'photon_knight', x: 1010 }], [3, { side: 0, card: 'photon_knight', x: 1000 }]]).opts?.['fromLu']).toBe(size);
    // mirrored for the other side
    expect(strike([[2, { side: 0, card: 'photon_knight', x: 990 }]], 1).opts).toEqual({ halfLu: 60, dir: -1, fromLu: 10 - size });
    expect(strike([]).opts).toEqual({ halfLu: 60, dir: 1 });
  });
});

describe('drop 3 on the real sim: a rig rides in front until it is clear of everyone it ran down', () => {
  it('the Bulldozer is over each of its victims for the whole ride', () => {
    const over = new Set<number>();
    let by = 0;
    let checked = 0;
    played(scene('r.dozer'), C3, 123, (tick, v, evs) => {
      for (const e of evs) {
        if (e.e !== 'trampled') continue;
        by = e.by;
        over.add(e.id);
      }
      const d = v(by);
      if (!d) return;
      for (const id of over) {
        const u = v(id);
        if (!u || Math.abs(u.root.x - d.root.x) > 20) continue;
        checked++;
        expect(d.root.zIndex, `tick ${tick}, over ${id}`).toBeGreaterThan(u.root.zIndex);
      }
    });
    expect(over.size).toBeGreaterThan(1);
    expect(checked).toBeGreaterThan(20);
  });
});

describe('drop 3 on the real sim: the second batch', () => {
  it('a Crystal Guard bursts as a geode, never as a fireball', () => {
    const rows = mapped(scene('r.geode'), C3, 300);
    const blasts = rows.flatMap((r) => r.events).filter((e) => e.e === 'abilityUsed' && e.ability === 'onDeathExplode');
    expect(blasts.length).toBeGreaterThan(0);
    const fx = allFx(rows, 'fx.geode_burst');
    expect(fx).toHaveLength(blasts.length);
    for (const f of fx) expect(f.opts?.['radius']).toBe(60);
  });

  it("the Sky Hermit's pulse is its halo and the ground's glow: no clock, no reticle", () => {
    const rows = mapped(scene('r.pulse'), C3, 60);
    expect(allFx(rows, 'fx.pulse_ring')[0]?.opts?.['radius']).toBe(120);
    expect(allFx(rows, 'fx.time_ripple')).toEqual([]);
    expect(allFx(rows, 'fx.mark_reticle')).toEqual([]);
  });

  it("a Can Opener's first hit pulls a can's ring his way, once per pull; no other hook does", () => {
    const rows = mapped(scene('r.ring'), C3, 300);
    const pulls = allFx(rows, 'fx.ring_pull');
    expect(pulls.length).toBeGreaterThan(0);
    // side 0's hook pulls toward -x
    expect(pulls[0]?.opts?.['dir']).toBe(-1);
    const gunner = mapped({ title: '', format: 'w1.industrial', placements: [[0, 0, 'harpoon_gunner', 700], [0, 1, 'rifleman', 900]], ticks: 200 }, C3, 200);
    expect(gunner.flatMap((r) => r.events).some((e) => e.e === 'knockback')).toBe(true);
    expect(allFx(gunner, 'fx.ring_pull')).toEqual([]);
  });

  it('only the high explosive shell blasts through the troop it staggers', () => {
    const rows = mapped(scene('r.shell'), C3, 300);
    const staggers = rows.flatMap((r) => r.out).filter((a) => a.a === 'unitStagger');
    expect(staggers.length).toBeGreaterThan(1);
    expect(allFx(rows, 'fx.stagger_splash')).toHaveLength(staggers.length);
  });

  it("the Star Mortar's three stars land in a row, each where and when the sim lands it", () => {
    const rows = mapped(scene('r.stars'), C3, 200);
    const first = rows.find((r) => fxOf(r.out, 'fx.star_land').length > 0);
    const stars = fxOf(first?.out ?? [], 'fx.star_land');
    const shots = (first?.events ?? []).flatMap((e) => (e.e === 'projectileFired' ? [e] : []));
    expect(stars).toHaveLength(3);
    const xs = stars.map((s) => (s.at.k === 'world' ? s.at.x : NaN));
    expect((xs[1] as number) - (xs[0] as number)).toBeCloseTo(40, 3);
    expect((xs[2] as number) - (xs[1] as number)).toBeCloseTo(40, 3);
    for (const s of stars) expect(shots.some((e) => e.toX / 1000 === (s.at as { x: number }).x && e.travelTicks * 50 === s.opts?.['delayMs'])).toBe(true);
  });

  it('more than two sprouts at once are drawn smaller, all of them', () => {
    const m = new EventMapper({ content: C3, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
    const units = new Map<number, UnitInfo>([[1, { side: 0, card: 'bio_weaver', x: 800 }], ...[2, 3, 4].map((id) => [id, { side: 0 as const, card: 'photon_knight', x: 800 + id * 10 }] as const)]);
    const heal = (ids: number[], tick: number): Fx[] => {
      m.tick = tick;
      return fxOf(m.map(ids.map((id) => ({ e: 'healed', tick, id, amount: 100 }) as unknown as SimEvent), (id) => units.get(id), () => units), 'fx.mend');
    };
    expect(heal([2, 3], 100).map((f) => f.opts?.['crowd'])).toEqual([undefined, undefined]);
    expect(heal([2, 3, 4], 140).map((f) => f.opts?.['crowd'])).toEqual([1, 1, 1]);
    // the third opens while two are still up
    expect(heal([2, 3], 180).map((f) => f.opts?.['crowd'])).toEqual([undefined, undefined]);
    expect(heal([4], 190).map((f) => f.opts?.['crowd'])).toEqual([1]);
    expect(heal([4], 220).map((f) => f.opts?.['crowd'])).toEqual([undefined]);
  });
});

/** Every root in the view's tree with a label (the fake art labels its views by their id). */
function labelled(root: Container, id: string): Container[] {
  return [...(root.label === id ? [root] : []), ...root.children.flatMap((c) => labelled(c as Container, id))];
}

describe('drop 3 in the view: what the overlay draws for the second batch', () => {
  it('two drones hover over the deck while the carrier lives and are gone when its own two fly on', () => {
    let most = 0;
    let after = -1;
    watch(scene('r.deck'), C3, 124, (tick, root, sim) => {
      const drawn = labelled(root, 'unit.attack_drone').length - sim.units.filter((u) => u.card === 'attack_drone').length;
      if (sim.units.some((u) => u.card === 'drone_carrier')) {
        expect(drawn, `tick ${tick}`).toBe(2);
        most = Math.max(most, drawn);
      } else after = drawn;
    });
    expect(most).toBe(2);
    expect(after).toBe(0);
  });

  it("a Crystal Guard shows one crack per damage stage, and none once it has fallen", () => {
    /** Views that know their damage stage, as the atlas views do. */
    class StagedArt extends FakeArtProvider {
      override createUnit(...a: Parameters<FakeArtProvider['createUnit']>): DrawnUnit {
        const v = super.createUnit(...a);
        // the slab's spot is hidden on this stand-in, the head's is turned: a crack shows only on its spot, turned with it
        Object.assign(v, { artAge: 'cosmic', damageSpot: (id: string) => (id === 'head' ? { x: 4, y: -50, r: 0.3 } : null) });
        Object.defineProperty(v, 'damageStage', { get: () => stageOf((v as unknown as { lastPose: { hpBp: number } | null }).lastPose?.hpBp ?? 10_000) });
        return v;
      }
    }
    const stageOf = (hp: number): number => (hp <= 2500 ? 3 : hp <= 5000 ? 2 : hp <= 7500 ? 1 : 0);
    const seen = new Set<number>();
    const drawn = new Set<number>();
    watch(
      scene('r.geode'),
      C3,
      130,
      (tick, root, sim) => {
        const want = sim.units.filter((u) => u.card === 'crystal_guard').reduce((n, u) => n + stageOf(Math.floor((u.hp * 10_000) / u.maxHp)), 0);
        const cracks = labelled(root, 'fx.geode_cracks').length;
        expect(cracks, `tick ${tick}`).toBe(want);
        seen.add(cracks);
        for (const c of labelled(root, 'fx.geode_cracks')) if (c.visible) drawn.add(Math.round(c.rotation * 10));
      },
      new StagedArt(),
    );
    expect(seen).toEqual(new Set([0, 1, 2, 3]));
    // never at a fixed place beside the body: only the head's two showed, with the spot's own turn
    expect(drawn).toEqual(new Set([3]));
  });

  it("asks for the damage spots of the age that draws a unit, not only its content age (the merged Future's Cosmic units)", () => {
    const asked: string[] = [];
    class SpotArt extends FakeArtProvider {
      damageBundleReady(age: string): Promise<void> | null {
        asked.push(age);
        return null;
      }
      override createUnit(...a: Parameters<FakeArtProvider['createUnit']>): DrawnUnit {
        return Object.assign(super.createUnit(...a), { artAge: a[0].visualId === 'unit.crystal_guard' ? 'cosmic' : null });
      }
    }
    watch(scene('r.geode'), C3, 5, () => {}, new SpotArt());
    expect(asked).toContain('future');
    expect(asked.filter((a) => a === 'cosmic')).toHaveLength(1);
  });

  it("the ground glows under the pulse's troops for the sim's 4 s and no longer", () => {
    const lit: number[] = [];
    watch(scene('r.pulse'), C3, 110, (tick, root, _sim) => {
      if (labelled(root, 'fx.pulse_tint').length > 0) lit.push(tick);
    });
    expect(lit[0]).toBeLessThanOrEqual(5);
    expect(lit[lit.length - 1]).toBeLessThanOrEqual(3 + 80);
  });
});

describe('the release switch on the second batch', () => {
  const NEW = ['fx.geode_burst', 'fx.pulse_ring', 'fx.ring_pull', 'fx.stagger_splash', 'fx.star_land', 'fx.mend'];
  const NEW_LOOPS = ['fx.geode_cracks', 'fx.pulse_tint'];
  it.each(['r.geode', 'r.pulse', 'r.ring', 'r.stars', 'r.deck', 'r.brawl3'])('%s on live and on drop-2 content keeps its own look', (id) => {
    for (const c of [live as CompiledContent, C2]) {
      const rows = mapped(scene(id), c, 260);
      for (const fx of NEW) expect(allFx(rows, fx), fx).toEqual([]);
      watch(scene(id), c, 90, (_t, root, sim) => {
        for (const fx of NEW_LOOPS) expect(labelled(root, fx)).toEqual([]);
        expect(labelled(root, 'unit.attack_drone').length).toBeLessThanOrEqual(sim.units.filter((u) => u.card === 'attack_drone').length + 2);
      });
    }
  });
});
