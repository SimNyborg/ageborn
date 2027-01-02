/**
 * Item 58 phase B in the AI (docs/reports/cloud-depth-b.md): step 4a's tier rows (`depthBTier`, `STEP_4A_COUNTER`), the
 * floor's phase-in for a profile (`depthBRules`) and the `DEPTH_B_LIVE` switch in `createBot`.
 */
import { describe, expect, it } from 'vitest';
import type { BotController, Side } from '@/contracts';
import { DEPTH_B_LIVE } from '@/core';
import { createSim } from '@/sim';
import { COUNTER_DEPTH_ALL, createBot, createBotWithRules, depthBRules, depthBTier, isDepthBMatch, liveBot, parseRules, runHeadless, step4aCounterSpan, STEP_4A_COUNTER, tierParams, tierWithSwitchesOff } from '@/ai';
import { balanced, content, matchConfig } from './helpers';

function play(make: (tier: number, side: Side) => BotController, tiers: [number, number], seed: number, ticks = 6000) {
  const sim = createSim(matchConfig({ seed, format: 'short' }));
  const r = runHeadless(
    sim,
    tiers.map((t, side) => ({ side: side as Side, controller: make(t, side as Side) })),
    { maxTicks: ticks },
  );
  return { r, hash: sim.hash() };
}

describe('item 58 phase B: step 4a tiers, the phase-in floor and the switch', () => {
  it('is off in the game (switch-on is a later data change after the gates)', () => {
    expect(DEPTH_B_LIVE).toBe(false);
  });

  it('spreads the counter depth: every even tier between its neighbours, no tier below today', () => {
    expect(STEP_4A_COUNTER).toHaveLength(11);
    for (let t = 0; t <= 10; t += 1) {
      const s = step4aCounterSpan(t);
      // never weaker than the A7.3 row (A16.1: no tier is made weaker to widen a gap)
      expect(s.lo, `tier ${t}`).toBeGreaterThanOrEqual(tierParams(t).counterDepth);
      expect(s.hi).toBeGreaterThanOrEqual(s.lo);
      expect(s.hiBp >= 0 && s.hiBp <= 10000).toBe(true);
      if (s.hiBp === 0) expect(s.hi).toBe(s.lo);
      if (t > 0) expect(s.lo, `tier ${t}`).toBeGreaterThanOrEqual(step4aCounterSpan(t - 1).lo);
    }
    for (const t of [3, 5, 7]) expect(step4aCounterSpan(t)).toEqual({ lo: tierParams(t).counterDepth, hi: tierParams(t).counterDepth, hiBp: 0 });
    for (const t of [7, 8, 9, 10]) expect(step4aCounterSpan(t).lo).toBe(COUNTER_DEPTH_ALL);
    expect(step4aCounterSpan(2.6)).toEqual(step4aCounterSpan(2));
  });

  it('depthBTier: tier VIII builds one base turret, the counter depth starts at the span\'s low end, nothing else moves', () => {
    // Since TOP-TIERS 2a every tier builds one base turret, so step 4a's turret part is already the live row.
    for (const t of [8, 9, 10]) expect(depthBTier(tierParams(t)).baseTurrets).toBe(1);
    for (let t = 0; t <= 10; t += 1) {
      const base = tierParams(t);
      const b = depthBTier(base);
      expect({ ...b, counterDepth: base.counterDepth, baseTurrets: base.baseTurrets }).toEqual(base);
      expect(b.counterDepth).toBe(step4aCounterSpan(t).lo);
    }
    expect(parseRules(['depth-b']).tierOff).toEqual(['depth-b']);
    expect(parseRules(['depth-b']).rules.depthB).toBe(true);
    expect(tierWithSwitchesOff(tierParams(4), ['depth-b'])).toEqual(depthBTier(tierParams(4)));
    expect(() => parseRules(['depth-b', 'ab-counter'])).toThrow(/pick one/);
  });

  it('phases the floor in by the player\'s matches and arena (the lead\'s decision 1)', () => {
    expect(depthBRules({ matchesPlayed: 0, arena: 1 })).toEqual(['depth-b', 'depth-b-a1']);
    expect(depthBRules({ matchesPlayed: 1, arena: 1 })).toEqual(['depth-b', 'depth-b-a1']);
    // matchesPlayed 2: this is the player's match 3
    expect(depthBRules({ matchesPlayed: 2, arena: 1 })).toEqual(['depth-b', 'floor-home', 'depth-b-a1']);
    expect(depthBRules({ matchesPlayed: 40, arena: 2 })).toEqual(['depth-b', 'floor-home', 'floor-counter']);
    expect(depthBRules({ matchesPlayed: 1, arena: 3 })).toEqual(['depth-b', 'floor-counter']);
    expect(depthBRules({})).toEqual(['depth-b', 'floor-home', 'floor-counter']);
  });

  it('switch off: createBot is the A7.3 bot, unchanged by the phase-in fields', () => {
    const seed = 58_101;
    const live = play((t, side) => createBot(balanced(t), side, seed, content), [2, 4], seed);
    const off = play((t, side) => liveBot({ ...balanced(t), arena: 2, matchesPlayed: 9 }, side, seed, content, false), [2, 4], seed);
    const none = play((t, side) => createBotWithRules(balanced(t), side, seed, content, []), [2, 4], seed);
    expect(off.hash).toBe(live.hash);
    expect(off.r.commands).toEqual(live.r.commands);
    expect(none.hash).toBe(live.hash);
  });

  it('switch on: the game plays exactly the tools\' depth-b rules for the profile', () => {
    const seed = 58_102;
    const profile = (t: number) => ({ ...balanced(t), arena: 2, matchesPlayed: 5 });
    const on = play((t, side) => liveBot(profile(t), side, seed, content, true), [2, 6], seed);
    const tools = play((t, side) => createBotWithRules(profile(t), side, seed, content, depthBRules(profile(t))), [2, 6], seed);
    expect(on.hash).toBe(tools.hash);
    expect(on.r.commands).toEqual(tools.r.commands);
    // and it is a different bot from today's (tier II draws its counter depth, both play the floor)
    const today = play((t, side) => createBot(balanced(t), side, seed, content), [2, 6], seed);
    expect(on.hash).not.toBe(today.hash);
  });

  it('switch on: a profile without arena (every mode but the Ladder) plays today\'s bot', { timeout: 60000 }, () => {
    const seed = 58_104;
    const on = play((t, side) => liveBot(balanced(t), side, seed, content, true), [2, 6], seed);
    const today = play((t, side) => createBot(balanced(t), side, seed, content), [2, 6], seed);
    expect(on.hash).toBe(today.hash);
    expect(on.r.commands).toEqual(today.r.commands);
    expect(isDepthBMatch(balanced(2))).toBe(false);
    expect(isDepthBMatch({ ...balanced(2), arena: 1 })).toBe(true);
  });

  it('a new player\'s first two matches get Arena 1\'s step 4a without the floor', () => {
    const seed = 58_103;
    const fresh = (t: number) => ({ ...balanced(t), arena: 1, matchesPlayed: 0 });
    const on = play((t, side) => liveBot(fresh(t), side, seed, content, true), [0, 2], seed);
    const only4a = play((t, side) => createBotWithRules(balanced(t), side, seed, content, ['depth-b', 'depth-b-a1']), [0, 2], seed);
    expect(on.hash).toBe(only4a.hash);
  });

  it('Arena 1 keeps today\'s counter depth below tier III, and needs depth-b', () => {
    for (const t of [0, 1, 2]) expect(step4aCounterSpan(t, true)).toEqual({ lo: 0, hi: 0, hiBp: 0 });
    for (const t of [3, 6, 9]) expect(step4aCounterSpan(t, true)).toEqual(step4aCounterSpan(t));
    expect(step4aCounterSpan(2).hiBp).toBeGreaterThan(0);
    expect(tierWithSwitchesOff(tierParams(2), ['depth-b', 'depth-b-a1']).counterDepth).toBe(tierParams(2).counterDepth);
    expect(() => parseRules(['depth-b-a1'])).toThrow(/needs depth-b/);
  });
});
