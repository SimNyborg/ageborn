/**
 * The persistent signature tells in the battle view (DESIGN A18.17, queue items 51 and 52, drop 1): the formation band
 * and glyph, the state pips (charging, aiming, the raid glyph), the sight line of an aimed shot, the charge trail and
 * lean, the Cover stance, the raider's weave. Each comes and goes with the sim's events; live content draws none of them
 * (the release switch, A18.17.13). Fake art and audio; the drop-1 fields are put on live cards by hand (`withDrop1`).
 */
import type { MatchConfig, SimEvent } from '@/contracts';
import { FakeArtProvider } from '@/contracts/fakes/art';
import { FakeAudio } from '@/contracts/fakes/audio';
import { FakeSim, fakeMatchConfig } from '@/contracts/fakes/sim';
import { Container, Graphics } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { BattleView } from '../battleView';
import type { LabelFactory } from '../feel/numbers';
import { STATE_ICON_CODE } from '../signatureFeel';
import type { ViewSettings } from '../types';
import { withDrop1 } from './drop1Content';
import { contentFor } from '@/content/drops';

/** The game before the signature drops (drop 0): the live game until drop 1 ships, then measurable by name. */
const content = contentFor({ signatures: 0 });

type FakeUnit = ReturnType<FakeArtProvider['createUnit']>;
interface PoseSpy {
  poses: { stand: string | null; move: string | null }[];
  visualId: string;
}

/** Fake art whose unit views answer the duck-typed pose hooks (`hasPose` for the charge clip when `charge` is set). */
class PoseArt extends FakeArtProvider {
  readonly views = new Map<string, FakeUnit & PoseSpy>();
  constructor(
    private readonly hooks: boolean,
    private readonly charge = false,
  ) {
    super();
  }
  override createUnit(o: Parameters<FakeArtProvider['createUnit']>[0]): FakeUnit {
    const v = super.createUnit(o) as FakeUnit & PoseSpy & Record<string, unknown>;
    v.poses = [];
    if (this.hooks) {
      v['setPoses'] = (p: { stand: string | null; move: string | null }) => v.poses.push(p);
      v['hasPose'] = (name: string) => this.charge && name === 'charge';
    }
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

const spawn = (id: number, side: 0 | 1, card: string, x: number): SimEvent => ({ tick: 1, e: 'unitSpawned', id, side, card, x, summoned: false, level: 1 });

/** A wall of two shields, a charging tusker, a raider passing an enemy slinger, and an enemy bowman aiming at the wall. */
const SPAWNS: SimEvent[] = [spawn(1, 0, 'hide_shield', 520_000), spawn(2, 0, 'shield_bearer', 490_000), spawn(3, 1, 'belly_bowman', 760_000), spawn(4, 0, 'tuskback', 380_000), spawn(5, 0, 'torch_runner', 640_000), spawn(6, 1, 'pebbler', 660_000)];
const DROP1_EVENTS: SimEvent[] = [
  { tick: 2, e: 'formed', side: 0, kind: 'shieldWall', ids: [1, 2] },
  { tick: 2, e: 'charged', id: 4, on: true },
  { tick: 3, e: 'attackStarted', id: 3, targetId: 1, windupTicks: 30, attackIndex: 0 },
  { tick: 4, e: 'raidPast', id: 5, pastId: 6, x: 640_000 },
  { tick: 33, e: 'projectileFired', pid: 50, from: 3, targetId: 1, toX: 520_000, travelTicks: 5, visualId: 'proj.bolt' },
  { tick: 40, e: 'charged', id: 4, on: false },
  { tick: 41, e: 'unformed', side: 0, kind: 'shieldWall', ids: [1, 2] },
  { tick: 80, e: 'queueChanged', side: 0 },
];

function setup(o: { live?: boolean; hooks?: boolean; charge?: boolean; settings?: Partial<ViewSettings>; events?: SimEvent[] } = {}) {
  const config: MatchConfig = { ...fakeMatchConfig(), content: o.live ? content : withDrop1(content) };
  const events = o.events ?? (o.live ? [...SPAWNS, { tick: 3, e: 'attackStarted', id: 3, targetId: 1, windupTicks: 30, attackIndex: 0 } as SimEvent, { tick: 80, e: 'queueChanged', side: 0 } as SimEvent] : [...SPAWNS, ...DROP1_EVENTS]);
  const sim = new FakeSim({ events, config });
  const art = new PoseArt(o.hooks ?? false, o.charge ?? false);
  const view = new BattleView({ sim, art, audio: new FakeAudio(), labelFactory: labels, settings: { graphics: 'high', ...o.settings } });
  view.resize(1280, 720);
  return { sim, art, view };
}

/** Steps the sim to `tick` (one tick per 50 ms of 60 fps frames), rendering every frame. */
function runTo(s: ReturnType<typeof setup>, tick: number): void {
  let acc = 0;
  for (let f = 0; f < 2000 && s.sim.state.tick < tick; f++) {
    acc += 1000 / 60;
    while (acc >= 50 && s.sim.state.tick < tick) {
      acc -= 50;
      s.view.onEvents(s.sim.step([]));
    }
    s.view.render(acc / 50, 1000 / 60);
  }
  s.view.render(0, 1000 / 60);
}

function frames(s: ReturnType<typeof setup>, n: number): void {
  for (let i = 0; i < n; i++) s.view.render(0, 1000 / 60);
}

function aimLines(view: BattleView): Graphics {
  const g = view.layers.vfx.children.find((c) => c.label === 'sigAimLines');
  if (!(g instanceof Graphics)) throw new Error('no sight line graphics');
  return g;
}

const SIG_IDS = ['fx.formation_band', 'fx.formation_glyph', 'fx.state_icon', 'fx.momentum_trail', 'fx.aim_line', 'fx.raider_trail'];

describe('signatures in the battle view: live content (A18.17.13)', () => {
  it('a live battle draws no band, glyph, pip, sight line, trail, lean or stance', () => {
    const s = setup({ live: true, hooks: true });
    runTo(s, 20);
    for (const id of SIG_IDS) expect(s.art.effects(id), id).toEqual([]);
    expect(aimLines(s.view).bounds.width).toBe(0);
    for (const v of s.art.views.values()) {
      expect(v.poses, v.visualId).toEqual([]);
      expect(v.root.skew.x, v.visualId).toBe(0);
    }
    s.view.destroy();
  });
});

describe('signatures in the battle view: drop-1 content', () => {
  it('the Shield Wall shows its band and glyph while formed, and both go when it breaks', () => {
    const s = setup();
    // formed at tick 2: shown once it has stood 250 ms
    runTo(s, 6);
    expect(s.art.effects('fx.formation_band')).toHaveLength(0);
    runTo(s, 8);
    const band = s.art.effects('fx.formation_band');
    expect(band).toHaveLength(1);
    expect(band[0]).toMatchObject({ side: 0, kind: 0 });
    expect(s.art.effects('fx.formation_glyph')).toHaveLength(1);
    const ground = s.view.layers.ground.children[0];
    expect(ground?.label).toBe('fx.formation_band');
    expect(ground?.visible).toBe(true);
    // broken at tick 41: it lingers half a second (F1: a formation the sim breaks and forms again keeps its band),
    // then exits
    runTo(s, 49);
    expect(s.view.layers.ground.children.some((c) => c.label === 'fx.formation_band' && !c.destroyed)).toBe(true);
    runTo(s, 50);
    frames(s, 40);
    expect(s.view.layers.ground.children.some((c) => c.label === 'fx.formation_band' && !c.destroyed)).toBe(false);
    s.view.destroy();
  });

  it('a formation that stands a few ticks shows nothing; the same troops forming again keep its band and glyph', () => {
    const wall = (tick: number, e: 'formed' | 'unformed'): SimEvent => ({ tick, e, side: 0, kind: 'shieldWall', ids: [1, 2] }) as SimEvent;
    // a blink of 150 ms (a charge's Wedge between two charges does this), then a wall that breaks and forms again
    // within 200 ms, then a break for good
    const s = setup({ events: [...SPAWNS, wall(2, 'formed'), wall(5, 'unformed'), wall(20, 'formed'), wall(40, 'unformed'), wall(44, 'formed'), wall(60, 'unformed'), { tick: 120, e: 'queueChanged', side: 0 } as SimEvent] });
    runTo(s, 19);
    expect(s.art.effects('fx.formation_glyph')).toHaveLength(0);
    runTo(s, 58);
    // one band and one glyph for the wall from tick 20 to 60, its short break included
    expect(s.art.effects('fx.formation_glyph')).toHaveLength(1);
    expect(s.art.effects('fx.formation_band')).toHaveLength(1);
    runTo(s, 70);
    frames(s, 40);
    expect(s.view.layers.bars.children.some((c) => c.label === 'fx.formation_glyph' && !c.destroyed)).toBe(false);
    s.view.destroy();
  });

  it('each unit shows its pip: charging, aiming, the raid glyph; the aim and charge pips go when they end', () => {
    const s = setup();
    runTo(s, 5);
    const kinds = s.art.effects('fx.state_icon').map((o) => o['kind']);
    expect(kinds).toEqual(expect.arrayContaining([STATE_ICON_CODE.charging, STATE_ICON_CODE.aiming, STATE_ICON_CODE.raid]));
    const pips = (): number => s.view.layers.bars.children.filter((c) => c.label === 'fx.state_icon' && !c.destroyed && c.visible).length;
    expect(pips()).toBe(3);
    runTo(s, 45);
    frames(s, 30);
    // the raider keeps its glyph; the shot left and the charge ended
    expect(pips()).toBe(1);
    s.view.destroy();
  });

  it('troops charging in a Wedge carry its glyph alone: no charging pip blinks before it, or after it, in that charge', () => {
    const tusk2 = spawn(7, 0, 'tuskback', 340_000);
    const s = setup({
      events: [
        ...SPAWNS,
        tusk2,
        // the sim forms a Wedge in the tick after its troops begin to charge
        { tick: 2, e: 'charged', id: 4, on: true },
        { tick: 2, e: 'charged', id: 7, on: true },
        { tick: 3, e: 'formed', side: 0, kind: 'wedge', ids: [4, 7] },
        // the front rider hits: the Wedge breaks, the rider behind charges on a few ticks
        { tick: 30, e: 'charged', id: 4, on: false },
        { tick: 31, e: 'unformed', side: 0, kind: 'wedge', ids: [4, 7] },
        { tick: 45, e: 'charged', id: 7, on: false },
        // a new charge, alone
        { tick: 60, e: 'charged', id: 7, on: true },
        { tick: 80, e: 'charged', id: 7, on: false },
        { tick: 90, e: 'queueChanged', side: 0 },
      ] as SimEvent[],
    });
    const shownPips = (): number => s.view.layers.bars.children.filter((c) => c.label === 'fx.state_icon' && !c.destroyed && c.visible).length;
    const glyphs = (): number => s.view.layers.bars.children.filter((c) => c.label === 'fx.formation_glyph' && !c.destroyed).length;
    const chargePipsMade = (): number => s.art.effects('fx.state_icon').filter((o) => o['kind'] === STATE_ICON_CODE.charging).length;
    // charging, the Wedge formed but not yet shown: only the raider's pip
    runTo(s, 5);
    expect(glyphs()).toBe(0);
    expect(shownPips()).toBe(1);
    // the Wedge shows: its glyph, and still only the raider's pip; no charging pip was ever made
    runTo(s, 12);
    frames(s, 30);
    expect(glyphs()).toBe(1);
    expect(shownPips()).toBe(1);
    expect(chargePipsMade()).toBe(0);
    // the Wedge broke at the first hit; the rider behind charges on, still with no pip of its own (the Wedge marked
    // this charge: a pip now would blink)
    runTo(s, 44);
    frames(s, 30);
    expect(shownPips()).toBe(1);
    expect(chargePipsMade()).toBe(0);
    // its next charge, alone, carries its pip
    runTo(s, 64);
    expect(chargePipsMade()).toBe(1);
    expect(shownPips()).toBe(2);
    s.view.destroy();
  });

  it("a lone charger's pip stays through a Wedge that never shows (a blink of the sim's Wedge)", () => {
    const tusk2 = spawn(7, 0, 'tuskback', 340_000);
    const s = setup({
      events: [
        ...SPAWNS,
        tusk2,
        { tick: 2, e: 'charged', id: 4, on: true },
        { tick: 10, e: 'charged', id: 7, on: true },
        { tick: 11, e: 'formed', side: 0, kind: 'wedge', ids: [4, 7] },
        { tick: 13, e: 'unformed', side: 0, kind: 'wedge', ids: [4, 7] },
        { tick: 40, e: 'charged', id: 4, on: false },
        { tick: 40, e: 'charged', id: 7, on: false },
        { tick: 90, e: 'queueChanged', side: 0 },
      ] as SimEvent[],
    });
    const chargePipsMade = (): number => s.art.effects('fx.state_icon').filter((o) => o['kind'] === STATE_ICON_CODE.charging).length;
    runTo(s, 8);
    expect(chargePipsMade()).toBe(1);
    // the blink: the first charger keeps its pip (made once), the second gets its own once the blink is over
    runTo(s, 30);
    expect(chargePipsMade()).toBe(2);
    expect(s.art.effects('fx.formation_glyph')).toHaveLength(0);
    s.view.destroy();
  });

  it('a lone shield lays its Cover zone behind it while a friendly shooter stands in its 60 lu; a wall reaches 100', () => {
    const zones = (v: BattleView): Container[] => v.layers.ground.children.filter((c): c is Container => c.label === 'fx.cover_zone' && !c.destroyed && c.visible);
    const shield = spawn(1, 0, 'hide_shield', 520_000);
    // a slinger 40 lu behind the lone shield: covered (after 200 ms the zone shows, from the shield back over 60 lu)
    const near = setup({ events: [shield, spawn(2, 0, 'pebbler', 480_000), { tick: 90, e: 'queueChanged', side: 0 } as SimEvent] });
    runTo(near, 2);
    frames(near, 4);
    expect(zones(near.view)).toHaveLength(0);
    runTo(near, 8);
    frames(near, 20);
    const z = zones(near.view);
    expect(z).toHaveLength(1);
    expect(near.art.effects('fx.cover_zone')[0]).toMatchObject({ side: 0 });
    // it lies at the shield and runs back down the lane (the part's own way for a troop facing right), 60 lu long
    expect(z[0]?.scale.x).toBeCloseTo(0.6, 2);
    near.view.destroy();
    // a slinger 80 lu behind a lone shield is out of its reach; one ahead of it is not covered at all
    for (const x of [440_000, 560_000]) {
      const far = setup({ events: [shield, spawn(2, 0, 'pebbler', x), { tick: 90, e: 'queueChanged', side: 0 } as SimEvent] });
      runTo(far, 12);
      frames(far, 20);
      expect(zones(far.view), String(x)).toHaveLength(0);
      far.view.destroy();
    }
    // in a Shield Wall the same slinger 80 lu behind the front shield stands in the wall's reach (100 lu behind each)
    const wall = setup({
      events: [shield, spawn(3, 0, 'shield_bearer', 494_000), spawn(2, 0, 'pebbler', 440_000), { tick: 2, e: 'formed', side: 0, kind: 'shieldWall', ids: [1, 3] } as SimEvent, { tick: 90, e: 'queueChanged', side: 0 } as SimEvent],
    });
    runTo(wall, 16);
    frames(wall, 30);
    const w = zones(wall.view);
    expect(w).toHaveLength(1);
    // from the front shield back past the rear one's reach: 26 + 100 lu
    expect(w[0]?.scale.x).toBeCloseTo(1.26, 1);
    wall.view.destroy();
  });

  it('two formations of one kind standing end to end show one glyph, over the frontmost, and both bands', () => {
    const phalanx = (tick: number, e: 'formed' | 'unformed', ids: number[]): SimEvent => ({ tick, e, side: 0, kind: 'phalanx', ids }) as SimEvent;
    const s = setup({
      events: [...SPAWNS, spawn(8, 0, 'bonker', 466_000), spawn(9, 0, 'bonker', 442_000), phalanx(2, 'formed', [1, 2]), phalanx(2, 'formed', [8, 9]), phalanx(40, 'unformed', [1, 2]), { tick: 90, e: 'queueChanged', side: 0 } as SimEvent],
    });
    const visibleGlyphs = (): number => s.view.layers.bars.children.filter((c) => c.label === 'fx.formation_glyph' && !c.destroyed && c.visible).length;
    runTo(s, 12);
    frames(s, 2);
    expect(s.art.effects('fx.formation_glyph')).toHaveLength(2);
    expect(s.art.effects('fx.formation_band')).toHaveLength(2);
    expect(visibleGlyphs()).toBe(1);
    // the front one broke: the one behind shows its own glyph
    runTo(s, 52);
    frames(s, 40);
    expect(visibleGlyphs()).toBe(1);
    expect(s.view.layers.bars.children.filter((c) => c.label === 'fx.formation_glyph' && !c.destroyed)).toHaveLength(1);
    s.view.destroy();
  });

  it('the sight line and the reticle run for the whole aim; the line goes with the shot, the reticle locks', () => {
    const s = setup();
    const reticle = (): number => s.view.layers.vfx.children.filter((c) => c.label === 'fx.aim_line' && !c.destroyed).length;
    runTo(s, 4);
    expect(reticle()).toBe(1);
    runTo(s, 10);
    const g = aimLines(s.view);
    expect(g.bounds.width).toBeGreaterThan(100);
    // one reticle for the aim, made when it began, closing over the whole wind-up (30 ticks; never made again)
    const made = s.art.effects('fx.aim_line');
    expect(made).toHaveLength(1);
    expect(made[0]).toMatchObject({ side: 1 });
    expect(made[0]?.['durationMs']).toBeGreaterThan(1300);
    runTo(s, 34);
    frames(s, 2);
    expect(g.bounds.width).toBe(0);
    frames(s, 30);
    expect(reticle()).toBe(0);
    s.view.destroy();
  });

  it('a stun that spoils the aim breaks the reticle at once', () => {
    const s = setup();
    runTo(s, 10);
    s.view.onEvents([{ tick: 10, e: 'statusApplied', id: 3, kind: 'stun', ms: 1000, frozen: false }]);
    frames(s, 2);
    expect(aimLines(s.view).bounds.width).toBe(0);
    frames(s, 22);
    expect(s.view.layers.vfx.children.filter((c) => c.label === 'fx.aim_line' && !c.destroyed)).toHaveLength(0);
    s.view.destroy();
  });

  it('a charging troop trails dust and leans into the run without a charge clip, then straightens', () => {
    const s = setup();
    runTo(s, 12);
    // the trail is re-emitted through the particle pool every 240 ms while the charge runs
    const trails = s.art.effects('fx.momentum_trail');
    expect(trails.length).toBeGreaterThanOrEqual(2);
    // the tusker is a large body: the bigger trail
    expect(trails[0]).toMatchObject({ dir: 1, size: 1 });
    const tusk = s.art.views.get('unit.tuskback');
    expect(tusk).toBeDefined();
    // side 0 runs right: the body shears forward (negative skew about the feet), 7 degrees at full lean
    expect(tusk!.root.skew.x).toBeCloseTo((-7 * Math.PI) / 180, 3);
    runTo(s, 42);
    frames(s, 20);
    expect(tusk!.root.skew.x).toBe(0);
    const after = s.art.effects('fx.momentum_trail').length;
    runTo(s, 60);
    expect(s.art.effects('fx.momentum_trail').length).toBe(after);
    s.view.destroy();
  });

  it('a view with the pose hooks gets the Cover stance and the charge clip, and no lean', () => {
    const s = setup({ hooks: true, charge: true });
    runTo(s, 12);
    expect(s.art.views.get('unit.hide_shield')?.poses.at(-1)).toEqual({ stand: 'shield_lock', move: null });
    expect(s.art.views.get('unit.shield_bearer')?.poses.at(-1)).toEqual({ stand: 'shield_lock', move: null });
    const tusk = s.art.views.get('unit.tuskback');
    expect(tusk?.poses.at(-1)).toEqual({ stand: null, move: 'charge' });
    expect(tusk?.root.skew.x).toBe(0);
    runTo(s, 42);
    frames(s, 2);
    // the charge ended: the walk comes back; the shield stays locked (a Cover troop always stands in its stance)
    expect(tusk?.poses.at(-1)).toEqual({ stand: null, move: null });
    expect(s.art.views.get('unit.hide_shield')?.poses.at(-1)).toEqual({ stand: 'shield_lock', move: null });
    // a view never asked keeps playing as before
    expect(s.art.views.get('unit.pebbler')?.poses).toEqual([]);
    s.view.destroy();
  });

  it('the Firing Line\'s front member kneels and the Square levels its bayonets (built in drop 1, on in drop 2)', () => {
    const s = setup({ hooks: true });
    runTo(s, 3);
    s.view.onEvents([
      { tick: 3, e: 'formed', side: 0, kind: 'firingLine', ids: [4, 1] },
      { tick: 3, e: 'formed', side: 1, kind: 'square', ids: [6, 3] },
    ]);
    frames(s, 2);
    expect(s.art.views.get('unit.tuskback')?.poses.at(-1)?.stand).toBe('kneel_fire');
    expect(s.art.views.get('unit.pebbler')?.poses.at(-1)?.stand).toBe('square');
    expect(s.art.views.get('unit.belly_bowman')?.poses.at(-1)?.stand).toBe('square');
    s.view.destroy();
  });

  it('a raider ducks and weaves past the shooter for 200 ms, then runs on its row', () => {
    const s = setup();
    runTo(s, 3);
    frames(s, 2);
    const raider = s.art.views.get('unit.torch_runner')!;
    const row = raider.lastPose!.y;
    runTo(s, 4);
    let most = 0;
    let crouch = 1;
    for (let i = 0; i < 12; i++) {
      s.view.render(0.1 * i, 1000 / 60);
      most = Math.max(most, Math.abs(raider.lastPose!.y - row));
      crouch = Math.min(crouch, raider.root.scale.y);
    }
    expect(most).toBeGreaterThan(6);
    expect(crouch).toBeLessThan(0.95);
    runTo(s, 12);
    frames(s, 2);
    expect(raider.lastPose!.y).toBeCloseTo(row, 3);
    expect(raider.root.scale.y).toBe(1);
    s.view.destroy();
  });

  it('Reduce motion keeps the pips, the band and the lean, and halves the weave', () => {
    const s = setup({ settings: { reduceMotion: true } });
    runTo(s, 12);
    expect(s.art.effects('fx.state_icon').every((o) => o['reduce'] === 1)).toBe(true);
    expect(s.art.effects('fx.formation_band')[0]?.['reduce']).toBe(1);
    expect(s.art.views.get('unit.tuskback')!.root.skew.x).not.toBe(0);
    // no trail at all
    expect(s.art.effects('fx.momentum_trail')).toEqual([]);
    s.view.destroy();
  });
});

describe('signatures in the battle view: the stagger (F1)', () => {
  it('a stagger\'s daze plays over the bars layer, where a formation\'s glyph sits, and the blow\'s effects stay under it', () => {
    const hitEv = { tick: 11, e: 'hit', targetId: 1, sourceId: 2, sourceCard: 'bonker', castId: null, sourceKind: 'unit', damage: 1700, shieldAbsorbed: 0, heavy: false, modBp: 10000, x: 500_000, dmgType: 'blunt' } as SimEvent;
    const events: SimEvent[] = [
      spawn(1, 0, 'bonker', 500_000),
      spawn(2, 1, 'bonker', 530_000),
      { tick: 5, e: 'attackStarted', id: 2, targetId: 1, windupTicks: 6, attackIndex: 0, shove: true },
      hitEv,
      { tick: 11, e: 'knockback', id: 1, fromX: 500_000, toX: 500_000 },
    ];
    const s = setup({ events });
    let seen = false;
    for (let f = 0; f < 400 && !seen; f++) {
      if (s.sim.state.tick < 11) s.view.onEvents(s.sim.step([]));
      seen = s.view.layers.bars.children.some((c) => c.label === 'fx.stagger_daze');
      if (!seen) s.view.render(0, 1000 / 60);
    }
    expect(seen).toBe(true);
    expect(s.view.layers.vfx.children.some((c) => c.label === 'fx.stagger_daze')).toBe(false);
  });
});
