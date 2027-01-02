import { describe, expect, it } from 'vitest';
import type { BotController, Command, Observation, OpponentSpec, SimEvent } from '@/contracts';
import { content } from '@/content';
import { fakeContent } from '@/contracts/fakes/content';
import { createFakeSim, fakeMatchConfig } from '@/contracts/fakes/sim';
import { buildReplay, createSim, replayMatch, SIM_VERSION, verifyReplay } from '@/sim';
import { InMemorySaveStore } from '@/contracts/fakes/saveStore';
import { createFallbackBot } from '../fallbackBot';
import { withLead } from '../leadSwitch';
import { generalOpponent, quickBattle } from '../matchSetup';
import { BattleSessionImpl, coveredVisibility, HUD_INTERVAL_MS, type BattleSessionOptions } from '../session';
import { UPRIGHT_QUERY } from '@/ui/components/upright';
import { FakeVisibility, ManualScheduler, RecordingView, profile } from './helpers';

const opponent: OpponentSpec = generalOpponent(fakeContent, { generalId: 'pip', displayName: 'AI Pip', tier: 0, level: 1, format: 'short', seed: 1 });

function fakeSession(o: Partial<BattleSessionOptions> = {}): { s: BattleSessionImpl; view: RecordingView; sim: ReturnType<typeof createFakeSim> } {
  const sim = createFakeSim();
  const view = new RecordingView();
  const s = new BattleSessionImpl({ sim, mode: 'skirmish', opponent, simVersion: 'test', view, ...o });
  return { s, view, sim };
}

/** A bot that records the ticks of the observations it receives and trains slot 0 once. */
class ProbeBot implements BotController {
  seen: number[] = [];
  constructor(
    readonly snapshotDelayTicks: number,
    private readonly out: (obs: Observation) => Command[] = () => [],
  ) {}
  onTick(obs: Observation): Command[] {
    this.seen.push(obs.tick);
    return this.out(obs);
  }
}

describe('BattleSession loop (DESIGN B6)', () => {
  it('a tick listener that throws stops neither the others nor the match; it is reported once (SMALL-FIXES-3 item 4)', () => {
    const { s, sim } = fakeSession();
    const seen: number[] = [];
    const errors: unknown[] = [];
    const real = console.error;
    console.error = (...a: unknown[]) => void errors.push(a);
    try {
      s.onTick(() => {
        throw new Error('a broken detector');
      });
      s.onTick((_e, live) => void seen.push(live.state.tick));
      s.start();
      s.advance(200);
    } finally {
      console.error = real;
    }
    expect(sim.state.tick).toBe(4);
    expect(seen).toEqual([1, 2, 3, 4]);
    expect(errors).toHaveLength(1);
  });

  it('runs one tick per 50 ms of game time, scaled by speed, and renders every frame', () => {
    const { s, view, sim } = fakeSession();
    s.start();
    s.advance(40);
    expect(sim.state.tick).toBe(0);
    s.advance(10);
    expect(sim.state.tick).toBe(1);
    s.setSpeed(2);
    s.advance(50);
    expect(sim.state.tick).toBe(3);
    s.setSpeed(1.5);
    s.advance(100);
    expect(sim.state.tick).toBe(6);
    expect(view.renders.length).toBe(4);
    expect(view.speed).toBe(1.5);
  });

  it('clamps a long frame to 250 ms (B6)', () => {
    const { s, sim } = fakeSession();
    s.start();
    s.advance(5000);
    expect(sim.state.tick).toBe(5);
  });

  it('adds no time during a global freeze (A12)', () => {
    const { s, view, sim } = fakeSession();
    s.start();
    view.frozen = true;
    s.advance(200);
    expect(sim.state.tick).toBe(0);
    view.frozen = false;
    s.advance(50);
    expect(sim.state.tick).toBe(1);
  });

  it('interpolation alpha is the accumulator remainder over 50 ms', () => {
    const { s, view } = fakeSession();
    s.start();
    s.advance(75);
    expect(view.renders.at(-1)?.alpha).toBeCloseTo(0.5);
  });

  it('pause stops time, resume continues; the view and HUD see the state', () => {
    const { s, view, sim } = fakeSession();
    expect(view.paused).toBe(true);
    s.start();
    expect(view.paused).toBe(false);
    expect(s.hud.value.paused).toBe(false);
    s.pause();
    expect(s.status.value).toBe('paused');
    expect(view.paused).toBe(true);
    s.advance(500);
    expect(sim.state.tick).toBe(0);
    s.resume();
    s.advance(100);
    expect(sim.state.tick).toBe(2);
  });

  it('auto-pauses when the tab is hidden and stays paused when it returns (C5 #20)', () => {
    const visibility = new FakeVisibility();
    const { s } = fakeSession({ visibility });
    s.start();
    visibility.set(true);
    expect(s.status.value).toBe('paused');
    expect(s.pauseReason).toBe('hidden');
    visibility.set(false);
    expect(s.status.value).toBe('paused');
    s.resume();
    expect(s.status.value).toBe('running');
    s.dispose();
    expect(visibility.listeners).toBe(0);
  });

  it('a battle that starts while the tab is hidden starts paused (its art loaded in the background, G7)', () => {
    const visibility = new FakeVisibility();
    const { s } = fakeSession({ visibility });
    visibility.set(true);
    expect(s.status.value).toBe('ready');
    s.start();
    expect(s.status.value).toBe('paused');
    expect(s.pauseReason).toBe('hidden');
    visibility.set(false);
    s.resume();
    expect(s.status.value).toBe('running');
    s.dispose();
  });

  it('pauses under the upright cover as under a hidden tab, and starts paused when the phone is upright (item 60)', () => {
    const subs = new Set<() => void>();
    const mq = { matches: false, addEventListener: (_t: string, cb: () => void) => subs.add(cb), removeEventListener: (_t: string, cb: () => void) => subs.delete(cb) };
    const turn = (upright: boolean): void => {
      mq.matches = upright;
      for (const cb of [...subs]) cb();
    };
    const tab = new FakeVisibility();
    const visibility = coveredVisibility(tab, UPRIGHT_QUERY, { matchMedia: () => mq as unknown as MediaQueryList });
    const { s } = fakeSession({ visibility });
    s.start();
    turn(true);
    expect(s.status.value).toBe('paused');
    expect(s.pauseReason).toBe('hidden');
    turn(false);
    expect(s.status.value).toBe('paused');
    s.resume();
    // a tab hidden and shown while sideways still pauses; the cover and the tab together report one change each way
    tab.set(true);
    expect(s.status.value).toBe('paused');
    s.resume();
    tab.set(false);
    s.dispose();
    expect(subs.size).toBe(0);
    expect(tab.listeners).toBe(0);
    // upright before the clock starts: it starts paused
    const second = fakeSession({ visibility });
    turn(true);
    second.s.start();
    expect(second.s.status.value).toBe('paused');
    second.s.dispose();
  });

  it("the player's pause before the start (the art wait, G7) pauses at once; the start keeps it paused, Resume runs it", () => {
    const { s, view, sim } = fakeSession();
    expect(s.status.value).toBe('ready');
    s.pause();
    expect(s.status.value).toBe('paused');
    expect(s.pauseReason).toBe('player');
    expect(s.hud.value.paused).toBe(true);
    s.advance(500);
    expect(sim.state.tick).toBe(0);
    // the art is in: the battle starts, paused
    s.start();
    expect(s.status.value).toBe('paused');
    expect(view.paused).toBe(true);
    s.advance(500);
    expect(sim.state.tick).toBe(0);
    s.issue({ t: 'train', side: 0, slot: 0 });
    s.resume();
    expect(s.status.value).toBe('running');
    expect(view.paused).toBe(false);
    expect(s.hud.value.paused).toBe(false);
    s.advance(100);
    expect(sim.state.tick).toBe(2);
    // a tap while paused was not queued, as in any pause
    expect(sim.received).toEqual([]);
    // started once: a late start changes nothing
    s.pause();
    s.start();
    expect(s.status.value).toBe('paused');
  });

  it('Resume before the start goes back to waiting: the clock runs once the start comes', () => {
    const { s, view, sim } = fakeSession();
    s.pause();
    s.resume();
    expect(s.status.value).toBe('ready');
    expect(s.pauseReason).toBeNull();
    expect(view.paused).toBe(true);
    s.advance(500);
    expect(sim.state.tick).toBe(0);
    s.start();
    expect(s.status.value).toBe('running');
    expect(view.paused).toBe(false);
    s.advance(100);
    expect(sim.state.tick).toBe(2);
  });

  it("only the player's pause holds a start: a hidden tab or the system before it changes nothing", () => {
    const { s } = fakeSession();
    s.pause('hidden');
    s.pause('system');
    expect(s.status.value).toBe('ready');
    expect(s.pauseReason).toBeNull();
    s.start();
    expect(s.status.value).toBe('running');
  });

  it("the HUD's button reads Pause while the clock waits to start, and Resume once paused (or ended)", () => {
    const { s } = fakeSession();
    expect(s.hud.value.paused).toBe(false);
    s.pause();
    expect(s.hud.value.paused).toBe(true);
    s.resume();
    expect(s.hud.value.paused).toBe(false);
    s.start();
    expect(s.hud.value.paused).toBe(false);
    s.fastForward(10_000);
    expect(s.status.value).toBe('ended');
    expect(s.hud.value.paused).toBe(true);
  });

  it('a battle paused before its start tells the platform nothing until it runs', () => {
    const calls: string[] = [];
    const platform = {
      init: async () => undefined,
      loadingFinished: () => calls.push('loaded'),
      gameplayStart: () => calls.push('start'),
      gameplayStop: () => calls.push('stop'),
      commercialBreak: async () => undefined,
      features: { reelReveal: true, externalLinks: true },
    };
    const { s } = fakeSession({ platform });
    s.pause();
    s.start();
    expect(calls).toEqual([]);
    s.resume();
    s.pause();
    expect(calls).toEqual(['start', 'stop']);
    const other = fakeSession({ platform }).s;
    other.pause();
    other.dispose();
    expect(calls).toEqual(['start', 'stop']);
  });

  it('stamps human commands with sim.tick + 1 and a per-side seq, and records them', () => {
    const { s, sim } = fakeSession();
    s.issue({ t: 'train', side: 0, slot: 0 }); // before start: ignored
    s.start();
    s.issue({ t: 'train', side: 0, slot: 0 });
    s.issue({ t: 'research', side: 0, track: 'economy', rank: 1, pick: 0 });
    s.issue({ t: 'train', side: 1, slot: 0 }); // not the player's side: ignored
    s.advance(50);
    expect(sim.received).toEqual([
      { t: 'train', side: 0, slot: 0, tick: 1, seq: 1 },
      { t: 'research', side: 0, track: 'economy', rank: 1, pick: 0, tick: 1, seq: 2 },
    ]);
    s.issue({ t: 'evolve', side: 0 });
    s.advance(50);
    expect(sim.received.at(-1)).toEqual({ t: 'evolve', side: 0, tick: 2, seq: 3 });
    expect(s.commands).toHaveLength(3);
  });

  it('feeds each bot the observation from snapshotDelayTicks ago (B6, B10)', () => {
    const bot = new ProbeBot(3);
    const { s } = fakeSession({ bots: [{ side: 1, controller: bot }] });
    s.start();
    s.fastForward(8);
    // Before tick t+1 the newest observation is of tick t; the bot sees t − 3, clamped at 0.
    expect(bot.seen).toEqual([0, 0, 0, 0, 1, 2, 3, 4]);
  });

  it('stamps bot commands for their own side only (A7.1)', () => {
    const bot = new ProbeBot(0, (obs) => (obs.tick === 0 ? [{ t: 'train', side: 1, slot: 0 }, { t: 'train', side: 0, slot: 0 }] : []));
    const { s, sim } = fakeSession({ bots: [{ side: 1, controller: bot }] });
    s.start();
    s.fastForward(2);
    expect(sim.received).toEqual([{ t: 'train', side: 1, slot: 0, tick: 1, seq: 1 }]);
    expect(s.droppedBotCommands).toBe(1);
  });

  it("relays the other side's emotes to bots that answer them (A7.2)", () => {
    class EmoteBot extends ProbeBot {
      heard: [string, number][] = [];
      hearEmote(emote: string, tick: number): void {
        this.heard.push([emote, tick]);
      }
    }
    const bot = new EmoteBot(0, (obs) => (obs.tick === 2 ? [{ t: 'emote', side: 1, emote: 'gg' }] : []));
    const { s, sim } = fakeSession({ bots: [{ side: 1, controller: bot }] });
    // The fake sim echoes emote commands as events, like the real one.
    const step = sim.step.bind(sim);
    sim.step = (cmds) => [...step(cmds), ...cmds.filter((c) => c.t === 'emote').map((c) => ({ e: 'emote' as const, side: c.side, emote: (c as { emote: 'gg' | 'laugh' }).emote, tick: c.tick }))];
    s.start();
    s.issue({ t: 'emote', side: 0, emote: 'laugh' });
    s.fastForward(5);
    // The player's emote reaches the bot; the bot's own emote does not come back to it.
    expect(bot.heard).toEqual([['laugh', 1]]);
  });

  it('passes every tick of events to the view and to tick listeners', () => {
    const { s, view } = fakeSession();
    const seen: SimEvent[] = [];
    s.onTick((ev) => seen.push(...ev));
    s.start();
    s.fastForward(30);
    expect(view.events.map((e) => e.e)).toContain('unitSpawned');
    expect(seen).toEqual(view.events);
  });

  it('ends: stops stepping, builds the result and the replay, calls onEnd once', () => {
    const { s, sim, view } = fakeSession();
    const ends: string[] = [];
    s.onEnd((r) => ends.push(r.outcome.reason));
    s.start();
    s.fastForward(10_000);
    expect(s.status.value).toBe('ended');
    expect(sim.state.tick).toBe(240);
    expect(ends).toEqual(['retreat']);
    const r = s.result!;
    expect(r.input.mode).toBe('skirmish');
    expect(r.input.opponent.isAI).toBe(true);
    expect(r.input.mySide).toBe(0);
    expect(r.input.stats.durationMs).toBe(240 * 50);
    expect(r.replay).toMatchObject({ v: 1, simVersion: 'test', contentHash: fakeContent.hash, seed: 1, format: 'short', finalHash: sim.hash() });
    // The view keeps animating after the end, but no more ticks run.
    const renders = view.renders.length;
    s.advance(500);
    expect(sim.state.tick).toBe(240);
    expect(view.renders.length).toBe(renders + 1);
    // Late listeners get the result at once.
    s.onEnd((r2) => ends.push(r2.outcome.reason));
    expect(ends).toEqual(['retreat', 'retreat']);
  });

  it('updates the HUD signal at most at 15 Hz on the scheduler', () => {
    const scheduler = new ManualScheduler();
    const { s } = fakeSession({ scheduler });
    s.start();
    let updates = 0;
    const off = s.hud.subscribe(() => (updates += 1));
    updates = 0;
    for (let i = 0; i < 60; i += 1) scheduler.frame(1000 / 60);
    off();
    // One second of 60 fps frames: about 15 HUD updates, never one per frame.
    expect(updates).toBeGreaterThanOrEqual(14);
    expect(updates).toBeLessThanOrEqual(16);
    expect(HUD_INTERVAL_MS).toBeCloseTo(66.67, 1);
  });

  it('drives itself from the scheduler and stops on dispose', () => {
    const scheduler = new ManualScheduler();
    const { s, sim, view } = fakeSession({ scheduler });
    s.start();
    expect(scheduler.pending).toBe(1);
    scheduler.frame(16);
    scheduler.frame(50);
    expect(sim.state.tick).toBe(1);
    s.dispose();
    expect(scheduler.pending).toBe(0);
    expect(view.destroyed).toBe(true);
    expect(s.status.value).toBe('disposed');
  });

  it("times its frames by the frames' own times, not by when their callbacks ran (review job 5 S2 a)", () => {
    const scheduler = new ManualScheduler();
    const { s } = fakeSession({ scheduler });
    s.start();
    expect(s.frameTiming).toBeNull();
    scheduler.frame(100);
    expect(s.frameTiming).toEqual({ at: 100, ms: 0 });
    // a frame whose callbacks ran 60 ms after it began (a long task before them), then one on time
    scheduler.frame(100, 60);
    expect(s.frameTiming).toEqual({ at: 200, ms: 100 });
    scheduler.frame(100);
    expect(s.frameTiming).toEqual({ at: 300, ms: 100 });
    s.dispose();
  });

  it('tells the platform when gameplay starts and stops', () => {
    const calls: string[] = [];
    const platform = {
      init: async () => undefined,
      loadingFinished: () => calls.push('loaded'),
      gameplayStart: () => calls.push('start'),
      gameplayStop: () => calls.push('stop'),
      commercialBreak: async () => undefined,
      features: { reelReveal: true, externalLinks: true },
    };
    const { s } = fakeSession({ platform });
    s.start();
    s.pause();
    s.resume();
    s.fastForward(10_000);
    expect(calls).toEqual(['start', 'stop', 'start', 'stop']);
  });
});

describe('BattleSession with the real sim', () => {
  function realMatch(seed: number) {
    const setup = quickBattle(null, content, { generalId: 'kettle', displayName: 'AI Kettle', format: 'short', seed });
    const sim = createSim(setup.config);
    const bots = [
      { side: 1 as const, controller: createFallbackBot(profile(3), 1, seed, content) },
      { side: 0 as const, controller: createFallbackBot(profile(5), 0, seed + 1, content) },
    ];
    const s = new BattleSessionImpl({ sim, mode: setup.mode, opponent: setup.opponent, simVersion: SIM_VERSION, bots });
    s.start();
    s.fastForward(20 * 60 * 10);
    return { s, sim };
  }

  it('plays a bot-vs-bot Short War to the end and records a replay identical to the sim log', () => {
    const { s, sim } = realMatch(7);
    expect(s.status.value).toBe('ended');
    const r = s.result!.replay;
    expect(r).toEqual(buildReplay(sim));
    const again = replayMatch(r, content);
    expect(again.state.outcome).toEqual(r.result);
    expect(again.hash()).toBe(r.finalHash);
    // A replay is small (B3: about 5-20 KB).
    expect(JSON.stringify(r).length).toBeLessThan(40_000);
  });

  it('keeps the lead config in the saved replay, so a lead-on match replays and verifies (item 28)', () => {
    const setup = withLead(quickBattle(null, content, { generalId: 'kettle', displayName: 'AI Kettle', format: 'short', seed: 11 }), true);
    expect(setup.config.lead).toBeDefined();
    const sim = createSim(setup.config);
    const inner = createFallbackBot(profile(5), 0, 12, content);
    // the player's side: the fallback bot plus a lead of its newest troop now and then, and a step forward
    const leader: BotController = {
      snapshotDelayTicks: inner.snapshotDelayTicks,
      onTick(obs: Observation): Command[] {
        const out = inner.onTick(obs);
        const mine = obs.units.filter((u) => u.side === obs.side && !u.summoned && !u.fort);
        const pick = mine.at(-1);
        if (pick && obs.tick % 60 === 0) out.push({ t: 'lead', side: obs.side, id: pick.id });
        else if (obs.tick % 60 === 5) out.push({ t: 'leadMove', side: obs.side, dir: 1 });
        return out;
      },
    };
    const bots = [
      { side: 1 as const, controller: createFallbackBot(profile(3), 1, 11, content) },
      { side: 0 as const, controller: leader },
    ];
    const s = new BattleSessionImpl({ sim, mode: setup.mode, opponent: setup.opponent, simVersion: SIM_VERSION, bots });
    let started = 0;
    s.onTick((events) => {
      for (const e of events) if (e.e === 'leadStarted') started += 1;
    });
    s.start();
    s.fastForward(20 * 60 * 10);
    expect(s.status.value).toBe('ended');
    expect(started).toBeGreaterThan(0);
    const r = s.result!.replay;
    expect(r.lead).toEqual(setup.config.lead);
    expect(r).toEqual(buildReplay(sim));
    expect(verifyReplay(r, content)).toMatchObject({ ok: true });
  });

  it('pushes replays into the store ring of 20', () => {
    const store = new InMemorySaveStore();
    for (let i = 0; i < 3; i += 1) store.pushReplay(realMatch(100 + i).s.result!.replay);
    expect(store.loadReplays()).toHaveLength(3);
    expect(fakeMatchConfig().sides[1].isBot).toBe(true);
  });
});
