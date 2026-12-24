/**
 * The bots' lead driver (queue item 28 prototype, `item28-unit-control.md` 6.8): inert without the switch, legal
 * commands only, human holds and budget, and the plays by tier, on the real content and sim.
 */
import { describe, expect, it } from 'vitest';
import type { Command, LeadDir, MatchConfig, Observation, SimEvent, TimedCommand } from '@/contracts';
import { LEAD_TUNING } from '@/content/lead';
import { frontP, seedSfc32 } from '@/core';
import { createSim } from '@/sim';
import { cardBook } from '../book';
import { createBot } from '../createBot';
import { runHeadless } from '../harness';
import { LeadDriver, leadParams } from '../lead';
import { Ledger } from '../ledger';
import { buildView } from '../view';
import { balanced, content, matchConfig, observation, unit } from './helpers';

const LEAD_CMDS = new Set(['lead', 'leadMove', 'leadStrike', 'leadEnd']);

function play(cfg: MatchConfig, tiers: [number, number]) {
  const sim = createSim(cfg);
  const events: SimEvent[] = [];
  const seats = ([0, 1] as const).map((side) => ({ side, controller: createBot(balanced(tiers[side]), side, cfg.seed, cfg.content) }));
  const r = runHeadless(sim, seats, { onEvents: (ev) => events.push(...ev.filter((e) => e.e.startsWith('lead') || e.e === 'strikeArmed' || e.e === 'struck')) });
  return { ...r, events, sim };
}

describe('AI lead driver (6.8)', () => {
  it('without the switch no bot sends a lead command, and play is unchanged by the driver', () => {
    const cfg = matchConfig({ seed: 3 });
    const a = play(cfg, [7, 5]);
    expect(a.commands.some((c) => LEAD_CMDS.has(c.t))).toBe(false);
    const b = play(cfg, [7, 5]);
    expect(b.sim.hash()).toBe(a.sim.hash());
  });

  it('the tier table: reactions above the floor, budgets and plays as written', () => {
    expect(leadParams(0).plays).toEqual(['try']);
    expect(leadParams(3).plays).toEqual(['strike', 'save']);
    expect(leadParams(7).plays).toContain('push');
    expect(leadParams(10).reactTicks).toBe(2);
    expect(leadParams(10).actionsPer10s).toBe(10);
    expect(leadParams(0).actionsPer10s).toBe(2);
  });

  for (const tier of [2, 4, 7, 10]) {
    it(`tier ${tier} leads with legal commands only, within its budget and holds`, () => {
      const seeds = [5, 9];
      let leads = 0;
      for (const seed of seeds) {
        const cfg: MatchConfig = { ...matchConfig({ seed }), lead: { ...LEAD_TUNING } };
        const r = play(cfg, [tier, tier]);
        const mine = r.commands.filter((c) => LEAD_CMDS.has(c.t));
        // Only the races a person also loses: the troop died, or the ring ran out, between the (delayed) look and the press.
        const bad = r.rejected.filter((e) => LEAD_CMDS.has(e.t));
        expect(bad.filter((e) => e.reason !== 'leadNoUnit' && e.reason !== 'notLeading').map((e) => e.reason)).toEqual([]);
        // At most 15% (the seeded reaction adds up to half a reaction to the race; Save leads troops near death).
        expect(bad.length * 100).toBeLessThanOrEqual(Math.max(10, mine.length) * 15);
        leads += mine.filter((c) => c.t === 'lead').length;
        const p = leadParams(tier);
        for (const side of [0, 1] as const) {
          const list: TimedCommand[] = mine.filter((c) => c.side === side);
          for (let i = 0; i < list.length; i += 1) {
            const c = list[i] as TimedCommand;
            const window = list.filter((d) => d.tick > c.tick - 200 && d.tick <= c.tick);
            expect(window.length).toBeLessThanOrEqual(p.actionsPer10s);
          }
          // A direction is held at least 300 ms.
          const moves = list.filter((c) => c.t === 'leadMove' || c.t === 'lead');
          for (let i = 1; i < moves.length; i += 1) {
            const prev = moves[i - 1] as TimedCommand;
            const cur = moves[i] as TimedCommand;
            if (cur.t === 'leadMove' && prev.t === 'leadMove') expect(cur.tick - prev.tick).toBeGreaterThanOrEqual(6);
          }
        }
      }
      expect(leads).toBeGreaterThan(0);
    });
  }
});

/**
 * Scripted play (review FIX 2.3): synthetic observations fed to `LeadDriver.step`, with a tiny world that applies its
 * lead commands (the led troop walks at its card pace, backing at `backBp`) and no snapshot delay.
 */
type Unit = Observation['units'][number];
const book = cardBook(content);

interface World {
  now: number;
  units: Unit[];
  led: { id: number; dir: LeadDir; armed: boolean } | null;
  ringMs: number;
  strikeInMs: number;
  stance: 'charge' | 'hold' | 'fallback';
  telegraphs: Observation['telegraphs'];
  /** Ticks the armed strike takes to land once armed (the world's swing). */
  swingTicks: number;
  armedAt: number;
}

function world(units: Unit[], o: Partial<World> = {}): World {
  return { now: 0, units, led: null, ringMs: 15000, strikeInMs: 0, stance: 'charge', telegraphs: [], swingTicks: 8, armedAt: 0, ...o };
}

function obsOf(w: World): Observation {
  const o = observation({ tick: w.now, side: 1, units: w.units, stance: w.stance, telegraphs: w.telegraphs });
  o.me.lead = { ringMs: w.ringMs, ringMaxMs: 15000, startMinMs: 3000, strikeInMs: w.strikeInMs, backBp: 7000, led: w.led ? { ...w.led } : null };
  return o;
}

/** Applies one command the way the sim would (the parts the driver reads). */
function apply(w: World, c: Command): void {
  if (c.t === 'lead') w.led = { id: c.id, dir: 0, armed: false };
  else if (c.t === 'leadMove' && w.led) w.led.dir = c.dir;
  else if (c.t === 'leadStrike' && w.led) {
    w.led.armed = true;
    w.armedAt = w.now;
  } else if (c.t === 'leadEnd') w.led = null;
}

function tick(w: World): void {
  if (w.led) {
    const u = w.units.find((x) => x.id === (w.led as { id: number }).id) as Unit;
    const pace = Math.trunc(((book.units[u.card]?.speed ?? 0) * 1000) / 20);
    if (w.led.dir === 1) u.p += pace;
    if (w.led.dir === -1) u.p -= Math.trunc((pace * 7000) / 10000);
    if (w.led.armed && w.now - w.armedAt >= w.swingTicks) {
      w.led.armed = false;
      w.strikeInMs = 6000;
    }
    w.ringMs = Math.max(0, w.ringMs - 50);
  }
  if (w.strikeInMs > 0) w.strikeInMs = Math.max(0, w.strikeInMs - 50);
  w.now += 1;
}

interface Sent {
  tick: number;
  cmd: Command;
}

/** Runs `ticks` ticks; the brain decides on the first tick and then every `decideEvery`. */
function drive(w: World, tier: number, ticks: number, o: { decideEvery?: number; each?: (w: World) => void } = {}): { sent: Sent[]; driver: LeadDriver } {
  const d = new LeadDriver(book, 1, tier, seedSfc32(`lead-play:${tier}`), 0);
  const sent: Sent[] = [];
  const every = o.decideEvery ?? 20;
  for (let i = 0; i < ticks; i += 1) {
    o.each?.(w);
    for (const c of d.step(obsOf(w), w.now, w.now % every === 0)) {
      sent.push({ tick: w.now, cmd: c });
      apply(w, c);
    }
    tick(w);
  }
  return { sent, driver: d };
}

const kinds = (s: readonly Sent[]): string[] => s.map((x) => (x.cmd.t === 'leadMove' ? `move${x.cmd.dir}` : x.cmd.t));

describe('AI lead driver: scripted plays (6.8)', () => {
  it('Save: a hurt valuable troop in contact walks back until clear, stands, then rejoins', () => {
    const bear = unit(1, 'cave_bear', 500, { id: 1, hp: 2500 });
    const cover = unit(1, 'bonker', 420, { id: 2 });
    const foe = unit(0, 'bonker', 520, { id: 3 });
    const w = world([bear, cover, foe]);
    let clearAt = -1;
    const { sent } = drive(w, 4, 260, {
      each: (x) => {
        if (clearAt < 0 && x.led?.dir === -1 && Math.abs(foe.p - bear.p) > 120_000) clearAt = x.now;
      },
    });
    expect(kinds(sent)).toEqual(['lead', 'move-1', 'move0', 'leadEnd']);
    expect((sent[0] as Sent).cmd).toMatchObject({ id: bear.id });
    // it stood only once clear, and no sooner than the reaction after the look that showed it
    const stand = sent[2] as Sent;
    expect(clearAt).toBeGreaterThan(0);
    expect(stand.tick).toBeGreaterThanOrEqual(clearAt + leadParams(4).reactTicks);
    expect(Math.abs(foe.p - bear.p)).toBeGreaterThan(120_000);
  });

  for (const [name, foeUnit] of [
    ['a foe worth 150+', unit(0, 'cave_bear', 520, { id: 3 })],
    ['a charging foe', { ...unit(0, 'bonker', 520, { id: 3 }), charging: true }],
  ] as const) {
    it(`Strike: a troop in contact with ${name} is led, strikes, and rejoins after the swing`, () => {
      const mine = unit(1, 'bonker', 500, { id: 1 });
      const w = world([mine, foeUnit]);
      const { sent } = drive(w, 4, 200);
      // (Strike reloads in 6 s; then the same scene calls for another lead.)
      expect(kinds(sent).slice(0, 3)).toEqual(['lead', 'leadStrike', 'leadEnd']);
      const strike = sent[1] as Sent;
      const end = sent[2] as Sent;
      // the swing lands `swingTicks` after arming; the rejoin follows it (≥ 12 ticks after it was seen used)
      expect(end.tick).toBeGreaterThanOrEqual(strike.tick + w.swingTicks + 12);
    });
  }

  it('Push: while Charging, the best Heavy behind the front walks to the contact, stands and strikes', () => {
    const front = unit(1, 'bonker', 600, { id: 1 });
    const bear = unit(1, 'cave_bear', 400, { id: 2 });
    const foe = unit(0, 'bonker', 650, { id: 3 });
    const w = world([front, bear, foe]);
    const { sent } = drive(w, 7, 160);
    const k = kinds(sent);
    expect(k.slice(0, 4)).toEqual(['lead', 'move1', 'move0', 'leadStrike']);
    expect((sent[0] as Sent).cmd).toMatchObject({ id: bear.id });
    // it stood within its reach plus 40 lu of bodies
    expect(Math.abs(foe.p - bear.p)).toBeLessThanOrEqual((16 + 40 + 5) * 1000);
  });

  it('Dodge: walks out of a telegraph by the near edge and rejoins after the impact', () => {
    const bear = unit(1, 'cave_bear', 700, { id: 1 });
    const w = world([bear], { stance: 'hold', telegraphs: [{ side: 0, slot: 'home', power: 'rockslide', p: 720_000, zone: 200_000, impactTick: 60, targetId: -1 }] });
    const { sent } = drive(w, 7, 120);
    expect(kinds(sent)).toEqual(['lead', 'move-1', 'leadEnd']);
    // out by the near (own) edge before the impact
    expect(bear.p).toBeLessThan(720_000 - 100_000);
    expect((sent[2] as Sent).tick).toBeGreaterThan(60);
  });

  it('tiers 0-II play only the first try: none of the scenes above starts a lead, a full ring now and then does', () => {
    const scenes = (): World[] => [
      world([unit(1, 'cave_bear', 500, { id: 1, hp: 2500 }), unit(1, 'bonker', 420, { id: 2 }), unit(0, 'bonker', 520, { id: 3 })], { ringMs: 14000 }),
      world([unit(1, 'bonker', 500, { id: 1 }), unit(0, 'cave_bear', 520, { id: 3 })], { ringMs: 14000 }),
      world([unit(1, 'bonker', 600, { id: 1 }), unit(1, 'cave_bear', 400, { id: 2 }), unit(0, 'bonker', 650, { id: 3 })], { ringMs: 14000 }),
    ];
    for (const tier of [0, 1, 2]) for (const w of scenes()) expect(drive(w, tier, 200).sent).toEqual([]);
    // with a full ring, a try: a random troop forward (and back to the line within its few seconds)
    const w = world([unit(1, 'bonker', 300, { id: 1 }), unit(1, 'bonker', 260, { id: 2 })]);
    const k = kinds(drive(w, 2, 4000).sent);
    expect(k).toContain('lead');
    expect(k).toContain('move1');
    expect(k).not.toContain('move-1');
  });

  it('no command goes out earlier than the reaction time after the look that called for it', () => {
    for (const tier of [3, 5, 7, 10]) {
      const react = leadParams(tier).reactTicks;
      const mine = unit(1, 'bonker', 500, { id: 1 });
      const w = world([mine, unit(0, 'cave_bear', 520, { id: 3 })]);
      // the condition appears at tick 0 (a decision); the lead goes no sooner than `reactTicks`, no later than 1.5×
      const { sent } = drive(w, tier, 40);
      const first = sent[0] as Sent;
      expect(first.cmd.t).toBe('lead');
      expect(first.tick).toBeGreaterThanOrEqual(react);
      expect(first.tick).toBeLessThanOrEqual(react + (react >> 1));
    }
  });

  it("the view's power front skips the led troop, as the sim's does", () => {
    const led = unit(1, 'cave_bear', 900, { id: 1 });
    const second = unit(1, 'bonker', 600, { id: 2 });
    const third = unit(1, 'bonker', 400, { id: 3 });
    const o = observation({ side: 1, units: [led, second, third] });
    o.me.lead = { ringMs: 15000, ringMaxMs: 15000, startMinMs: 3000, strikeInMs: 0, backBp: 7000, led: { id: led.id, dir: 1, armed: false } };
    const v = buildView(o, 100, book, new Ledger(book));
    const rank = book.econ.powerReach.frontRank;
    // the sim's rule (`powerFront`): `frontP` with the led troop marked
    const sim = frontP([led, second, third].map((u) => ({ id: u.id, p: u.p, air: false, summoned: false, ...(u.id === led.id ? { led: true } : {}) })), rank);
    expect(v.powerFront).toBe(sim);
    expect(v.powerFront).not.toBe(frontP([led, second, third].map((u) => ({ id: u.id, p: u.p, air: false, summoned: false })), rank));
    o.me.lead.led = null;
    expect(buildView(o, 100, book, new Ledger(book)).powerFront).toBe(frontP([led, second, third].map((u) => ({ id: u.id, p: u.p, air: false, summoned: false })), rank));
  });
});
