import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { PPM, seedSfc32 } from '@/core';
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

function decide(sinceHomeCastMs: number, foes = 4, hp = 7000): DecisionTrace {
  const brain = new Brain(
    { book, tier: { ...tierParams(10), mistakeBp: 0, researchFromTicks: 1_000_000_000 }, persona: personalityFor(content, 'echo'), weights: weightsBp(BALANCED_WEIGHTS), mistakeBonusBp: 0, openings: [] },
    seedSfc32('own-cast'),
  );
  const volley = content.powers.volley_fire!;
  const rockets = content.powers.rocket_volley!;
  const powers: Observation['me']['powers'] = {
    home: { card: 'volley_fire', ppm: Math.min(PPM, Math.trunc((sinceHomeCastMs * PPM) / volley.reloadMs)), cost: volley.cost, reloadMs: volley.reloadMs, rateBp: 10000 },
    field: { card: 'rocket_volley', ppm: PPM, cost: rockets.cost, reloadMs: rockets.reloadMs, rateBp: 10000 },
  };
  const units = Array.from({ length: foes }, (_, i) => unit(0, 'corsair', 900 + i * 30, { hp }));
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
