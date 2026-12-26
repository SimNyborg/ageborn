/**
 * Item 55 design-1: a found player's temperament follows the brain it plays (`personaFor(seed, { brain })`): the
 * rusher chatters, the turtle is quiet, the counter-pickers react to your evolve. Without a brain the old weights.
 */
import { describe, expect, it } from 'vitest';
import { personaFor, TEMPERAMENTS, type Temperament } from '../live/persona';

function count(brain?: string): Record<Temperament, number> {
  const n: Record<Temperament, number> = { friendly: 0, sporting: 0, quiet: 0, cocky: 0 };
  for (let seed = 1; seed <= 2000; seed += 1) n[personaFor(seed, brain ? { brain } : {}).temperament] += 1;
  return n;
}

describe('the found player\'s temperament leans by its brain (item 55 design-1)', () => {
  it('Kettle\'s rusher chatters, Moss\'s turtle is quiet and never cocky', () => {
    const kettle = count('kettle');
    const moss = count('moss');
    expect(kettle.cocky + kettle.friendly).toBeGreaterThan(1500);
    expect(kettle.quiet).toBeLessThan(200);
    expect(moss.quiet).toBeGreaterThan(1100);
    expect(moss.cocky).toBe(0);
  });

  it('every brain still meets more than one temperament; without a brain the old mix', () => {
    for (const brain of ['pip', 'kettle', 'ledger', 'boomsworth', 'twins', 'rook', 'tempest']) {
      const n = count(brain);
      expect(TEMPERAMENTS.filter((t) => n[t] > 0).length, brain).toBeGreaterThanOrEqual(3);
    }
    const none = count();
    expect(none.friendly / 2000).toBeGreaterThan(0.28);
    expect(none.cocky / 2000).toBeLessThan(0.22);
    expect(personaFor(7).watch).toEqual({});
  });

  it('the counter-pickers watch your evolve; the same seed and brain give the same persona', () => {
    expect(personaFor(11, { brain: 'rook' }).watch.evolveFoe).toBe(20000);
    expect(personaFor(11, { brain: 'twins' }).watch.evolveFoe).toBe(15000);
    expect(personaFor(11, { brain: 'kettle' }).watch).toEqual({});
    expect(personaFor(11, { brain: 'rook' })).toEqual(personaFor(11, { brain: 'rook' }));
  });
});
