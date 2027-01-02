/**
 * The staging of formations (DESIGN A18.17.5, item 45 4.1; queue items 51 and 52, drop 1): linked members stand in
 * neighbouring depth rows, a testudo group fills two rows with its front, side and roof shields, and its closed
 * legionaries gather toward the group's middle on the drawn x only. Live content forms nothing, so its staging is
 * unchanged (the release switch, A18.17.13; `signaturesView.test.ts` runs a live stream).
 */
import type { MatchConfig, SimEvent } from '@/contracts';
import { content } from '@/content';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { FakeSim, fakeMatchConfig } from '@/contracts/fakes/sim';
import { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { BattleView } from '../battleView';
import { FORMATION_ROW_STEP_LU, formationRows, GROUND_ROW_MAX_LU, GROUND_ROW_MIN_LU, SHELL_GATHER_LU, SHELL_MIN_GAP_LU, SHELL_ROW_HALF_LU, shellLayout } from '../depth';
import type { LabelFactory } from '../feel/numbers';
import { cloneFeelConfig, defaultFeelConfig, type RenderFeelConfig } from '../feelConfig';
import { withDrop1 } from './drop1Content';

describe('formation rows (A18.17.5)', () => {
  it('the front member keeps its row and each member behind it stands one row further back', () => {
    const rows = new Map([
      [1, 12],
      [2, -20],
      [3, 22],
    ]);
    formationRows(rows, [1, 2, 3], () => false);
    expect([rows.get(1), rows.get(2), rows.get(3)]).toEqual([12, 12 - FORMATION_ROW_STEP_LU, 12 - 2 * FORMATION_ROW_STEP_LU]);
  });

  it('steps toward the viewer when the back has no room, and stays inside the ground rows', () => {
    const rows = new Map([
      [1, -24],
      [2, 0],
      [3, 0],
    ]);
    formationRows(rows, [1, 2, 3], () => false);
    expect([rows.get(1), rows.get(2), rows.get(3)]).toEqual([-24, -14, -4]);
    const long = new Map(Array.from({ length: 9 }, (_, i) => [i + 1, 0] as [number, number]));
    formationRows(long, [...long.keys()], () => false);
    const ys = [...long.values()];
    for (const y of ys) {
      expect(y).toBeGreaterThanOrEqual(GROUND_ROW_MIN_LU);
      expect(y).toBeLessThanOrEqual(GROUND_ROW_MAX_LU);
    }
    // neighbouring rows: never the same one, never more than a step apart
    for (let i = 1; i < ys.length; i++) {
      const d = Math.abs((ys[i] as number) - (ys[i - 1] as number));
      expect(d).toBeGreaterThan(4);
      expect(d).toBeLessThanOrEqual(FORMATION_ROW_STEP_LU);
    }
  });

  it('a member in a duel keeps its row and the members behind it step on from there; one without a row is skipped', () => {
    const rows = new Map([
      [1, 10],
      [2, 16],
      [4, 0],
    ]);
    formationRows(rows, [1, 2, 3, 4], (id) => id === 2);
    expect([rows.get(1), rows.get(2), rows.get(3), rows.get(4)]).toEqual([10, 16, undefined, 6]);
  });
});

describe('the shell (item 45 4.1)', () => {
  it('fills a near and a far row: the front shield, the roof, a side shield, the roof; each gathers up to 12 lu', () => {
    const shell = shellLayout([1, 2, 3, 4], [100, 82, 64, 46], 0);
    expect(shell.map((p) => p.role)).toEqual(['front', 'roof', 'side', 'roof']);
    expect(shell.map((p) => p.row)).toEqual([SHELL_ROW_HALF_LU, -SHELL_ROW_HALF_LU, SHELL_ROW_HALF_LU, -SHELL_ROW_HALF_LU]);
    expect(shell.map((p) => p.gather)).toEqual([-SHELL_GATHER_LU, -9, 9, SHELL_GATHER_LU]);
  });

  it('spreads a squad standing on one spot so each row\'s shields tile, front first, for either side', () => {
    // a squad trains its four on one spot and marches as a clump (SIG-ART's spike, condition 3)
    const ours = shellLayout([1, 2, 3, 4], [100, 100, 100, 100], 0, 1);
    const drawn = ours.map((p) => 100 + p.gather);
    // the near row (front, side) and the far row (the roofs) each keep a gap, the front shield ahead
    expect((drawn[0] as number) - (drawn[2] as number)).toBeCloseTo(SHELL_MIN_GAP_LU, 6);
    expect((drawn[1] as number) - (drawn[3] as number)).toBeCloseTo(SHELL_MIN_GAP_LU, 6);
    // centred where they stood
    expect(drawn.reduce((a, b) => a + b, 0) / 4).toBeCloseTo(100, 6);
    // the other side faces -x: its front shield is the leftmost
    const theirs = shellLayout([1, 2, 3, 4], [900, 900, 900, 900], 0, -1).map((p) => 900 + p.gather);
    expect((theirs[2] as number) - (theirs[0] as number)).toBeCloseTo(SHELL_MIN_GAP_LU, 6);
    // a file at the sim's spacing (14.4 lu) already tiles: the gather alone, as the art spike staged it
    const file = shellLayout([1, 2, 3, 4], [100, 85.6, 71.2, 56.8], 0, 1).map((p, k) => [100, 85.6, 71.2, 56.8][k]! + p.gather);
    expect(file.map((x) => Math.round(x * 10) / 10)).toEqual([88, 78.4, 78.4, 68.8]);
  });

  it('keeps both rows inside the ground rows; a lone legionary holds the front', () => {
    const edge = shellLayout([1, 2], [100, 80], GROUND_ROW_MAX_LU);
    expect(Math.max(...edge.map((p) => p.row))).toBeLessThanOrEqual(GROUND_ROW_MAX_LU);
    expect(shellLayout([7], [50], 0)).toEqual([{ id: 7, role: 'front', row: SHELL_ROW_HALF_LU, gather: 0 }]);
  });
});

const labels: LabelFactory = () => {
  const root = new Container();
  return { root, setText: (s) => (root.label = s), setStyle: () => {} };
};

type FakeUnit = ReturnType<FakeArtProvider['createUnit']>;
interface ShellSpy {
  poses: { stand: string | null; move: string | null }[];
  plays: string[];
}

/** Fake art whose legionaries (the Hoplite stands in, `withDrop1`) have the shell's role clips. */
class ShellArt extends FakeArtProvider {
  readonly views = new Map<number, FakeUnit & ShellSpy>();
  private n = 0;
  override createUnit(o: Parameters<FakeArtProvider['createUnit']>[0]): FakeUnit {
    const v = super.createUnit(o) as FakeUnit & ShellSpy & Record<string, unknown>;
    v.poses = [];
    v.plays = [];
    const play = v.play.bind(v);
    v.play = (clip: string) => {
      v.plays.push(clip);
      play(clip);
    };
    v['setPoses'] = (p: { stand: string | null; move: string | null }) => v.poses.push(p);
    v['hasPose'] = (name: string) => o.visualId === 'unit.hoplite' && /^(hold|walk|lock|break|glance)_(front|side|roof)$/.test(name);
    this.views.set(++this.n, v);
    return v;
  }
}

const spawn = (id: number, side: 0 | 1, card: string, x: number): SimEvent => ({ tick: 1, e: 'unitSpawned', id, side, card, x, summoned: false, level: 1 });

function setup(events: SimEvent[], settings: { reduceMotion?: boolean } = {}, feel?: RenderFeelConfig) {
  const config: MatchConfig = { ...fakeMatchConfig(), content: withDrop1(content) };
  const sim = new FakeSim({ events: [...events, { tick: 200, e: 'queueChanged', side: 0 }], config });
  const art = new ShellArt();
  const view = new BattleView({ sim, art, audio: new FakeAudio(), labelFactory: labels, settings: { graphics: 'high', ...settings }, ...(feel ? { feel } : {}) });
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
}

function frames(s: ReturnType<typeof setup>, n: number): void {
  for (let i = 0; i < n; i++) s.view.render(0, 1000 / 60);
}

describe('formations staged in the battle view', () => {
  it('a Shield Wall\'s members settle into neighbouring rows, the front one drawn over the one behind it', () => {
    const s = setup([spawn(1, 0, 'hide_shield', 520_000), spawn(2, 0, 'shield_bearer', 490_000), { tick: 2, e: 'formed', side: 0, kind: 'shieldWall', ids: [1, 2] }]);
    runTo(s, 3);
    frames(s, 90);
    const front = s.art.views.get(1)!;
    const back = s.art.views.get(2)!;
    expect(Math.abs(front.lastPose!.y - back.lastPose!.y)).toBeCloseTo(FORMATION_ROW_STEP_LU, 3);
    expect(front.root.zIndex).toBeGreaterThan(back.root.zIndex);
    s.view.destroy();
  });

  it('signature-polish (drop2fix-hud-tells 3): the Hold flag reads as covered while my formation\'s glyph is drawn at it', () => {
    const s = setup([spawn(1, 0, 'hide_shield', 520_000), spawn(2, 0, 'shield_bearer', 490_000), { tick: 2, e: 'formed', side: 0, kind: 'shieldWall', ids: [1, 2] }]);
    const me = s.sim.state.sides[0] as { stance: string; holdP: number };
    // past the formation's show delay
    runTo(s, 40);
    frames(s, 10);
    // not holding: never covered
    expect(s.view.holdFlagCovered()).toBe(false);
    me.stance = 'hold';
    // the flag 20 lu behind the wall: covered; 200 lu behind it: not
    me.holdP = 470_000;
    expect(s.view.holdFlagCovered()).toBe(true);
    me.holdP = 290_000;
    expect(s.view.holdFlagCovered()).toBe(false);
    s.view.destroy();
  });

  it('a closed shell fills two rows, gathers toward its middle with each role\'s pose and lock, and opens again', () => {
    const ids = [11, 12, 13, 14];
    const xs = [500_000, 482_000, 464_000, 446_000];
    const events: SimEvent[] = [
      ...ids.map((id, i) => spawn(id, 0, 'hoplite', xs[i] as number)),
      { tick: 2, e: 'formed', side: 0, kind: 'testudo', ids },
      ...ids.map((id): SimEvent => ({ tick: 3, e: 'testudo', id, phase: 'closing' })),
      ...ids.map((id): SimEvent => ({ tick: 11, e: 'testudo', id, phase: 'closed' })),
      ...ids.map((id): SimEvent => ({ tick: 40, e: 'testudo', id, phase: 'opening' })),
      ...ids.map((id): SimEvent => ({ tick: 46, e: 'testudo', id, phase: 'open' })),
    ];
    const s = setup(events);
    const glyphs = (): number => s.view.layers.bars.children.filter((c) => c.label === 'fx.formation_glyph' && !c.destroyed).length;
    // formed but still open: no shell glyph yet
    runTo(s, 2);
    frames(s, 2);
    expect(glyphs()).toBe(0);
    runTo(s, 20);
    frames(s, 60);
    expect(glyphs()).toBe(1);
    expect(s.art.calls.filter((c) => c.method === 'createEffect' && c.args[0] === 'fx.formation_glyph').map((c) => (c.args[1] as { kind: number }).kind)).toEqual([6]);
    const v = ids.map((_, i) => s.art.views.get(i + 1)!);
    // the near row (front, side) and the far row (roof) lie 12 lu apart
    const ys = v.map((x) => x.lastPose!.y);
    expect((ys[0] as number) - (ys[1] as number)).toBeCloseTo(2 * 6, 3);
    expect(ys[0]).toBeCloseTo(ys[2] as number, 3);
    // the front member is drawn 12 lu nearer the middle than its sim x, the last 12 lu the other way
    expect(v[0]!.lastPose!.x).toBeCloseTo(500 - SHELL_GATHER_LU, 1);
    expect(v[3]!.lastPose!.x).toBeCloseTo(446 + SHELL_GATHER_LU, 1);
    expect(v.map((x) => x.poses.at(-1)?.stand)).toEqual(['hold_front', 'hold_roof', 'hold_side', 'hold_roof']);
    expect(v.map((x) => x.plays.includes(`lock_${['front', 'roof', 'side', 'roof'][v.indexOf(x)]}`))).toEqual([true, true, true, true]);
    runTo(s, 50);
    frames(s, 40);
    expect(v[0]!.plays).toContain('break_front');
    expect(v[0]!.lastPose!.x).toBeCloseTo(500, 1);
    expect(v[0]!.poses.at(-1)?.stand).toBeNull();
    // the shell opened: its glyph has gone
    expect(glyphs()).toBe(0);
    s.view.destroy();
  });

  it('a closed shell holds still: each member keeps one row target, and its drawn y, for the whole closed phase', () => {
    // the motion review (polish-fix 5): the group's row was read anew from the sticky staging rows each frame, which
    // fed the shell's own half-row move back in, so the targets cycled through five rows and the shell bobbed
    const ids = [11, 12, 13, 14];
    const xs = [500_000, 482_000, 464_000, 446_000];
    const events: SimEvent[] = [
      ...ids.map((id, i) => spawn(id, 0, 'hoplite', xs[i] as number)),
      ...ids.map((id): SimEvent => ({ tick: 3, e: 'testudo', id, phase: 'closing' })),
      { tick: 3, e: 'formed', side: 0, kind: 'testudo', ids },
      ...ids.map((id): SimEvent => ({ tick: 11, e: 'testudo', id, phase: 'closed' })),
      ...ids.map((id): SimEvent => ({ tick: 150, e: 'testudo', id, phase: 'opening' })),
      { tick: 150, e: 'unformed', side: 0, kind: 'testudo', ids },
    ];
    const s = setup(events);
    const stageRows = (): Map<number, number> => (s.view as unknown as { stageRows: Map<number, number> }).stageRows;
    // past the lock's gather and the rows' easing
    runTo(s, 40);
    const v = ids.map((_, i) => s.art.views.get(i + 1)!);
    const rowsSeen = ids.map(() => new Set<number>());
    const ysSeen = ids.map(() => new Set<string>());
    let acc = 0;
    for (let f = 0; f < 300 && s.sim.state.tick < 140; f++) {
      acc += 1000 / 60;
      while (acc >= 50 && s.sim.state.tick < 140) {
        acc -= 50;
        s.view.onEvents(s.sim.step([]));
      }
      s.view.render(acc / 50, 1000 / 60);
      ids.forEach((id, i) => {
        rowsSeen[i]!.add(stageRows().get(id)!);
        ysSeen[i]!.add(v[i]!.lastPose!.y.toFixed(3));
      });
    }
    expect(s.sim.state.tick).toBe(140);
    expect(rowsSeen.map((r) => r.size)).toEqual([1, 1, 1, 1]);
    expect(ysSeen.map((r) => r.size)).toEqual([1, 1, 1, 1]);
    // still the shell's two rows, 12 lu apart, inside the ground
    const rows = ids.map((id) => stageRows().get(id)!);
    expect((rows[0] as number) - (rows[1] as number)).toBeCloseTo(2 * SHELL_ROW_HALF_LU, 6);
    expect(rows[0]).toBe(rows[2]);
    for (const r of rows) {
      expect(r).toBeGreaterThanOrEqual(GROUND_ROW_MIN_LU);
      expect(r).toBeLessThanOrEqual(GROUND_ROW_MAX_LU);
    }
    s.view.destroy();
  });

  it('with the sim naming a shell only while it is shut (SIM M3), the shell locks and shows at once and still breaks', () => {
    const ids = [11, 12, 13, 14];
    const xs = [500_000, 482_000, 464_000, 446_000];
    const events: SimEvent[] = [
      ...ids.map((id, i) => spawn(id, 0, 'hoplite', xs[i] as number)),
      // the shell is formed as it starts closing, and unformed as it opens
      ...ids.map((id): SimEvent => ({ tick: 3, e: 'testudo', id, phase: 'closing' })),
      { tick: 3, e: 'formed', side: 0, kind: 'testudo', ids },
      ...ids.map((id): SimEvent => ({ tick: 11, e: 'testudo', id, phase: 'closed' })),
      ...ids.map((id): SimEvent => ({ tick: 40, e: 'testudo', id, phase: 'opening' })),
      { tick: 40, e: 'unformed', side: 0, kind: 'testudo', ids },
      ...ids.map((id): SimEvent => ({ tick: 46, e: 'testudo', id, phase: 'open' })),
    ];
    const s = setup(events);
    const glyphs = (): number => s.view.layers.bars.children.filter((c) => c.label === 'fx.formation_glyph' && !c.destroyed).length;
    runTo(s, 4);
    frames(s, 2);
    // the glyph shows with the lock (no wait: the shell's phases are its own debounce)
    expect(glyphs()).toBe(1);
    const v = ids.map((_, i) => s.art.views.get(i + 1)!);
    expect(v.map((x) => x.plays.some((c) => c.startsWith('lock_')))).toEqual([true, true, true, true]);
    runTo(s, 42);
    frames(s, 30);
    // the break plays each legionary's last role, and the glyph has gone with it
    expect(v[0]!.plays).toContain('break_front');
    expect(v[2]!.plays).toContain('break_side');
    expect(v[1]!.plays).toContain('break_roof');
    expect(glyphs()).toBe(0);
    s.view.destroy();
  });

  it('a squad that opens one by one (SIM M3 names the last one alone): the glyph goes with the first; the last holds until it opens', () => {
    const ids = [11, 12, 13, 14];
    const xs = [500_000, 482_000, 464_000, 446_000];
    const events: SimEvent[] = [
      ...ids.map((id, i) => spawn(id, 0, 'hoplite', xs[i] as number)),
      ...ids.map((id): SimEvent => ({ tick: 3, e: 'testudo', id, phase: 'closing' })),
      { tick: 3, e: 'formed', side: 0, kind: 'testudo', ids },
      ...ids.map((id): SimEvent => ({ tick: 11, e: 'testudo', id, phase: 'closed' })),
      // the front three open at contact; the sim names the one still shut, alone, and lets the three go (r.legion)
      ...ids.slice(0, 3).map((id): SimEvent => ({ tick: 40, e: 'testudo', id, phase: 'opening' })),
      { tick: 40, e: 'formed', side: 0, kind: 'testudo', ids: [14] },
      { tick: 40, e: 'unformed', side: 0, kind: 'testudo', ids: [11, 12, 13] },
      ...ids.slice(0, 3).map((id): SimEvent => ({ tick: 46, e: 'testudo', id, phase: 'open' })),
      { tick: 53, e: 'testudo', id: 14, phase: 'opening' },
      { tick: 53, e: 'unformed', side: 0, kind: 'testudo', ids: [14] },
      { tick: 59, e: 'testudo', id: 14, phase: 'open' },
    ];
    const s = setup(events);
    const glyphs = (): number => s.view.layers.bars.children.filter((c) => c.label === 'fx.formation_glyph' && !c.destroyed).length;
    runTo(s, 30);
    frames(s, 30);
    const v = ids.map((_, i) => s.art.views.get(i + 1)!);
    const last = v[3]!;
    expect(last.poses.at(-1)?.stand).toBe('hold_roof');
    const held = last.lastPose!;
    expect(held.x).toBeCloseTo(446 + SHELL_GATHER_LU, 1);
    // the first three break; the shell's glyph goes with them, and no glyph hops over to the last one
    runTo(s, 50);
    frames(s, 30);
    expect(v[0]!.plays).toContain('break_front');
    expect(glyphs()).toBe(0);
    expect(s.art.calls.filter((c) => c.method === 'createEffect' && c.args[0] === 'fx.formation_glyph')).toHaveLength(1);
    // the last one still holds its roof where it stood in the shell, and has not broken or locked again
    expect(last.poses.at(-1)?.stand).toBe('hold_roof');
    expect(last.lastPose!.x).toBeCloseTo(held.x, 1);
    expect(last.lastPose!.y).toBeCloseTo(held.y, 1);
    expect(last.plays.filter((c) => c.startsWith('lock_'))).toEqual(['lock_roof']);
    expect(last.plays.some((c) => c.startsWith('break_'))).toBe(false);
    // then it opens: its own break, from the role it held, and it steps back to its own x
    runTo(s, 62);
    frames(s, 40);
    expect(last.plays).toContain('break_roof');
    expect(last.poses.at(-1)?.stand).toBeNull();
    expect(last.lastPose!.x).toBeCloseTo(446, 1);
    s.view.destroy();
  });

  it('a legionary that falls in the shell stays where it fell', () => {
    const ids = [11, 12];
    const events: SimEvent[] = [
      spawn(11, 0, 'hoplite', 500_000),
      spawn(12, 0, 'hoplite', 480_000),
      { tick: 2, e: 'formed', side: 0, kind: 'testudo', ids },
      ...ids.map((id): SimEvent => ({ tick: 3, e: 'testudo', id, phase: 'closing' })),
      ...ids.map((id): SimEvent => ({ tick: 11, e: 'testudo', id, phase: 'closed' })),
      { tick: 20, e: 'died', id: 11, side: 0, card: 'hoplite', killerId: null, killerCard: 'boulder_hurler', killerKind: 'unit', killerSide: 1, bountyGold: 0, bountyXp: 0, x: 500_000 },
    ];
    const s = setup(events);
    runTo(s, 19);
    frames(s, 10);
    const front = s.art.views.get(1)!;
    expect(front.lastPose!.x).toBeCloseTo(490, 1);
    runTo(s, 21);
    frames(s, 12);
    expect(front.lastPose!.x).toBeCloseTo(490, 1);
    s.view.destroy();
  });

  it('a closed legionary\'s scutum shudders under a glance, once per gap, never while it locks, nor with Reduce motion', () => {
    const ids = [11, 12];
    const glance = (tick: number, by: number): SimEvent => ({ tick, e: 'glanced', id: by, by, sourceId: 0, kind: 'testudo', x: 500_000 });
    const events: SimEvent[] = [
      spawn(11, 0, 'hoplite', 500_000),
      spawn(12, 0, 'hoplite', 480_000),
      { tick: 2, e: 'formed', side: 0, kind: 'testudo', ids },
      ...ids.map((id): SimEvent => ({ tick: 3, e: 'testudo', id, phase: 'closing' })),
      // a glance while it locks: the lock plays out, no shudder
      glance(5, 11),
      ...ids.map((id): SimEvent => ({ tick: 11, e: 'testudo', id, phase: 'closed' })),
      // closed: the first glance shudders the shield; one 100 ms later does not (the gap); one 400 ms later does
      glance(14, 11),
      glance(16, 11),
      glance(22, 11),
    ];
    const shudders = (v: ShellSpy): string[] => v.plays.filter((c) => c.startsWith('glance_'));
    const s = setup(events);
    runTo(s, 12);
    frames(s, 4);
    const front = s.art.views.get(1)!;
    expect(shudders(front)).toEqual([]);
    runTo(s, 30);
    frames(s, 4);
    expect(shudders(front)).toEqual(['glance_front', 'glance_front']);
    // the legionary whose shield took nothing holds still
    expect(shudders(s.art.views.get(2)!)).toEqual([]);
    s.view.destroy();
    const r = setup(events, { reduceMotion: true });
    runTo(r, 30);
    frames(r, 4);
    expect(shudders(r.art.views.get(1)!)).toEqual([]);
    r.view.destroy();
    const off = cloneFeelConfig(defaultFeelConfig);
    off.tuning.signatures = { ...(off.tuning.signatures ?? {}), glanceShudder: { on: false, gapMs: 260 } };
    const o = setup(events, {}, off);
    runTo(o, 30);
    frames(o, 4);
    expect(shudders(o.art.views.get(1)!)).toEqual([]);
    o.view.destroy();
  });

  it('with Reduce motion the shell still gathers and holds its poses, without the lock and break one-shots', () => {
    const ids = [11, 12];
    const events: SimEvent[] = [
      spawn(11, 0, 'hoplite', 500_000),
      spawn(12, 0, 'hoplite', 480_000),
      { tick: 2, e: 'formed', side: 0, kind: 'testudo', ids },
      ...ids.map((id): SimEvent => ({ tick: 3, e: 'testudo', id, phase: 'closing' })),
      ...ids.map((id): SimEvent => ({ tick: 11, e: 'testudo', id, phase: 'closed' })),
    ];
    const s = setup(events, { reduceMotion: true });
    runTo(s, 20);
    frames(s, 30);
    const front = s.art.views.get(1)!;
    expect(front.lastPose!.x).toBeCloseTo(500 - 10, 1);
    expect(front.poses.at(-1)?.stand).toBe('hold_front');
    expect(front.plays.filter((c) => c.startsWith('lock_'))).toEqual([]);
    s.view.destroy();
  });
});
