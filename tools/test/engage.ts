/**
 * The shared engagement pin for scripted lane scenarios (item 15, push 25 review): three set-ups held the samurai where
 * they could not fight (push 19, push 21, push 25's `cut_brace`), and each read its numbers as if they had. Every
 * scenario test pins, over its seeds, that the troop under test attacks and opens on the unit the scenario is about.
 */
import { expect } from 'vitest';
import type { CardId, Side } from '../../src/contracts';
import { engagement, engages, type LaneRun } from '../signatures/scenarios';

export interface EngagePin {
  /** The side and card of the troop under test. */
  side: Side;
  attacker: CardId;
  /** The units the scenario is about: the troop's openings must land on these. */
  targets: readonly CardId[];
  /** At least this share of the fielded troops attack (bp; default all of them). */
  minOpenedBp?: number;
  /** At least this share of those that attack open on a target (bp; default more than half). */
  minOnBp?: number;
}

/** Fails, naming the run, when a run's troop under test does not engage as `pin` asks. */
export function expectEngages(runs: readonly LaneRun[], pin: EngagePin, label: string): void {
  runs.forEach((r, i) => {
    const e = engagement(r, pin.side, pin.attacker);
    expect(e.fielded, `${label}, run ${i + 1}: ${pin.attacker} fielded`).toBeGreaterThan(0);
    expect(engages(e, pin.targets, pin.minOpenedBp ?? 10000, pin.minOnBp ?? 5001), `${label}, run ${i + 1}: ${pin.attacker} engaged ${JSON.stringify(e)}`).toBe(true);
  });
}
