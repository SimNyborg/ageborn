import { describe, expect, it, vi } from 'vitest';
import { UtilityController } from '@/ai';
import type { FakeAudio } from '@/contracts/fakes/audio';
import { FixedClock } from '@/contracts/fakes/clock';
import { AppController, ART_WAIT_MS, COUNTDOWN_FIGHT_MS, COUNTDOWN_LATE_MS, COUNTDOWN_STEP_MS, QUICK_BATTLE_GENERAL } from '../controller';
import { difficultyTier } from '../matchSetup';
import { buildServices, DEFAULT_CHOICE } from '../services';
import { ManualScheduler, settle, slowArt, slowScreen } from './helpers';

/** The controller's own flow without meta and save (the meta screens are tested in metaUi.test.ts). */
const NO_META = { ...DEFAULT_CHOICE, save: 'memory', meta: 'none' } as const;

async function controller() {
  const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
  const c = new AppController(services, { save: null, autopilot: true, delay: async () => undefined });
  return { c, services };
}

/** Runs the battle on screen to its end and lets the end flow settle. */
async function finish(c: AppController): Promise<void> {
  const r = c.route.value;
  if (r.id !== 'battle') throw new Error(`not in battle: ${r.id}`);
  r.battle.session.fastForward(20 * 60 * 12);
  for (let i = 0; i < 10 && c.route.value.id === 'battle'; i += 1) await Promise.resolve();
}

describe('AppController: the first session (A8, A9 flow)', () => {
  it('title shows match 1 waiting behind Play; one tap starts it', async () => {
    const { c } = await controller();
    c.showTitle();
    const r = c.route.value;
    expect(r.id).toBe('title');
    if (r.id !== 'title') return;
    expect(r.battle?.setup.opponent.generalId).toBe('grogg');
    expect(r.battle?.session.status.value).toBe('ready');
    c.play();
    expect(c.route.value.id).toBe('battle');
    expect(r.battle?.session.status.value).toBe('running');
    // building the app and the title's battle: well under the 5 s default alone, past it under a loaded machine (review 3b, NIT 5)
  }, 30_000);

  it('match 1 → result → match 2 → result → onboarding done, replays kept', async () => {
    const { c, services } = await controller();
    c.showTitle();
    c.play();
    await finish(c);
    const r1 = c.route.value;
    expect(r1.id).toBe('result');
    if (r1.id !== 'result') return;
    expect(r1.result.input.outcome.winner).toBe(0);
    expect(r1.result.setup.matchNumber).toBe(1);
    expect(c.step.value).toBe('capsule1');

    c.next();
    expect(c.step.value).toBe('match2');
    const r2 = c.route.value;
    expect(r2.id).toBe('battle');
    if (r2.id !== 'battle') return;
    expect(r2.battle.setup.opponent).toMatchObject({ generalId: 'pip', tier: 0, isAI: true, format: 'short' });
    await finish(c);
    expect(c.route.value.id).toBe('result');
    expect(c.step.value).toBe('capsule2');
    c.next();
    expect(c.step.value).toBe('home');
    // After onboarding the start screen keeps the training match vs Old Grogg waiting (Phase 2a).
    const r3 = c.route.value;
    expect(r3.id).toBe('title');
    if (r3.id === 'title') expect(r3.battle?.setup).toMatchObject({ mode: 'tutorial', matchNumber: 1, opponent: { generalId: 'grogg', isAI: true } });
    expect(services.saveStore.loadReplays()).toHaveLength(2);
    expect(c.replays.value).toHaveLength(2);
    expect(services.eventLog.entries().filter((e) => e.kind === 'matchEnd')).toHaveLength(2);
  }, 60_000);

  it('a lost match 2 offers a retry, and Next still moves on (A8 "a loss still gives rewards plus a retry")', async () => {
    const { c } = await controller();
    c.showTitle();
    c.play();
    await finish(c);
    c.next();
    const m2 = c.route.value;
    if (m2.id !== 'battle') throw new Error('match 2 should be running');
    // Retreat (a loss) a minute in; it is open from the start since 2026-10-07 (A2.10).
    m2.battle.session.fastForward(20 * 62);
    expect(m2.battle.session.status.value).toBe('running');
    m2.battle.session.issue({ t: 'retreat', side: 0 });
    await finish(c);
    const lost = c.route.value;
    if (lost.id !== 'result') throw new Error('result expected');
    expect(lost.result.input.outcome).toMatchObject({ winner: 1, reason: 'retreat' });
    expect(c.canRetry(lost.result)).toBe(true);
    expect(c.step.value).toBe('capsule2');

    c.retry();
    const again = c.route.value;
    if (again.id !== 'battle') throw new Error('the retry should be running');
    expect(again.battle.setup).toMatchObject({ mode: 'tutorial', matchNumber: 2, opponent: { generalId: 'pip', isAI: true } });
    expect(again.battle.session.status.value).toBe('running');
    await finish(c);
    expect(c.route.value.id).toBe('result');
    expect(c.step.value).toBe('capsule2');
    c.next();
    expect(c.step.value).toBe('home');
  }, 60_000);

  it('names the player from i18n before a save exists (no hard-coded label)', async () => {
    const { c, services } = await controller();
    c.showTitle();
    const r = c.route.value;
    if (r.id !== 'title' || !r.battle) throw new Error('match 1 should wait on the title');
    expect(r.battle.setup.config.sides[0].label).toBe(services.i18n.t('app.you'));
    expect(r.battle.setup.config.sides[1].label).toBe(services.i18n.t('general.grogg.name'));
  });

  it('Quick Battle: Short War vs an AI General at Normal (tier IV); play again, replay, quit', async () => {
    const { c, services } = await controller();
    const b = c.quickBattle('short');
    expect(b.setup.opponent).toMatchObject({ generalId: QUICK_BATTLE_GENERAL, tier: difficultyTier(services.content), isAI: true, format: 'short' });
    expect(b.session.status.value).toBe('running');
    await finish(c);
    const r = c.route.value;
    expect(r.id).toBe('result');
    if (r.id !== 'result') return;
    c.watchReplay(r.result.replay);
    expect(c.route.value.id).toBe('replay');
    c.home();
    expect(c.route.value.id).toBe('title');
    const again = c.quickBattle('standard');
    expect(again.setup.config.format).toBe('standard');
    c.quit();
    expect(again.session.status.value).toBe('disposed');
  }, 60_000);

  it('the start screen offers the training match vs Old Grogg at any step; Play again replays it', async () => {
    const { c } = await controller();
    const b = c.training();
    expect(b.setup).toMatchObject({ mode: 'tutorial', matchNumber: 1, brain: { kind: 'grogg' }, opponent: { generalId: 'grogg', isAI: true } });
    expect(c.route.value.id).toBe('battle');
    await finish(c);
    expect(c.route.value.id).toBe('result');
    c.playAgain();
    const again = c.route.value;
    if (again.id !== 'battle') throw new Error('the training match should run again');
    expect(again.battle.setup.opponent.generalId).toBe('grogg');
    expect(again.battle).not.toBe(b);
  }, 60_000);

  it('sets the A14.3 music cues: menu on the title, the first age in battle, stop on quit', async () => {
    const services = await buildServices({ choice: { ...NO_META, audio: 'fake' }, clock: new FixedClock() });
    const audio = services.audio as FakeAudio;
    const c = new AppController(services, { save: null, delay: async () => undefined });
    c.showTitle();
    c.quickBattle('short');
    c.quit();
    const music = audio.calls.filter((x) => x.method === 'music.setCue' || x.method === 'music.stop');
    expect(music).toEqual([
      { method: 'music.setCue', cue: 'music.menu', o: { fadeMs: 600 } },
      { method: 'music.setCue', cue: 'music.stone', o: { fadeMs: 600 } },
      { method: 'music.stop', fadeMs: 600 },
      { method: 'music.setCue', cue: 'music.menu', o: { fadeMs: 600 } },
    ]);
  });

  it('the dev autopilot plays the player side with the real AI outside the tutorial (B13)', async () => {
    const { c } = await controller();
    const b = c.quickBattle('short');
    const bots = (b.session as unknown as { bots: { side: number; controller: unknown }[] }).bots;
    expect(bots.map((x) => x.side).sort()).toEqual([0, 1]);
    expect(bots.find((x) => x.side === 0)?.controller).toBeInstanceOf(UtilityController);
    await finish(c);
    const r = c.route.value;
    if (r.id !== 'result') throw new Error('result expected');
    expect(r.result.replay.commands.some((x) => x.side === 0)).toBe(true);
  }, 60_000);
});

describe('AppController: a battle waits for its unit sheets (G7, Safari memory)', () => {
  it('the clock starts once the sheets are in, so no unit appears without its art', async () => {
    const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
    const art = slowArt();
    const c = new AppController(services, { save: null, autopilot: true, delay: async () => undefined, createView: art.view });
    c.showTitle();
    c.play();
    const r = c.route.value;
    if (r.id !== 'battle') throw new Error('battle expected');
    expect(r.battle.session.status.value).toBe('ready');
    art.done();
    await Promise.resolve();
    await Promise.resolve();
    expect(r.battle.session.status.value).toBe('running');
  });

  it('the dev fast-forward starts it at once; the late art then starts nothing twice', async () => {
    const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
    const art = slowArt();
    const c = new AppController(services, { save: null, autopilot: true, delay: async () => undefined, createView: art.view });
    c.showTitle();
    c.play();
    const r = c.route.value;
    if (r.id !== 'battle') throw new Error('battle expected');
    c.startNow();
    expect(r.battle.session.status.value).toBe('running');
    r.battle.session.pause();
    art.done();
    await Promise.resolve();
    await Promise.resolve();
    // the waiting start was dropped: the paused battle stays paused
    expect(r.battle.session.status.value).toBe('paused');
  });

  it('starts anyway after ART_WAIT_MS (a sheet still missing then draws its fallback)', async () => {
    vi.useFakeTimers();
    try {
      const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
      const art = slowArt();
      const c = new AppController(services, { save: null, autopilot: true, delay: async () => undefined, createView: art.view });
      c.showTitle();
      c.play();
      const r = c.route.value;
      if (r.id !== 'battle') throw new Error('battle expected');
      await vi.advanceTimersByTimeAsync(ART_WAIT_MS - 100);
      expect(r.battle.session.status.value).toBe('ready');
      await vi.advanceTimersByTimeAsync(200);
      expect(r.battle.session.status.value).toBe('running');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('AppController: Pause while the art loads (the battle is on screen with its HUD meanwhile)', () => {
  /** A Quick Battle with its countdown whose decks' sheets load until `art.done()`. */
  async function waiting() {
    const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
    const art = slowArt();
    const c = new AppController(services, { save: null, countdown: true, delay: async () => undefined, createView: art.view });
    const b = c.quickBattle('short');
    expect(b.session.status.value).toBe('ready');
    expect(b.countdown.value).toBe(-1);
    return { c, b, art };
  }

  it('a pause opens the pause menu at once; the battle starts paused when its art is in, without its countdown', async () => {
    const { c, b, art } = await waiting();
    c.pauseBattle(b);
    expect(b.session.status.value).toBe('paused');
    art.done();
    await settle();
    expect(b.session.status.value).toBe('paused');
    expect(b.countdown.value).toBe(-1);
    b.session.advance(500);
    expect(b.session.sim.state.tick).toBe(0);
    // Resume runs it at once, as after a pause during the countdown
    b.session.resume();
    expect(b.session.status.value).toBe('running');
    b.session.advance(100);
    expect(b.session.sim.state.tick).toBe(2);
    c.dispose();
  });

  it('Resume during the wait closes the menu; the battle starts with its countdown once the art is in', async () => {
    const { c, b, art } = await waiting();
    vi.useFakeTimers();
    try {
      b.session.pause();
      b.session.resume();
      expect(b.session.status.value).toBe('ready');
      art.done();
      await settle();
      expect(b.countdown.value).toBe(3);
      await vi.advanceTimersByTimeAsync(COUNTDOWN_STEP_MS * 3);
      expect(b.session.status.value).toBe('running');
      c.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it('Restart and Quit work from the menu during the wait', async () => {
    const { c, b } = await waiting();
    b.session.pause();
    const again = c.quickBattle('short');
    expect(b.session.status.value).toBe('disposed');
    expect(again).not.toBe(b);
    expect(again.session.status.value).toBe('ready');
    again.session.pause();
    c.quit();
    expect(again.session.status.value).toBe('disposed');
    expect(c.route.value.id).toBe('title');
    c.dispose();
  });

  it('Retreat from the menu during the wait starts the battle at once and ends it as a Retreat', async () => {
    const { c, b, art } = await waiting();
    b.session.pause();
    c.retreat(b);
    expect(b.session.status.value).toBe('running');
    b.session.advance(50);
    expect(b.session.status.value).toBe('ended');
    expect(b.session.result?.input.outcome).toMatchObject({ winner: 1, reason: 'retreat' });
    expect(b.session.commands.filter((x) => x.side === 0)).toEqual([{ t: 'retreat', side: 0, tick: 1, seq: 1 }]);
    // the art landing later starts nothing
    art.done();
    await settle();
    expect(b.countdown.value).toBe(-1);
    c.dispose();
  });

  it('during the countdown a pause ends it and pauses the started battle (as before); a Retreat lands at once', async () => {
    const { c, b, art } = await waiting();
    art.done();
    await settle();
    expect(b.countdown.value).toBe(3);
    c.pauseBattle(b);
    expect(b.countdown.value).toBe(-1);
    expect(b.session.status.value).toBe('paused');
    b.session.resume();
    expect(b.session.status.value).toBe('running');
    const next = c.quickBattle('short');
    c.retreat(next);
    expect(next.session.status.value).toBe('running');
    next.session.advance(50);
    expect(next.session.result?.input.outcome.reason).toBe('retreat');
    c.dispose();
  });
});

describe('AppController: the countdown starts once the battle screen is on screen (review job 5 S2 a)', () => {
  /**
   * A Quick Battle with its countdown whose view has not drawn its first frames yet (`slowScreen`): with the art in
   * (VS warmed it, a Restart finds it) the countdown started with the route, under the view's set-up frame.
   */
  async function opening(art: 'in' | 'slow' = 'in') {
    const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
    const screen = slowScreen({ art });
    const c = new AppController(services, { save: null, countdown: true, delay: async () => undefined, createView: screen.view });
    const b = c.quickBattle('short');
    return { c, b, screen };
  }

  it('waits for the view\'s first frames, then runs "3", "2", "1" and starts the clock', async () => {
    vi.useFakeTimers();
    try {
      const { c, b, screen } = await opening();
      await settle();
      expect(b.countdown.value).toBe(-1);
      expect(b.session.status.value).toBe('ready');
      // the set-up frame can take seconds on a slow phone: the countdown has not begun meanwhile
      await vi.advanceTimersByTimeAsync(COUNTDOWN_STEP_MS * 3);
      expect(b.countdown.value).toBe(-1);
      screen.drawn();
      await settle();
      expect(b.countdown.value).toBe(3);
      await vi.advanceTimersByTimeAsync(COUNTDOWN_STEP_MS);
      expect(b.countdown.value).toBe(2);
      await vi.advanceTimersByTimeAsync(COUNTDOWN_STEP_MS);
      expect(b.countdown.value).toBe(1);
      expect(b.session.status.value).toBe('ready');
      await vi.advanceTimersByTimeAsync(COUNTDOWN_STEP_MS);
      expect(b.countdown.value).toBe(0);
      expect(b.session.status.value).toBe('running');
      c.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it('waits for the art first, then the frames, in either order', async () => {
    const first = await opening('slow');
    first.screen.artDone();
    await settle();
    expect(first.b.countdown.value).toBe(-1);
    first.screen.drawn();
    await settle();
    expect(first.b.countdown.value).toBe(3);
    first.c.dispose();

    // the frames drawn while the art still loads (a slow link): the countdown starts with the art
    const second = await opening('slow');
    second.screen.drawn();
    await settle();
    expect(second.b.countdown.value).toBe(-1);
    second.screen.artDone();
    await settle();
    expect(second.b.countdown.value).toBe(3);
    second.c.dispose();
  });

  it('a pause meanwhile opens the menu at once, and the battle starts paused once the frames are drawn', async () => {
    const { c, b, screen } = await opening();
    c.pauseBattle(b);
    expect(b.session.status.value).toBe('paused');
    screen.drawn();
    await settle();
    expect(b.countdown.value).toBe(-1);
    expect(b.session.status.value).toBe('paused');
    b.session.resume();
    expect(b.session.status.value).toBe('running');
    c.dispose();
  });

  it('the dev fast-forward and a Retreat start it at once; the frames drawn later start nothing twice', async () => {
    const { c, b, screen } = await opening();
    c.startNow();
    expect(b.session.status.value).toBe('running');
    b.session.pause();
    screen.drawn();
    await settle();
    expect(b.countdown.value).toBe(-1);
    expect(b.session.status.value).toBe('paused');
    c.dispose();

    const other = await opening();
    expect(other.b.countdown.value).toBe(-1);
    other.c.retreat(other.b);
    expect(other.b.session.status.value).toBe('running');
    other.b.session.advance(50);
    expect(other.b.session.result?.input.outcome.reason).toBe('retreat');
    other.screen.drawn();
    await settle();
    expect(other.b.countdown.value).toBe(-1);
    other.c.dispose();
  });

  it('a Restart or Quit meanwhile leaves no countdown behind', async () => {
    const { c, b, screen } = await opening();
    const again = c.quickBattle('short');
    expect(b.session.status.value).toBe('disposed');
    screen.drawn();
    await settle();
    expect(b.countdown.value).toBe(-1);
    // the same view factory: the new battle's frames are drawn too
    expect(again.countdown.value).toBe(3);
    c.quit();
    expect(c.route.value.id).toBe('title');
    c.dispose();
  });

  it('starts anyway after ART_WAIT_MS when no frame is drawn (a hidden page)', async () => {
    vi.useFakeTimers();
    try {
      const { c, b } = await opening();
      await vi.advanceTimersByTimeAsync(ART_WAIT_MS - 100);
      expect(b.countdown.value).toBe(-1);
      await vi.advanceTimersByTimeAsync(200);
      expect(b.countdown.value).toBe(3);
      c.dispose();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('AppController: the countdown steps on the battle\'s frames (review job 5 S2 a)', () => {
  /**
   * A Quick Battle with its countdown on a frame scheduler the test drives (`frame(ms)`): the view draws its first
   * frames, then the countdown runs; returns the frame times at which each number was first seen.
   */
  async function framed(art: 'in' | 'slow' = 'in') {
    const services = await buildServices({ choice: NO_META, clock: new FixedClock() });
    const screen = slowScreen({ art });
    const sched = new ManualScheduler();
    const c = new AppController(services, { save: null, countdown: true, delay: async () => undefined, createView: screen.view, scheduler: sched });
    const b = c.quickBattle('short');
    const seen: { t: number; cd: number; status: string }[] = [];
    let last = -1;
    /** Notes a changed number at the frame clock's time. */
    const note = (): void => {
      const cd = b.countdown.peek();
      if (cd !== last) seen.push({ t: sched.now(), cd, status: b.session.status.peek() });
      last = cd;
    };
    /** A frame `ms` after the last one; `late`: its callbacks run that much after it began. */
    const frame = (ms: number, late = 0): void => {
      sched.frame(ms, late);
      note();
    };
    /** The view's first frames are drawn: the countdown starts ("3"). */
    const shown = async (): Promise<void> => {
      screen.drawn();
      await settle();
      note();
    };
    return { c, b, sched, frame, shown, seen, artDone: screen.artDone };
  }

  it('an art wait that ends between frames starts the countdown in the next frame, and counts "3" from it', async () => {
    const { c, b, frame, shown, seen, artDone } = await framed('slow');
    frame(100);
    await shown();
    for (let i = 0; i < 5; i++) frame(100);
    // the decks' sheets land between frames, long after the last frame began (a long task meanwhile)
    artDone();
    await settle();
    expect(b.countdown.value).toBe(-1);
    expect(seen).toEqual([]);
    frame(100);
    expect(seen.map((x) => [x.t, x.cd])).toEqual([[700, 3]]);
    for (let i = 0; i < 30; i++) frame(100);
    const at = (cd: number) => seen.find((x) => x.cd === cd)!.t;
    expect(at(2) - at(3)).toBe(COUNTDOWN_STEP_MS);
    expect(at(1) - at(2)).toBe(COUNTDOWN_STEP_MS);
    c.dispose();
  });

  it('each number changes on the frame nearest its time, so heavy frames do not lengthen it', async () => {
    const { c, frame, shown, seen } = await framed();
    frame(250);
    await shown();
    // "3" was set in the frame that began at 250 ms; frames of 250 ms from there
    for (let i = 0; i < 16; i++) frame(250);
    const at = (cd: number) => seen.find((x) => x.cd === cd)?.t;
    expect(at(2)! - 250).toBe(750); // due at 700: the frame at 750 is nearer than the one at 500
    expect(at(1)! - 250).toBe(1500); // due at 1400
    expect(at(0)! - 250).toBe(2000); // due at 2100: 2000 and 2250 are as near, the earlier frame takes it
    expect(seen.find((x) => x.cd === 0)?.status).toBe('running');
    expect(at(-1)! - 250).toBe(2750); // "Fight!" stays 650 ms: due at 2750
    c.dispose();
  });

  it('at 60 fps each number shows its time to the frame', async () => {
    const { c, frame, shown, seen } = await framed();
    frame(1000 / 60);
    await shown();
    const t0 = 1000 / 60;
    for (let i = 0; i < 200; i++) frame(1000 / 60);
    const at = (cd: number) => seen.find((x) => x.cd === cd)!.t - t0;
    expect(Math.abs(at(2) - COUNTDOWN_STEP_MS)).toBeLessThanOrEqual(1000 / 120 + 0.01);
    expect(Math.abs(at(1) - 2 * COUNTDOWN_STEP_MS)).toBeLessThanOrEqual(1000 / 120 + 0.01);
    expect(Math.abs(at(0) - 3 * COUNTDOWN_STEP_MS)).toBeLessThanOrEqual(1000 / 120 + 0.01);
    expect(Math.abs(at(-1) - (3 * COUNTDOWN_STEP_MS + COUNTDOWN_FIGHT_MS))).toBeLessThanOrEqual(1000 / 120 + 0.01);
    c.dispose();
  });

  it('counts on the frames\' own times: a frame whose callbacks ran late does not lengthen "3"', async () => {
    const { c, frame, shown, seen } = await framed();
    // the frame "3" is set in: its callbacks ran 60 ms after it began (a long task before them, as after the set-up
    // frame); the frames after it run on time, 100 ms apart
    frame(100, 60);
    await shown();
    for (let i = 0; i < 30; i++) frame(100);
    const at = (cd: number) => seen.find((x) => x.cd === cd)!.t;
    expect(at(3)).toBe(100);
    expect(at(2) - at(3)).toBe(COUNTDOWN_STEP_MS); // counted from when the callbacks ran: 800
    expect(at(1) - at(2)).toBe(COUNTDOWN_STEP_MS);
    expect(at(0) - at(1)).toBe(COUNTDOWN_STEP_MS);
    c.dispose();
  });

  it('takes one step a frame: a long frame never skips a number', async () => {
    const { c, frame, shown, seen } = await framed();
    frame(100);
    await shown();
    frame(2000);
    expect(seen.map((x) => x.cd)).toEqual([3, 2]);
    frame(100);
    frame(100);
    expect(seen.map((x) => x.cd)).toEqual([3, 2, 1, 0]);
    c.dispose();
  });

  it('a timer takes a step when no frame does (a hidden page draws none)', async () => {
    vi.useFakeTimers();
    try {
      const { c, b, frame, shown } = await framed();
      frame(100);
      await shown();
      expect(b.countdown.value).toBe(3);
      await vi.advanceTimersByTimeAsync(COUNTDOWN_STEP_MS + COUNTDOWN_LATE_MS - 10);
      expect(b.countdown.value).toBe(3);
      await vi.advanceTimersByTimeAsync(20);
      expect(b.countdown.value).toBe(2);
      await vi.advanceTimersByTimeAsync(2 * (COUNTDOWN_STEP_MS + COUNTDOWN_LATE_MS));
      expect(b.countdown.value).toBe(0);
      expect(b.session.status.value).toBe('running');
      c.dispose();
    } finally {
      vi.useRealTimers();
    }
  });

  it('a pause during the countdown ends it: later frames step nothing', async () => {
    const { c, b, frame, shown, seen } = await framed();
    frame(100);
    await shown();
    frame(100);
    c.pauseBattle(b);
    expect(b.countdown.value).toBe(-1);
    expect(b.session.status.value).toBe('paused');
    for (let i = 0; i < 40; i++) frame(100);
    expect(seen.map((x) => x.cd)).toEqual([3, -1]);
    expect(b.session.status.value).toBe('paused');
    c.dispose();
  });
});
