import { describe, expect, it } from 'vitest';
import type { BotController, Side } from '@/contracts';
import { createSim } from '@/sim';
import { COUNTER_DEPTH_ALL, counterDepthSpan, createBot, createBotWithRules, parseRules, runHeadless, tierParams, tierWithSwitchesOff, type AiBotController, type HomeTraceEntry } from '@/ai';
import { balanced, content, matchConfig } from './helpers';

/** A Short War between two bots made by `make`, for `ticks` ticks. */
function play(make: (tier: number, side: Side) => BotController, tiers: [number, number], seed: number, ticks = 6000) {
  const sim = createSim(matchConfig({ seed, format: 'short' }));
  const bots = tiers.map((t, side) => make(t, side as Side));
  const r = runHeadless(
    sim,
    bots.map((controller, side) => ({ side: side as Side, controller })),
    { maxTicks: ticks },
  );
  return { r, hash: sim.hash(), bots };
}

const plain = (seed: number) => (t: number, side: Side) => createBot(balanced(t), side, seed, content);
const ruled = (seed: number, rules: string[]) => (t: number, side: Side) => createBotWithRules(balanced(t), side, seed, content, rules);

describe('item 58 AI experiment rules (rules.ts)', () => {
  it('parses rule names, expands the floor and refuses unknown names', () => {
    const { rules, tierOff } = parseRules(['floor', 'ab-no-punish']);
    expect(rules).toMatchObject({ floorHome: true, floorCounter: true, floorTurrets: true, lastStand: false, trace: false });
    expect(tierOff).toEqual(['ab-no-punish']);
    expect(() => parseRules(['flor'])).toThrow(/unknown AI rule flor/);
  });

  it('interpolates the counter depth between the listed rows', () => {
    expect(counterDepthSpan(2)).toEqual({ lo: 0, hi: 1, hiBp: 5000 });
    expect(counterDepthSpan(4)).toEqual({ lo: 1, hi: 3, hiBp: 5000 });
    expect(counterDepthSpan(6)).toEqual({ lo: 3, hi: COUNTER_DEPTH_ALL, hiBp: 5000 });
    expect(counterDepthSpan(3).hiBp).toBe(0);
    expect(counterDepthSpan(8)).toEqual({ lo: COUNTER_DEPTH_ALL, hi: COUNTER_DEPTH_ALL, hiBp: 3333 });
    // The live row takes the lower value
    expect(tierParams(6).counterDepth).toBe(3);
  });

  it('turns each even-tier switch off on a copy of the row', () => {
    const six = tierParams(6);
    const off = tierWithSwitchesOff(six, ['ab-no-craft']);
    expect(off).toMatchObject({ econPlan: false, waveCommit: false, readsHeldLine: false, baseTurrets: 0 });
    expect(six).toMatchObject({ econPlan: true, waveCommit: true, readsHeldLine: true, baseTurrets: 1 });
    expect(tierWithSwitchesOff(tierParams(2), ['ab-no-forts']).fortKinds).toEqual([]);
    expect(tierWithSwitchesOff(tierParams(4), ['ab-no-punish']).punishThin).toBe(false);
    expect(tierWithSwitchesOff(tierParams(8), ['ab-no-turret2']).baseTurrets).toBe(1);
  });

  it('step-4a drops only tier VIII\'s second base turret, behind its switch (the lead\'s decision 4)', () => {
    expect(parseRules(['step-4a']).tierOff).toEqual(['step-4a']);
    expect(tierParams(8).baseTurrets).toBe(2);
    expect(tierWithSwitchesOff(tierParams(8), ['step-4a']).baseTurrets).toBe(1);
    expect(tierWithSwitchesOff(tierParams(8.5), ['step-4a']).baseTurrets).toBe(1);
    for (const t of [6, 7, 9, 10]) expect(tierWithSwitchesOff(tierParams(t), ['step-4a'])).toEqual(tierParams(t));
    const off = tierWithSwitchesOff(tierParams(8), ['step-4a']);
    expect({ ...off, baseTurrets: 2 }).toEqual(tierParams(8));
  });

  it('is the live bot without rules, and with only the trace (live-neutral)', () => {
    const live = play(plain(41), [2, 6], 41);
    expect(play(ruled(41, []), [2, 6], 41).hash).toBe(live.hash);
    const traced = play(ruled(41, ['trace']), [2, 6], 41);
    expect(traced.r.commands).toEqual(live.r.commands);
    expect(traced.hash).toBe(live.hash);
  });

  it('traces the threatened gate with a cause for every entry', () => {
    const { bots } = play(ruled(7, ['trace']), [0, 7], 7);
    const trace = (bots[0] as AiBotController & { homeTrace: readonly HomeTraceEntry[] }).homeTrace;
    expect(trace.length).toBeGreaterThan(0);
    for (const e of trace) {
      expect(e.cause).not.toBe('pending');
      expect(e.near >= 2 || e.hit).toBe(true);
    }
  });

  it.each([['floor'], ['last-stand'], ['age-window'], ['ab-counter'], ['ab-no-forts', 'ab-no-punish', 'ab-no-craft', 'ab-no-turret2'], ['step-4a']])('plays legal, deterministic matches with %s', (...rules) => {
    for (const tiers of [
      [0, 2],
      [4, 6],
    ] as [number, number][]) {
      const a = play(ruled(13, rules), tiers, 13);
      const b = play(ruled(13, rules), tiers, 13);
      expect(a.r.rejected.filter((e) => e.reason === 'badCommand')).toEqual([]);
      expect(b.hash).toBe(a.hash);
    }
  });
});
