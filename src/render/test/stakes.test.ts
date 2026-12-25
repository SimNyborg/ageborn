/**
 * Show the stakes (queue item 58 change 2): the view's rules over the real sim and content. The Siege verdict must
 * be the sim's own (`observe().escalation.crumbling` while the rope runs), the bands follow the content numbers,
 * and the overlay places, cross-fades and removes its decals without touching anything else.
 */
import type { AgeId, CardId, Command, Loadout, MatchConfig, SideConfig, SimState, TimedCommand } from '@/contracts';
import { content } from '@/content';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { createSim } from '@/sim';
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { ageOrder } from '../hudModel';
import { gateX, LANE_LU } from '../layout';
import { bandOf, LAST_STAND_WARN_BP, ropeStartMs, SIEGE_CALL_MS, SIEGE_CRACK_MS, siegeCrack, siegeOf, stakesOf, type StakesSiege } from '../stakes';
import { StakesOverlay } from '../stakesView';

const AGES: AgeId[] = Object.values(content.ages)
  .sort((a, b) => a.index - b.index)
  .map((a) => a.id);

function plan(age: AgeId): Loadout {
  const units = Object.values(content.units).filter((u) => u.age === age && !u.hidden);
  const pick = (f: (u: (typeof units)[number]) => boolean): CardId | null => units.find(f)?.id ?? null;
  return {
    units: [pick((u) => u.group === 'infantry'), pick((u) => u.group === 'ranged'), pick((u) => u.group === 'heavy'), null, null],
    turrets: [null, null],
    powers: { home: null, field: null },
  };
}

function side(label: string, isBot: boolean): SideConfig {
  const levels: Record<CardId, number> = {};
  for (const id of Object.keys(content.units)) levels[id] = 5;
  const loadouts: Partial<Record<AgeId, Loadout>> = {};
  for (const a of AGES) loadouts[a] = plan(a);
  return { label, isBot, loadouts, levels, skins: {} };
}

/** Two even trainers that never evolve: the war stays even and runs into the Siege rope. */
function orders(sim: ReturnType<typeof createSim>, s: 0 | 1, turn: number): Command[] {
  const me = sim.state.sides[s];
  const lo = sim.config.sides[s].loadouts[ageOrder(sim.config)[me.ageIndex] ?? 'stone'];
  if (me.queue.length >= 2 || !lo) return [];
  const slot = (turn + s) % 3;
  return lo.units[slot] ? [{ t: 'train', side: s, slot: slot as 0 | 1 | 2 }] : [];
}

function runShort(seed: number, each: (sim: ReturnType<typeof createSim>) => void): ReturnType<typeof createSim> {
  const cfg: MatchConfig = { seed, format: 'short', content, sides: [side('Player', false), side('AI Test', true)] };
  const sim = createSim(cfg);
  const seq: [number, number] = [0, 0];
  let turn = 0;
  for (let i = 0; i < 20_000 && !sim.state.outcome; i++) {
    const cmds: TimedCommand[] = [];
    if (sim.state.tick % 10 === 0) {
      turn++;
      for (const s of [0, 1] as const) for (const c of orders(sim, s, turn)) cmds.push({ ...c, tick: sim.state.tick + 1, seq: ++seq[s] });
    }
    sim.step(cmds);
    each(sim);
  }
  return sim;
}

describe('stakes rules (render/stakes.ts)', () => {
  it('reads the Siege rope start from the format (Short War: 6:30) and has none without a Final Bell', () => {
    expect(ropeStartMs({ content, format: 'short' })).toBe(390_000);
    for (const [id, f] of Object.entries(content.formats)) {
      const start = ropeStartMs({ content, format: id });
      if (f.finalBellMs === null || f.siegeMs === null) expect(start, id).toBeNull();
    }
  });

  it("names the rope's verdict exactly as the sim does, every tick it runs (two real Short Wars)", () => {
    for (const seed of [3, 17]) {
      let checked = 0;
      let window = 0;
      const start = ropeStartMs({ content, format: 'short' })!;
      runShort(seed, (sim) => {
        const st = sim.state;
        const s = siegeOf(st, sim.config);
        const inMs = start - st.tick * 50;
        if (st.phase === 'ended') return;
        if (inMs > SIEGE_CALL_MS) {
          expect(s).toBeNull();
          return;
        }
        expect(s).not.toBeNull();
        expect(s!.inMs).toBe(inMs);
        window++;
        const crumbling = sim.observe(0).escalation?.crumbling ?? [false, false];
        if (inMs <= 0) {
          expect(s!.wouldCrumble, `seed ${seed} tick ${st.tick}`).toEqual(crumbling);
          checked++;
        }
      });
      // the match got into the rope and ran it a while (an even war: the rope ends it, or the bell)
      expect(window, `seed ${seed}`).toBeGreaterThan(SIEGE_CALL_MS / 50 - 1);
      expect(checked, `seed ${seed}`).toBeGreaterThan(20);
    }
  });

  it('shows the Last Stand band from 10 points above its threshold, solid once armed, and none when the base is gone', () => {
    const sim = createSim({ seed: 1, format: 'short', content, sides: [side('A', false), side('B', true)] });
    sim.step([]);
    const ls = content.economy.lastStand;
    const at = (bp: number, state: SimState['sides'][number]['lastStand'], phase: SimState['phase'] = 'regulation') => {
      const st = structuredClone(sim.state) as SimState;
      st.phase = phase;
      const s = st.sides[1];
      s.baseHp = Math.floor((s.baseMaxHp * bp) / 10000);
      s.lastStand = state;
      return bandOf(st, sim.config, 1);
    };
    expect(at(ls.thresholdBp + LAST_STAND_WARN_BP + 100, 'locked')).toBeNull();
    expect(at(ls.thresholdBp + LAST_STAND_WARN_BP, 'locked')).toEqual({ side: 1, kind: 'lastStand', stage: 'warn', lengthLu: ls.radius });
    expect(at(ls.thresholdBp, 'armed')?.stage).toBe('armed');
    expect(at(ls.autoBp, 'charging')?.stage).toBe('charging');
    // used: the falling gate takes over from Overdrive on, nothing before
    expect(at(800, 'used')).toBeNull();
    expect(at(800, 'used', 'overdrive')).toEqual({ side: 1, kind: 'gateFall', stage: 'on', lengthLu: content.economy.gateFall!.lu });
    expect(at(0, 'locked')).toBeNull();
    expect(at(5000, 'locked', 'ended')).toBeNull();
    // full bases in Overdrive: both gates show the falling gate
    const st = structuredClone(sim.state) as SimState;
    st.phase = 'overdrive';
    expect(stakesOf(st, sim.config).bands.map((b) => b.kind)).toEqual(['gateFall', 'gateFall']);
  });

  it('cracks your HP bar only in the last 10 s and only when the rope would take you alone', () => {
    const base: StakesSiege = { inMs: SIEGE_CRACK_MS, fronts: [null, null], wouldCrumble: [true, false], midX: LANE_LU / 2, deadBandLu: 40 };
    expect(siegeCrack(base, 0)).toBe(true);
    expect(siegeCrack(base, 1)).toBe(false);
    expect(siegeCrack({ ...base, inMs: SIEGE_CRACK_MS + 50 }, 0)).toBe(false);
    expect(siegeCrack({ ...base, wouldCrumble: [true, true] }, 0)).toBe(false);
    expect(siegeCrack({ ...base, inMs: -5000 }, 0)).toBe(true);
    expect(siegeCrack(null, 0)).toBe(false);
  });
});

describe('StakesOverlay (render/stakesView.ts)', () => {
  function setup(): { art: FakeArtProvider; ground: Container; overlay: StakesOverlay; sim: ReturnType<typeof createSim> } {
    const art = new FakeArtProvider();
    const ground = new Container();
    ground.addChild(new Container());
    const overlay = new StakesOverlay({ art, ground, mySide: 0, reduce: () => false, lite: () => false });
    const sim = createSim({ seed: 2, format: 'short', content, sides: [side('A', false), side('B', true)] });
    sim.step([]);
    return { art, ground, overlay, sim };
  }
  const ids = (art: FakeArtProvider): string[] => art.calls.filter((c) => c.method === 'createEffect').map((c) => c.args[0] as string);

  it('draws nothing in a calm early battle', () => {
    const { art, ground, overlay, sim } = setup();
    overlay.update(sim.state, sim.config, 16);
    expect(ids(art)).toEqual([]);
    expect(ground.children.length).toBe(1);
    expect(overlay.snapshot()).toEqual({ siege: null, foeLastStand: null, foeReach: null, blast: null });
  });

  it('puts their band under everything at their gate, cross-fades a stage change and lets the old decal go', () => {
    const { art, ground, overlay, sim } = setup();
    const st = structuredClone(sim.state) as SimState;
    st.sides[1].baseHp = Math.floor(st.sides[1].baseMaxHp * 0.3);
    overlay.update(st, sim.config, 16);
    expect(ids(art)).toEqual(['fx.band_last_stand']);
    const warn = ground.children[0]!;
    expect(warn.x).toBe(gateX(1));
    expect(overlay.snapshot().foeLastStand).toBe('warn');
    expect(overlay.snapshot().foeReach).toEqual({ from: gateX(1), to: gateX(1) - content.economy.lastStand.radius, edgeP: gateX(1) - content.economy.lastStand.radius });
    for (let i = 0; i < 30; i++) overlay.update(st, sim.config, 16);
    expect(warn.alpha).toBe(1);
    st.sides[1].lastStand = 'armed';
    overlay.update(st, sim.config, 16);
    expect(ids(art)).toEqual(['fx.band_last_stand', 'fx.band_last_stand']);
    expect(ground.children.length).toBe(3);
    for (let i = 0; i < 40; i++) overlay.update(st, sim.config, 16);
    // the warning faded out and was removed; the armed band is in
    expect(ground.children.length).toBe(2);
    expect(ground.children.includes(warn)).toBe(false);
    expect(overlay.snapshot().foeLastStand).toBe('armed');
  });

  it('notes a blast (charging → used) once, with the caption inside the reach of that gate', () => {
    const { overlay, sim } = setup();
    const st = structuredClone(sim.state) as SimState;
    st.sides[1].baseHp = Math.floor(st.sides[1].baseMaxHp * 0.1);
    st.sides[1].lastStand = 'charging';
    overlay.update(st, sim.config, 16);
    expect(overlay.snapshot().blast).toBeNull();
    st.sides[1].lastStand = 'used';
    overlay.update(st, sim.config, 16);
    const b = overlay.snapshot().blast!;
    expect(b.side).toBe(1);
    expect(b.p).toBeGreaterThan(LANE_LU - content.economy.lastStand.radius);
    overlay.update(st, sim.config, 16);
    expect(overlay.snapshot().blast!.seq).toBe(b.seq);
  });

  it('draws the rope line and fronts in the Siege window, and takes everything away on destroy', () => {
    const { art, ground, overlay } = setup();
    // a fresh sim stepped to 20 s before the rope, with troops of both sides on the lane
    const s2 = createSim({ seed: 9, format: 'short', content, sides: [side('A', false), side('B', true)] });
    const seq: [number, number] = [0, 0];
    let turn = 0;
    const start = ropeStartMs({ content, format: 'short' })! / 50;
    while (s2.state.tick < start - 400 && !s2.state.outcome) {
      const cmds: TimedCommand[] = [];
      if (s2.state.tick % 10 === 0) {
        turn++;
        for (const s of [0, 1] as const) for (const c of orders(s2, s, turn)) cmds.push({ ...c, tick: s2.state.tick + 1, seq: ++seq[s] });
      }
      s2.step(cmds);
    }
    expect(s2.state.outcome).toBeNull();
    overlay.update(s2.state, s2.config, 16);
    const made = ids(art);
    expect(made).toContain('fx.siege_line');
    expect(made.filter((i) => i === 'fx.band_gate_fall').length).toBeLessThanOrEqual(2);
    const snap = overlay.snapshot().siege!;
    expect(snap.inMs).toBe(400 * 50);
    expect(typeof snap.meCrumbles).toBe('boolean');
    overlay.destroy();
    expect(ground.children.length).toBe(1);
    overlay.update(s2.state, s2.config, 16);
    expect(ground.children.length).toBe(1);
  });
});
