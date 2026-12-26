/**
 * The drop-2 signature tells (DESIGN A18.17.17; docs/signatures/PLAN-2.md 6.4, track VIEW-2): Burn, Focus, Backstep,
 * Tunnel, Overrun, Rampage and Spotting in the event mapper (each drop-2 event or field maps to its effects, sounds
 * and state) and in the battle view's overlay (the flames, the mound, furrows and cracks, the tumble, the pips); and
 * the release switch: streams without drop-2 events or fields (live and drop 1) play none of it.
 */
import type { MatchConfig, SimEvent } from '@/contracts';
import { content } from '@/content';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { FakeSim, fakeMatchConfig } from '@/contracts/fakes/sim';
import { mulberry32 } from '@/core';
import { SIGNATURE_FX_IDS_2 } from '@/visuals/effects/signatureRecipes';
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { BattleView } from '../battleView';
import { EventMapper, FOCUS_MAX_STEP, focusPitchBp, type UnitInfo } from '../eventMapper';
import { defaultFeelConfig } from '../feelConfig';
import type { LabelFactory } from '../feel/numbers';
import { STATE_ICON_CODE } from '../signatureFeel';
import type { ViewAction, ViewSettings } from '../types';
import { withDrop1 } from './drop1Content';

const T = 100;
const DROP1 = withDrop1(content);

type EvBody<E extends SimEvent['e']> = SimEvent extends infer U ? (U extends { e: infer K } ? (E extends K ? Omit<U, 'e' | 'tick'> : never) : never) : never;
function ev<E extends SimEvent['e']>(e: E, body: EvBody<E>, tick = T): SimEvent {
  return { e, tick, ...body } as unknown as SimEvent;
}

/** Ours (side 0) on the left, theirs on the right. */
const UNITS: Record<number, UnitInfo> = {
  1: { side: 0, card: 'steam_driller', x: 600 },
  2: { side: 1, card: 'woolly_rhino', x: 640, maxHp: 120_000 },
  3: { side: 0, card: 'voltigeurs', x: 560 },
  4: { side: 1, card: 'sapper', x: 900 },
  5: { side: 0, card: 'sapper', x: 400 },
  6: { side: 0, card: 'mammoth_matriarch', x: 500 },
  7: { side: 1, card: 'pebbler', x: 540 },
  8: { side: 0, card: 'hydra', x: 520 },
  9: { side: 0, card: 'trench_mortar', x: 300 },
  10: { side: 1, card: 'spear_hunter', x: 700 },
  11: { side: 1, card: 'lindworm', x: 760 },
};

function mapper(): EventMapper {
  return new EventMapper({ content: DROP1, feel: defaultFeelConfig, mySide: 0, rng: mulberry32(1) });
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
const sounds = (out: ViewAction[]): string[] => pick(out, 'sound').map((s) => s.id);

function hit(o: Partial<Extract<SimEvent, { e: 'hit' }>> = {}): SimEvent {
  return ev('hit', { targetId: 2, sourceId: 1, sourceCard: 'steam_driller', castId: null, sourceKind: 'unit', damage: 1000, shieldAbsorbed: 0, heavy: false, modBp: 10000, x: 640_000, dmgType: 'pierce', ...o });
}

const SIG2 = new Set<string>(SIGNATURE_FX_IDS_2);

describe('drop 2 in the mapper: the release switch', () => {
  it('a stream with no drop-2 event or field plays no drop-2 effect and leaves the drop-2 state empty', () => {
    const m = mapper();
    const out = [
      ...run(m, [ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 0 }), ev('statusApplied', { id: 2, kind: 'slow', ms: 2000, frozen: false })]),
      ...run(m, [hit(), ev('projectileFired', { pid: 1, from: 9, targetId: 2, toX: 640_000, travelTicks: 20, visualId: 'proj.mortar_shell' }), ev('knockback', { id: 7, fromX: 540_000, toX: 560_000 })], T + 8),
      ...run(m, [ev('formed', { side: 0, kind: 'shieldWall', ids: [3, 1] }), ev('charged', { id: 6, on: true })], T + 9),
    ];
    expect(fx(out).filter((id) => SIG2.has(id))).toEqual([]);
    expect(pick(out, 'unitLeap')).toEqual([]);
    const s = m.sig;
    expect(s.burning.size + s.tunnels.size + s.tumbles.size + s.rampage.size + s.spots.length + s.hops.size).toBe(0);
  });
});

describe('drop 2 in the mapper: Burn', () => {
  it('a burn catches once with its crackle, and a renewal extends it without a second catch', () => {
    const m = mapper();
    const first = run(m, [ev('statusApplied', { id: 2, kind: 'burn', ms: 3000, frozen: false })]);
    expect(fxOf(first, 'fx.burn_tick')).toHaveLength(1);
    expect(sounds(first)).toContain('burn_ignite');
    expect(m.sig.burning.get(2)).toBe(T + 60);
    const renew = run(m, [ev('statusApplied', { id: 2, kind: 'burn', ms: 3000, frozen: false })], T + 20);
    expect(fxOf(renew, 'fx.burn_tick')).toEqual([]);
    expect(m.sig.burning.get(2)).toBe(T + 80);
    // a shorter renewal never cuts the flames short (A2.7: the later expiry holds)
    run(m, [ev('statusApplied', { id: 2, kind: 'burn', ms: 500, frozen: false })], T + 21);
    expect(m.sig.burning.get(2)).toBe(T + 80);
  });

  it('a burn tick flares at the feet and rolls into one small running number per troop, with no blow spark', () => {
    const m = mapper();
    const out = run(m, [hit({ sourceId: 11, sourceCard: 'lindworm', damage: 150, dmgType: 'blast', burn: true })]);
    expect(fx(out)).toEqual(['fx.burn_tick']);
    const nums = pick(out, 'number');
    expect(nums).toHaveLength(1);
    expect(nums[0]).toMatchObject({ kind: 'damage', value: 1.5, key: 'burn:2', small: true, important: false });
    expect((nums[0] as { mergeMs?: number }).mergeMs).toBeGreaterThan(500);
    // the same hit without `burn` is a blow with its own spark and number
    const blow = run(mapper(), [hit({ sourceId: 11, sourceCard: 'lindworm', damage: 150, dmgType: 'blast' })]);
    expect(fx(blow)).not.toContain('fx.burn_tick');
  });
});

describe('drop 2 in the mapper: Focus', () => {
  it('the first hit is a plain swing; from the second the bite heats step by step, the whine climbing, capped', () => {
    const m = mapper();
    expect(fxOf(run(m, [ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 0, focus: 1 })]), 'fx.focus_heat')).toEqual([]);
    const steps: number[] = [];
    let lastPitch = -Infinity;
    for (const focus of [2, 3, 4, 5, 6, 9]) {
      const out = run(m, [ev('attackStarted', { id: 1, targetId: 2, windupTicks: 8, attackIndex: 0, focus })], T + focus * 20);
      const f = fxOf(out, 'fx.focus_heat');
      expect(f, `focus ${focus}`).toHaveLength(1);
      expect(f[0]?.at).toEqual({ k: 'unit', id: 2, part: 'hit' });
      expect(f[0]?.opts?.['durationMs']).toBe(400);
      steps.push(f[0]?.opts?.['step'] ?? 0);
      const pitch = focusPitchBp(Math.min(FOCUS_MAX_STEP, focus));
      expect(pitch).toBeGreaterThanOrEqual(lastPitch);
      lastPitch = pitch;
    }
    expect(steps).toEqual([2, 3, 4, 5, 6, 6]);
    expect(focusPitchBp(2)).toBeLessThan(focusPitchBp(6));
  });
});

describe('drop 2 in the mapper: Backstep, Tunnel, Overrun, Rampage, Spotting', () => {
  it('a Backstep hops the troop back over the sim\'s hop with dust', () => {
    const m = mapper();
    const out = run(m, [ev('backstep', { id: 3, fromX: 560_000, toX: 500_000 })]);
    expect(pick(out, 'unitLeap')).toEqual([{ a: 'unitLeap', id: 3, dx: -60, ms: 300, kind: 'leap' }]);
    expect(fx(out)).toContain('fx.backstep_dust');
    expect(m.sig.hops.has(3)).toBe(true);
  });

  it('a tunnel\'s phases: the dig, the rumble, the warning (louder at your own gate), the breakout', () => {
    const m = mapper();
    const dig = run(m, [ev('tunnel', { id: 4, phase: 'digging' })]);
    expect(fxOf(dig, 'fx.tunnel_burst')[0]?.opts?.['out']).toBe(0);
    expect(m.sig.tunnels.get(4)).toEqual({ phase: 'digging', tick: T });
    run(m, [ev('tunnel', { id: 4, phase: 'under' })], T + 20);
    expect(m.sig.tunnels.get(4)?.phase).toBe('under');
    // the enemy's tunneler surfacing at my gate: the cracks at full level and a little shake; my own at theirs: softer
    // (AUDIO-2: its own warning, not the Heavy alert)
    const threat = run(m, [ev('tunnel', { id: 4, phase: 'surfacing' })], T + 60);
    const own = run(m, [ev('tunnel', { id: 5, phase: 'surfacing' })], T + 60);
    const crack = (out: ViewAction[]) => pick(out, 'sound').find((s) => s.id === 'surface_crack');
    expect(crack(threat)?.volumeDb).toBeUndefined();
    expect(crack(own)?.volumeDb).toBe(-6);
    expect(sounds(threat)).not.toContain('alert_heavy');
    expect(pick(threat, 'trauma').length).toBeGreaterThan(0);
    const up = run(m, [ev('tunnel', { id: 4, phase: 'up' })], T + 90);
    expect(fxOf(up, 'fx.tunnel_burst')[0]?.opts?.['out']).toBe(1);
    expect(sounds(up)).toEqual(['sapper_burst']);
    expect(m.sig.tunnels.get(4)?.phase).toBe('up');
  });

  it('an Overrun tramples: the small troop tumbles aside (state) in dust thrown the trampler\'s way', () => {
    const m = mapper();
    const out = run(m, [ev('trampled', { id: 7, by: 6 })]);
    const f = fxOf(out, 'fx.trample');
    expect(f).toHaveLength(1);
    expect(f[0]?.opts?.['dir']).toBe(1);
    expect(m.sig.tumbles.get(7)).toEqual({ tick: T, by: 6 });
  });

  it('a Rampage stack: the burst with its stack count, and the stacks kept for the pip', () => {
    const m = mapper();
    const out = run(m, [ev('rampage', { id: 8, stacks: 2 })]);
    expect(fxOf(out, 'fx.rampage')[0]?.opts?.['stacks']).toBe(2);
    expect(m.sig.rampage.get(8)).toEqual({ stacks: 2, tick: T });
  });

  it('a spotted shot: the flare on the target and the dotted arc kept for the overlay; an unspotted one has neither', () => {
    const m = mapper();
    const out = run(m, [ev('projectileFired', { pid: 7, from: 9, targetId: 2, toX: 640_000, travelTicks: 20, visualId: 'proj.mortar_shell', spotted: true })]);
    expect(fx(out)).toContain('fx.spot_mark');
    expect(m.sig.spots).toEqual([{ from: 9, targetId: 2, side: 0, toX: 640, tick: T, travelTicks: 20 }]);
    const plain = run(m, [ev('projectileFired', { pid: 8, from: 9, targetId: 2, toX: 640_000, travelTicks: 20, visualId: 'proj.mortar_shell' })]);
    expect(fx(plain)).not.toContain('fx.spot_mark');
    expect(m.sig.spots).toHaveLength(1);
  });

  it('a death clears the troop\'s drop-2 state', () => {
    const m = mapper();
    run(m, [ev('statusApplied', { id: 2, kind: 'burn', ms: 3000, frozen: false }), ev('tunnel', { id: 4, phase: 'under' }), ev('trampled', { id: 7, by: 6 }), ev('rampage', { id: 8, stacks: 1 })]);
    const died = (id: number, side: 0 | 1, card: string): SimEvent =>
      ev('died', { id, side, card, killerId: null, killerCard: null, killerKind: null, killerSide: null, bountyGold: 0, bountyXp: 0, x: 600_000 });
    run(m, [died(2, 1, 'woolly_rhino'), died(4, 1, 'sapper'), died(7, 1, 'pebbler'), died(8, 0, 'hydra')], T + 5);
    expect(m.sig.burning.size + m.sig.tunnels.size + m.sig.tumbles.size + m.sig.rampage.size).toBe(0);
  });
});

// ------------------------------------------------------------------------------------------------
// The overlay in the battle view

type FakeUnit = ReturnType<FakeArtProvider['createUnit']>;

/** Fake art that records the effects made and answers `hasPose` (the Sapper's clips when `clips` is set). */
class SpyArt extends FakeArtProvider {
  readonly views = new Map<string, FakeUnit>();
  /** Every clip a unit view was asked to play. */
  readonly plays: { visualId: string; clip: string }[] = [];
  constructor(private readonly clips = false) {
    super();
  }
  override createUnit(o: Parameters<FakeArtProvider['createUnit']>[0]): FakeUnit {
    const v = super.createUnit(o) as FakeUnit & Record<string, unknown>;
    v['hasPose'] = (name: string) => this.clips && (name === 'burrow' || name === 'surface' || name === 'board_hop');
    v['setPoses'] = () => {};
    const play = v.play.bind(v) as (...a: unknown[]) => void;
    (v as { play: (...a: unknown[]) => void }).play = (...a: unknown[]) => {
      this.plays.push({ visualId: o.visualId, clip: String(a[0]) });
      play(...a);
    };
    this.views.set(o.visualId, v);
    return v;
  }
  effects(id: string): Record<string, number>[] {
    return this.calls.filter((c) => c.method === 'createEffect' && c.args[0] === id).map((c) => (c.args[1] ?? {}) as Record<string, number>);
  }
}

const labels: LabelFactory = () => {
  const root = new Container();
  return { root, setText: (s) => (root.label = s), setStyle: () => {} };
};

const spawn = (id: number, side: 0 | 1, card: string, x: number): SimEvent => ({ tick: 1, e: 'unitSpawned', id, side, card, x: x * 1000, summoned: false, level: 1 });

function setup(events: SimEvent[], o: { settings?: Partial<ViewSettings>; clips?: boolean } = {}) {
  const config: MatchConfig = { ...fakeMatchConfig(), content: DROP1 };
  const sim = new FakeSim({ events: [...events, { tick: 400, e: 'queueChanged', side: 0 } as SimEvent], config });
  const art = new SpyArt(o.clips ?? false);
  const view = new BattleView({ sim, art, audio: new FakeAudio(), labelFactory: labels, settings: { graphics: 'high', ...o.settings } });
  view.resize(1280, 720);
  return { sim, art, view };
}

function runTo(s: ReturnType<typeof setup>, tick: number): void {
  let acc = 0;
  for (let f = 0; f < 4000 && s.sim.state.tick < tick; f++) {
    acc += 1000 / 60;
    while (acc >= 50 && s.sim.state.tick < tick) {
      acc -= 50;
      s.view.onEvents(s.sim.step([]));
    }
    s.view.render(acc / 50, 1000 / 60);
  }
  s.view.render(0, 1000 / 60);
}

const pipKinds = (art: SpyArt): number[] => art.effects('fx.state_icon').map((o) => o['kind'] ?? -1);

describe('drop 2 in the battle view: the overlay', () => {
  it('a burning troop gets its flames for as long as it burns and the burning pip; they go when it runs out', () => {
    const burn = (tick: number, ms: number): SimEvent => ({ tick, e: 'statusApplied', id: 1, kind: 'burn', ms, frozen: false }) as SimEvent;
    const s = setup([spawn(1, 1, 'woolly_rhino', 640), burn(4, 1000), burn(14, 1000)]);
    runTo(s, 20);
    // the renewal at tick 14 keeps the same flames going
    expect(s.art.effects('fx.burn')).toHaveLength(1);
    expect(pipKinds(s.art)).toEqual([STATE_ICON_CODE.burning]);
    runTo(s, 60);
    // the burn ran out at tick 34: the pip goes and no new flames start
    expect(s.art.effects('fx.burn')).toHaveLength(1);
    expect(s.art.effects('fx.state_icon').filter((o) => !o['out'])).toHaveLength(1);
    s.view.destroy();
  });

  it('a tunneler hides under its mound, leaves furrows, shows the burrowed pip, cracks the ground for the telegraph', () => {
    const tunnel = (tick: number, phase: string): SimEvent => ({ tick, e: 'tunnel', id: 1, phase }) as unknown as SimEvent;
    const s = setup([spawn(1, 1, 'sapper', 900), tunnel(3, 'digging'), tunnel(23, 'under'), tunnel(60, 'surfacing'), tunnel(90, 'up')], { clips: true });
    runTo(s, 40);
    const v = s.art.views.get('unit.sapper') as FakeUnit;
    expect(v.root.visible).toBe(false);
    expect(s.art.effects('fx.tunnel_mound')).toHaveLength(1);
    expect(s.art.effects('fx.tunnel_trail').length).toBeGreaterThan(0);
    expect(pipKinds(s.art)).toContain(STATE_ICON_CODE.burrowed);
    runTo(s, 66);
    expect(v.root.visible).toBe(true);
    const cracks = s.art.effects('fx.surface_crack');
    expect(cracks).toHaveLength(1);
    // the telegraph's remaining time (1.5 s at the first frame of `surfacing`, less the frame it was seen in)
    expect(cracks[0]?.['durationMs']).toBeGreaterThan(1200);
    expect(cracks[0]?.['durationMs']).toBeLessThanOrEqual(1500);
    s.view.destroy();
  });

  it('Reduce motion keeps the mound and the pip but leaves the furrows out', () => {
    const tunnel = (tick: number, phase: string): SimEvent => ({ tick, e: 'tunnel', id: 1, phase }) as unknown as SimEvent;
    const s = setup([spawn(1, 1, 'sapper', 900), tunnel(3, 'digging'), tunnel(23, 'under')], { settings: { reduceMotion: true } });
    runTo(s, 50);
    expect(s.art.effects('fx.tunnel_mound')).toHaveLength(1);
    expect(s.art.effects('fx.tunnel_trail')).toEqual([]);
    expect(pipKinds(s.art)).toContain(STATE_ICON_CODE.burrowed);
    s.view.destroy();
  });

  it('a Rampage shows the raging pip with its stacks, remade when a stack is gained', () => {
    const s = setup([spawn(1, 0, 'hydra', 520), { tick: 4, e: 'rampage', id: 1, stacks: 1 } as SimEvent, { tick: 20, e: 'rampage', id: 1, stacks: 2 } as SimEvent]);
    runTo(s, 30);
    const raging = s.art.effects('fx.state_icon').filter((o) => o['kind'] === STATE_ICON_CODE.raging && !o['out']);
    expect(raging.map((o) => o['stacks'])).toEqual([1, 2]);
    s.view.destroy();
  });

  it('a troop trampled by an Overrun tumbles aside and rights itself', () => {
    const s = setup([spawn(1, 0, 'mammoth_matriarch', 500), spawn(2, 1, 'pebbler', 540), { tick: 4, e: 'trampled', id: 2, by: 1 } as SimEvent]);
    runTo(s, 5);
    const v = s.art.views.get('unit.pebbler') as FakeUnit;
    expect(Math.abs(v.root.rotation)).toBeGreaterThan(0.01);
    runTo(s, 30);
    expect(v.root.rotation).toBe(0);
    s.view.destroy();
  });

  it("an Overrun troop with a `board_hop` clip hops once per pass (ART-3): a packed group's tramples are one kick", () => {
    const trample = (tick: number, id: number): SimEvent => ({ tick, e: 'trampled', id, by: 1 }) as SimEvent;
    const events = [spawn(1, 0, 'mammoth_matriarch', 500), spawn(2, 1, 'pebbler', 540), spawn(3, 1, 'pebbler', 545), spawn(4, 1, 'pebbler', 560)];
    // two troops in one pass (ticks 4 and 6), the third a second later (tick 26: 1 s on)
    const s = setup([...events, trample(4, 2), trample(6, 3), trample(26, 4)], { clips: true });
    runTo(s, 40);
    const kicks = s.art.plays.filter((p) => p.clip === 'board_hop');
    expect(kicks.map((p) => p.visualId)).toEqual(['unit.mammoth_matriarch', 'unit.mammoth_matriarch']);
    s.view.destroy();
    // a view without the clip just tramples
    const plain = setup([...events, trample(4, 2)]);
    runTo(plain, 10);
    expect(plain.art.plays.filter((p) => p.clip === 'board_hop')).toEqual([]);
    plain.view.destroy();
  });

  it('one pip at a time: burrowed outranks burning', () => {
    const s = setup([spawn(1, 1, 'sapper', 900), { tick: 3, e: 'statusApplied', id: 1, kind: 'burn', ms: 3000, frozen: false } as SimEvent, { tick: 10, e: 'tunnel', id: 1, phase: 'under' } as SimEvent]);
    runTo(s, 8);
    expect(pipKinds(s.art)).toEqual([STATE_ICON_CODE.burning]);
    runTo(s, 16);
    const live = s.art.effects('fx.state_icon').filter((o) => !o['out']);
    expect(live.at(-1)?.['kind']).toBe(STATE_ICON_CODE.burrowed);
    s.view.destroy();
  });
});
