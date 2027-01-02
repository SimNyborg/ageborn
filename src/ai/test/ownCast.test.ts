import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { PPM, effectiveReloadMs, seedSfc32 } from '@/core';
import { cardBook } from '../book';
import { Brain, type DecisionTrace } from '../brain';
import { Ledger } from '../ledger';
import { BotMemory } from '../memory';
import { BALANCED_WEIGHTS, personalityFor, weightsBp } from '../personalities';
import { tierParams } from '../tiers';
import { buildView } from '../view';
import { content, observation, unit } from './helpers';

// Fuzz cases 52 and 17 (MERGE15 push 57, ruling 4): an own Volley Fire, still sweeping, killed both Corsairs in one tick, and
// the Rocket Volley the bot had chosen from its delayed view landed on an empty lane (`powerNoTarget`). A lane power
// or a strike now waits while an own harmful cast is still acting. Gunpowder powers, so it holds on every roster.
const book = cardBook(content);
const MILLI = 1000;

function decide(sinceHomeCastMs: number, foes = 4, hp = 7000, rateBp = 10000, fieldCard = 'rocket_volley', foeCard = 'corsair'): DecisionTrace {
  const brain = new Brain(
    { book, tier: { ...tierParams(10), mistakeBp: 0, researchFromTicks: 1_000_000_000 }, persona: personalityFor(content, 'echo'), weights: weightsBp(BALANCED_WEIGHTS), mistakeBonusBp: 0, openings: [] },
    seedSfc32('own-cast'),
  );
  const volley = content.powers.volley_fire!;
  const rockets = content.powers[fieldCard]!;
  // as the sim observes it: the reload with the slot's rate already in it
  const homeMs = effectiveReloadMs(volley.reloadMs, rateBp);
  const powers: Observation['me']['powers'] = {
    home: { card: 'volley_fire', ppm: Math.min(PPM, Math.trunc((sinceHomeCastMs * PPM) / homeMs)), cost: volley.cost, reloadMs: homeMs, rateBp },
    field: { card: fieldCard, ppm: PPM, cost: rockets.cost, reloadMs: effectiveReloadMs(rockets.reloadMs, rateBp), rateBp },
  };
  const units = Array.from({ length: foes }, (_, i) => unit(0, foeCard, 900 + i * 30, { hp }));
  const obs = observation({ tick: 8000, ageIndex: 3, gold: 2000 * MILLI, powers, units, foe: { ageIndex: 3 } });
  const mem = new BotMemory(book);
  mem.observe(obs);
  return brain.decide(buildView(obs, obs.tick + 6, book, new Ledger(book)), mem, seedSfc32('decide'));
}

const fieldCast = (t: DecisionTrace): boolean => t.candidates.some((c) => c.action.kind === 'power' && c.action.slot === 'field');

describe('an own cast still acting holds back a lane power (fuzz case 52)', () => {
  it('casts Rocket Volley on four Corsairs when the Home power was cast long ago', () => {
    expect(fieldCast(decide(30_000))).toBe(true);
  });
  it('holds it while the own Volley Fire is in its telegraph or its sweep, and for a second after', () => {
    for (const ms of [0, 500, 1500, 2500, 3000]) expect(fieldCast(decide(ms)), `${ms} ms`).toBe(false);
  });
  it('casts again once the sweep and the slack are over', () => {
    expect(fieldCast(decide(3500))).toBe(true);
  });
  it('holds it no longer when powers reload twice as fast (Power Hour)', () => {
    expect(fieldCast(decide(3000, 4, 7000, 20000))).toBe(false);
    expect(fieldCast(decide(3500, 4, 7000, 20000))).toBe(true);
  });
});

describe('a lane power counts only enemies over a quarter of their HP (fuzz case 17)', () => {
  // Two Commandos at 19% both fell to own troops during the observation delay and the Creeping Barrage met
  // `powerNoTarget`; strikes already skip such targets.
  it('holds Rocket Volley for two Corsairs at 20%', () => {
    expect(fieldCast(decide(30_000, 2, 2000))).toBe(false);
  });
  it('casts it for two at 30%', () => {
    expect(fieldCast(decide(30_000, 2, 3000))).toBe(true);
  });
});

describe('an own cast still acting holds back a strike too (push 58, T3)', () => {
  // Sharpshooter is the Gunpowder Field strike: it aims at a target that must still stand when the shot lands.
  it('fires Sharpshooter at the Cuirassiers when the Home power was cast long ago', () => {
    expect(fieldCast(decide(30_000, 4, 7000, 10000, 'sharpshooter', 'cuirassier'))).toBe(true);
  });
  it('holds it while the own Volley Fire is still acting', () => {
    for (const ms of [0, 1500, 2500]) expect(fieldCast(decide(ms, 4, 7000, 10000, 'sharpshooter', 'cuirassier')), `${ms} ms`).toBe(false);
  });
});
