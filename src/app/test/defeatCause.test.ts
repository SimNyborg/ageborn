/**
 * The defeat's real cause (queue item 58 change 2): the classifier's rules on made-up events, its facts against the
 * sim's own numbers on real AI matches, and the Result tip's order with the stakes on and off.
 */
import { describe, expect, it } from 'vitest';
import type { Side, SimEvent } from '@/contracts';
import { botProfile, createBot, runHeadless } from '@/ai';
import { content } from '@/content';
import { createSim } from '@/sim';
import { botSeed } from '../battle';
import { DEFEAT_LAST_STAND_KILLS, DEFEAT_ROPE_SHARE_BP, DefeatCauseTracker, defeatCause, NO_FACTS } from '../defeatCause';
import { quickBattle } from '../matchSetup';
import { lossTip, TRICKLE_TIP_KEY } from '../trickle';

const hit = (side: Side, damage: number, hp: number, maxHp = 100_000, tick = 0): SimEvent => ({ e: 'baseDamaged', tick, side, sourceId: null, damage, hp, maxHp });
const rope = (side: Side, amount: number, tick = 0): SimEvent => ({ e: 'crumbled', tick, side, amount });
const died = (side: Side, killerKind: 'lastStand' | 'unit', tick = 0): SimEvent => ({
  e: 'died',
  tick,
  id: 1,
  side,
  card: 'clubber',
  killerId: null,
  killerCard: null,
  killerKind,
  killerSide: side === 0 ? 1 : 0,
  bountyGold: 0,
  bountyXp: 0,
  x: 0,
});

describe('defeat cause rules', () => {
  it('counts what was really dealt (bp of max HP), the rope and their Last Stand, for its own side only', () => {
    const t = new DefeatCauseTracker(0);
    t.update([hit(0, 30_000, 70_000), hit(1, 5_000, 95_000)]);
    // the rope's own hit comes first, then its `crumbled`
    t.update([hit(0, 20_000, 50_000), rope(0, 20_000), rope(1, 9_000)]);
    t.update([died(0, 'lastStand', 300), died(0, 'unit', 300), died(1, 'lastStand', 300)]);
    t.update([died(0, 'lastStand', 301)]);
    // the last blow is bigger than what is left: only the 50,000 left counts
    t.update([hit(0, 80_000, 0)]);
    expect(t.facts()).toEqual({ baseDamageBp: 10_000, ropeDamageBp: 2_000, lastStandKills: 2, lastStandAtMs: 15_000 });
  });

  it('names the rope at 40% of the base damage, then their Last Stand at 8 kills, else nothing', () => {
    expect(defeatCause(NO_FACTS)).toBeNull();
    const base = { baseDamageBp: 10_000, ropeDamageBp: 0, lastStandKills: 0, lastStandAtMs: null };
    expect(defeatCause({ ...base, ropeDamageBp: 3_999 })).toBeNull();
    expect(defeatCause({ ...base, ropeDamageBp: 4_000 })).toEqual({ kind: 'rope', shareBp: DEFEAT_ROPE_SHARE_BP });
    expect(defeatCause({ ...base, lastStandKills: DEFEAT_LAST_STAND_KILLS - 1, lastStandAtMs: 197_000 })).toBeNull();
    expect(defeatCause({ ...base, lastStandKills: DEFEAT_LAST_STAND_KILLS, lastStandAtMs: 197_000 })).toEqual({ kind: 'lastStand', kills: 8, atMs: 197_000 });
    // both apply: the rope comes first
    expect(defeatCause({ ...base, ropeDamageBp: 6_000, lastStandKills: 12, lastStandAtMs: 1000 })?.kind).toBe('rope');
  });

  it("puts the cause before today's tips only with the stakes on (cause given)", () => {
    const gap = { card: 'spear_hunter', age: 'stone' };
    const loss = { won: false, draw: false, trickled: true, heavyGap: gap };
    // stakes off: today's order
    expect(lossTip(loss)).toEqual({ key: 'app.tip.heavyGap', card: 'spear_hunter', age: 'stone' });
    // stakes on: the rope wins over the wave tip (match 6 of the play log), their Last Stand carries its time
    expect(lossTip({ ...loss, cause: { kind: 'rope', shareBp: 7000 } })).toEqual({ key: 'stakes.result.rope' });
    expect(lossTip({ ...loss, cause: { kind: 'lastStand', kills: 9, atMs: 197_000 } })).toEqual({ key: 'stakes.result.lastStand', atMs: 197_000 });
    // no cause: the wave tip comes before the Anti-heavy tip, as the design orders them
    expect(lossTip({ ...loss, cause: null })).toEqual({ key: TRICKLE_TIP_KEY });
    expect(lossTip({ ...loss, trickled: false, cause: null })).toEqual({ key: 'app.tip.heavyGap', card: 'spear_hunter', age: 'stone' });
    expect(lossTip({ ...loss, won: true, cause: { kind: 'rope', shareBp: 7000 } })).toBeNull();
    expect(lossTip({ ...loss, draw: true, cause: { kind: 'rope', shareBp: 7000 } })).toBeNull();
  });
});

const GENERALS = ['kettle', 'pip', 'moss', 'rook', 'tempest', 'ledger'];

/** A real AI match, both sides tracked. */
function play(seed: number) {
  const setup = quickBattle(null, content, { generalId: GENERALS[seed % GENERALS.length]!, displayName: 'AI', format: 'short', seed });
  const sim = createSim(setup.config);
  const trackers = [new DefeatCauseTracker(0), new DefeatCauseTracker(1)] as const;
  const truth = { rope: [0, 0], lsKills: [0, 0] };
  const seats = [
    { side: 0 as const, controller: createBot(botProfile(content, { generalId: 'pip', tier: 2 + (seed % 7) }), 0, botSeed(setup.config.seed, 0), content) },
    { side: 1 as const, controller: createBot(botProfile(content, { generalId: setup.opponent.generalId, tier: 2 + ((seed * 3) % 7) }), 1, botSeed(setup.config.seed, 1), content) },
  ];
  runHeadless(sim, seats, {
    onEvents: (events) => {
      for (const t of trackers) t.update(events);
      for (const e of events) {
        if (e.e === 'crumbled') truth.rope[e.side]! += e.amount;
        if (e.e === 'died' && e.killerKind === 'lastStand') truth.lsKills[e.side]! += 1;
      }
    },
  });
  return { sim, trackers, truth };
}

describe('defeat cause on real AI matches (Short War)', () => {
  it("matches the sim's own numbers for both sides and names a cause only when its rule holds", () => {
    let losses = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const { sim, trackers, truth } = play(seed);
      const out = sim.state.outcome;
      expect(out, `seed ${seed}`).not.toBeNull();
      for (const side of [0, 1] as const) {
        const f = trackers[side].facts();
        // a destroyed base lost all of it at least once (evolving heals 5%, so it can be more)
        if (sim.state.sides[side].baseHp === 0) expect(f.baseDamageBp, `seed ${seed} side ${side}`).toBeGreaterThanOrEqual(9_990);
        expect(f.ropeDamageBp > 0, `seed ${seed} side ${side} rope`).toBe(truth.rope[side]! > 0);
        expect(f.ropeDamageBp).toBeLessThanOrEqual(f.baseDamageBp);
        expect(f.lastStandKills).toBe(truth.lsKills[side]);
        const c = defeatCause(f);
        if (c?.kind === 'rope') expect(f.ropeDamageBp * 10000).toBeGreaterThanOrEqual(DEFEAT_ROPE_SHARE_BP * f.baseDamageBp);
        if (c?.kind === 'lastStand') expect(f.lastStandKills).toBeGreaterThanOrEqual(DEFEAT_LAST_STAND_KILLS);
      }
      if (out?.winner !== null && out?.winner !== undefined) losses++;
    }
    expect(losses).toBeGreaterThan(0);
  }, 120_000);
});
