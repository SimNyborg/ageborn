/**
 * Building with drop 1 (DESIGN A18.17.11 "Building" and "Tiers", docs/signatures/ai-1.md tasks 4-5): Cover before
 * the shooters in a banked wave (III+), formation cards in pairs (V+), Hold to form up before a push and release
 * chargers onto a clear lane (V+), pushes timed to the own War Cry (VII+). Synthetic observations on drop-1 content.
 */
import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { MILLI } from '@/core';
import { FORM_UP_TICKS, PAIR_BONUS, WAR_CRY_WAIT_TICKS } from '../signatures';
import { tierParams } from '../tiers';
import { BotMemory } from '../memory';
import { observation, sigBook, sigBrain, sigDecide, sigUnit } from './sigHelpers';

const ME = 1 as const;
const FOE = 0 as const;
/** Two enemy turrets: the push gate wants 1.3 × 600 = 780 gold of army, so 800 banked is a wave to spend. */
const GATE_TURRETS: Observation['foe']['turrets'] = [{ card: 'rock_tosser', age: 'stone' }, { card: 'angry_beehive', age: 'stone' }, null, null];
const COVER_TRAY = ['bonker', 'pebbler', 'spear_hunter', 'bolas_thrower', 'hide_shield'];

function score(t: ReturnType<typeof sigDecide>, card: string): number {
  return t.candidates.find((c) => c.action.kind === 'train' && c.action.card === card)?.score ?? Number.NaN;
}
const stanceTo = (t: ReturnType<typeof sigDecide>, s: string) => t.candidates.some((c) => c.action.kind === 'stance' && c.action.stance === s);

/** A banked wave: the push gate fails on the enemy turrets and 800 gold is enough to lift the army over it. */
function waveObs(o: { tick?: number; queue?: string[]; units?: Observation['units'] } = {}): Observation {
  return observation({
    side: ME,
    tick: o.tick ?? 1200,
    gold: 800 * MILLI,
    treasury: 3,
    stance: 'hold',
    tray: COVER_TRAY,
    queue: o.queue ?? [],
    foe: { turrets: GATE_TURRETS },
    units: o.units ?? [],
  });
}

describe('Cover first in a banked wave (III+)', () => {
  it('puts the Cover card ahead of every shooter while no own Cover troop is out', () => {
    const on = sigDecide(sigBrain({ tier: 3 }).brain, waveObs());
    for (const shooter of ['pebbler', 'bolas_thrower']) expect(score(on, 'hide_shield')).toBeGreaterThan(score(on, shooter));
    const off = sigDecide(sigBrain({ tier: 3, tierOverride: { sigCoverFirst: false } }).brain, waveObs());
    expect(score(on, 'hide_shield')).toBeGreaterThanOrEqual(score(off, 'hide_shield'));
  });

  it('is done once a Cover troop is out in the bot half or queued, and applies to any burst of two trains (F1-AI)', () => {
    const queued = sigDecide(sigBrain({ tier: 3 }).brain, waveObs({ queue: ['hide_shield'] }));
    const plain = sigDecide(sigBrain({ tier: 3, tierOverride: { sigCoverFirst: false } }).brain, waveObs({ queue: ['hide_shield'] }));
    expect(score(queued, 'hide_shield')).toBe(score(plain, 'hide_shield'));
    // Without the turrets the gate passes, so no banked wave; 800 gold is still a burst of trains (F1-AI, review 9: the
    // rule had no effect while it waited for a banked wave), so the Cover card goes first ...
    const calm = (cf: boolean, gold: number) =>
      sigDecide(sigBrain({ tier: 3, tierOverride: { sigCoverFirst: cf } }).brain, observation({ side: ME, tick: 1200, gold, treasury: 3, tray: COVER_TRAY }));
    const burst = calm(true, 800 * MILLI);
    for (const shooter of ['pebbler', 'bolas_thrower']) expect(score(burst, 'hide_shield')).toBeGreaterThan(score(burst, shooter));
    // ... but gold for one train only is no burst: no reordering.
    const one = sigBook.units['hide_shield']!.cost + sigBook.units['pebbler']!.cost - MILLI;
    expect(score(calm(true, one), 'hide_shield')).toBe(score(calm(false, one), 'hide_shield'));
  });
});

describe('formation cards in pairs (V+)', () => {
  it('a Cover card trained in a banked wave makes its partners (Cover, Reach) score the pair bonus next', () => {
    const { brain } = sigBrain({ tier: 5 });
    const first = sigDecide(brain, waveObs());
    expect(first.action).toMatchObject({ kind: 'train', card: 'hide_shield' });
    const next = waveObs({ tick: 1240, queue: ['hide_shield'] });
    const paired = sigDecide(brain, next);
    const fresh = sigDecide(sigBrain({ tier: 5 }).brain, next);
    expect(score(paired, 'hide_shield') - score(fresh, 'hide_shield')).toBe(PAIR_BONUS);
    expect(score(paired, 'spear_hunter') - score(fresh, 'spear_hunter')).toBe(PAIR_BONUS);
    expect(score(paired, 'pebbler')).toBe(score(fresh, 'pebbler'));
  });

  it('tier IV never plans one', () => {
    const { brain } = sigBrain({ tier: 4 });
    sigDecide(brain, waveObs());
    const next = waveObs({ tick: 1240, queue: ['hide_shield'] });
    expect(score(sigDecide(brain, next), 'spear_hunter')).toBe(score(sigDecide(sigBrain({ tier: 4 }).brain, next), 'spear_hunter'));
  });
});

describe('Hold to form up before a push, chargers onto a clear lane (V+)', () => {
  /** Holding at the default flag (320) with these units; nothing stands in the way of a push. */
  const held = (units: Observation['units'], tick = 1200) => observation({ side: ME, tick, gold: 0, treasury: 3, stance: 'hold', units });

  it('waits while two Cover troops at the flag have not formed their wall, then charges', () => {
    const { brain } = sigBrain({ tier: 5 });
    const shields = (formed: boolean) => [sigUnit(ME, 'hide_shield', 310, formed ? { formation: 'shieldWall' } : {}), sigUnit(ME, 'hide_shield', 340, formed ? { formation: 'shieldWall' } : {})];
    expect(stanceTo(sigDecide(brain, held(shields(false))), 'charge')).toBe(false);
    expect(stanceTo(sigDecide(sigBrain({ tier: 5 }).brain, held(shields(true))), 'charge')).toBe(true);
    // At most FORM_UP_TICKS.
    expect(stanceTo(sigDecide(brain, held(shields(false), 1200 + FORM_UP_TICKS + 20)), 'charge')).toBe(true);
    // Without the tier column the push goes at once.
    expect(stanceTo(sigDecide(sigBrain({ tier: 5, tierOverride: { sigFormations: false } }).brain, held(shields(false))), 'charge')).toBe(true);
  });

  it('releases held chargers only onto a lane clear for their run-up', () => {
    const near = held([sigUnit(ME, 'tuskback', 320), sigUnit(FOE, 'hoplite', 420)]);
    expect(stanceTo(sigDecide(sigBrain({ tier: 5 }).brain, near), 'charge')).toBe(false);
    const clear = held([sigUnit(ME, 'tuskback', 320), sigUnit(FOE, 'hoplite', 700)]);
    expect(stanceTo(sigDecide(sigBrain({ tier: 5 }).brain, clear), 'charge')).toBe(true);
  });

  it('waits for a second charger on its way, so both charge as one (a Wedge; F1-AI)', () => {
    // One Tuskback at the flag, a second walking up behind it, or one in the queue: wait (at most FORM_UP_TICKS).
    const behind = held([sigUnit(ME, 'tuskback', 320), sigUnit(ME, 'tuskback', 80), sigUnit(FOE, 'hoplite', 900)]);
    expect(stanceTo(sigDecide(sigBrain({ tier: 5 }).brain, behind), 'charge')).toBe(false);
    const queued = observation({ side: ME, tick: 1200, gold: 0, treasury: 3, stance: 'hold', queue: ['tuskback'], units: [sigUnit(ME, 'tuskback', 320), sigUnit(FOE, 'hoplite', 900)] });
    expect(stanceTo(sigDecide(sigBrain({ tier: 5 }).brain, queued), 'charge')).toBe(false);
    // Both at the flag, or a lone charger with none coming: release.
    const both = held([sigUnit(ME, 'tuskback', 320), sigUnit(ME, 'tuskback', 300), sigUnit(FOE, 'hoplite', 900)]);
    expect(stanceTo(sigDecide(sigBrain({ tier: 5 }).brain, both), 'charge')).toBe(true);
    const alone = held([sigUnit(ME, 'tuskback', 320), sigUnit(FOE, 'hoplite', 900)]);
    expect(stanceTo(sigDecide(sigBrain({ tier: 5 }).brain, alone), 'charge')).toBe(true);
  });
});

describe('pushes timed to the own War Cry (VII+)', () => {
  /** The Piper cried at tick 1000 (an enemy within its reach); its next cry is ready at 1000 + 10 s. */
  const cried = observation({ side: ME, tick: 1000, ageIndex: 1, stance: 'hold', units: [sigUnit(ME, 'aulos_piper', 320, { id: 77 }), sigUnit(FOE, 'hoplite', 400)] });
  const later = (tick: number) => observation({ side: ME, tick, ageIndex: 1, gold: 0, treasury: 3, stance: 'hold', units: [sigUnit(ME, 'aulos_piper', 320, { id: 77 })] });

  it('waits for a cry ready within 4 s, not for one further off', () => {
    const every = sigBook.units.aulos_piper?.warCryTicks ?? 0;
    expect(every).toBe(200);
    const soon = 1000 + every - WAR_CRY_WAIT_TICKS + 10 - 6;
    const mem = () => {
      const m = new BotMemory(sigBook);
      m.observe(cried);
      return m;
    };
    expect(stanceTo(sigDecide(sigBrain({ tier: 7 }).brain, later(soon), { memory: mem() }), 'charge')).toBe(false);
    expect(stanceTo(sigDecide(sigBrain({ tier: 7 }).brain, later(1060), { memory: mem() }), 'charge')).toBe(true);
    // Tier VI does not time its pushes to the cry.
    expect(stanceTo(sigDecide(sigBrain({ tier: 6 }).brain, later(soon), { memory: mem() }), 'charge')).toBe(true);
  });
});

describe('the signature tier columns (A18.17.11 "Tiers")', () => {
  it('0-II plan nothing; III-IV Cover first; V+ formations and the Legion; VII+ the War Cry', () => {
    const at = (t: number) => tierParams(t);
    expect([0, 1, 2, 3, 4, 5].map((t) => at(t).sigCoverFirst)).toEqual([false, false, false, true, true, true]);
    expect([0, 2, 4, 5, 10].map((t) => at(t).sigFormations)).toEqual([false, false, false, true, true]);
    expect([4, 5, 7].map((t) => at(t).sigLegion)).toEqual([false, true, true]);
    expect([6, 7, 10].map((t) => at(t).sigWarCry)).toEqual([false, true, true]);
  });
});
