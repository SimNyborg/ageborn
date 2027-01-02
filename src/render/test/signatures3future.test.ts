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
