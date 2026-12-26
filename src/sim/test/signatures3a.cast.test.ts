/**
 * Signatures drop 3, SIM-A3: "judged at the cast" (the lead's ruling PLAN-3 14.1.1). An enemy power duds a charge or
 * spoils a dive if it can hit the source, its telegraph runs on some tick of the record's window, and the source stood
 * in its zone on the tick the cast started (step 1), or, for a cast already running when the record was made, on that
 * first tick. A source that walks into a running zone later does not count; one that walks out after the start still
 * duds or spoils. Casts go through a `power` command, as in play.
 */
import { describe, expect, it } from 'vitest';
import type { Sim, SimEvent } from '@/contracts';
import { devMove, devSpawn, simCtx, stepN } from '../debug';
import { castCatches } from '../systems/delayedImpact';
import { arena, ofKind, sideConfig, stun } from './helpers';
import { rt } from './sigHelpers';
import { castOnNextTick, sig3aFixture } from './signatures3aHelpers';

const c = sig3aFixture();
const lane = (): Sim => arena({ content: c, sides: [sideConfig(c, { plan: { warPath: 9 } }), sideConfig(c, { isBot: true, plan: { warPath: 9 } })] });

/** Side 1's Rockslide (home reach, ground only, 1 s telegraph, a 450 lu zone) is aimed at x = `at` lu. */
const rockslideAt = (sim: Sim, at: number): readonly SimEvent[] => castOnNextTick(sim, 1, 'home', 2000 - at);

/** Is `id` in the zone of side 1's newest cast now? */
function caughtNow(sim: Sim, id: number): boolean {
  const ctx = simCtx(sim);
  const cast = ctx.s.casts[ctx.s.casts.length - 1];
  return cast !== undefined && castCatches(ctx, cast, rt(sim, id));
}

interface Planted {
  sim: Sim;
  bomber: number;
  carrier: number;
  blastTick: number;
}

/**
 * A Sticky Bomber sticks one charge on a stunned Tankette near side 1's gate, then steps back to x 1450 (out of reach,
 * no further swing). The charge blows 40 ticks after the swing.
 */
function planted(): Planted {
  const sim = lane();
  const bomber = devSpawn(sim, 0, 'sticky_bomber', { p: 1600 }).id;
  const carrier = devSpawn(sim, 1, 'tankette', { p: 380 }).id;
  stun(sim, carrier, 5000);
  for (let i = 0; i < 200; i += 1) {
    const stuck = ofKind(stepN(sim, 1), 'fuse').find((e) => e.phase === 'stuck');
    if (stuck) {
      devMove(sim, bomber, 1450);
      return { sim, bomber, carrier, blastTick: stuck.blastTick };
    }
  }
  throw new Error('no charge stuck');
}

const fusePhases = (ev: readonly SimEvent[]): string[] => ofKind(ev, 'fuse').map((e) => e.phase);

describe('Fuse: judged at the cast', () => {
  it('duds on a cast started one tick before the blast that lands after it', () => {
    const p = planted();
    stepN(p.sim, p.blastTick - p.sim.state.tick - 2);
    castOnNextTick(p.sim, 1, 'field');
    const cast = simCtx(p.sim).s.casts.at(-1);
    expect(cast?.targetId).toBe(p.bomber);
    expect(cast?.startTick).toBe(p.blastTick - 1);
    expect(cast && cast.telegraphEnd > p.blastTick).toBe(true);
    expect(fusePhases(stepN(p.sim, 1))).toEqual(['dud']);
  });

  it('duds on a cast started on the blast tick itself', () => {
    const p = planted();
    stepN(p.sim, p.blastTick - p.sim.state.tick - 1);
    const ev = castOnNextTick(p.sim, 1, 'field');
    expect(simCtx(p.sim).s.casts.at(-1)?.startTick).toBe(p.blastTick);
    expect(fusePhases(ev)).toEqual(['dud']);
  });

  it('blows when the planter walks into a running zone after the cast started', () => {
    const p = planted();
    stepN(p.sim, p.blastTick - p.sim.state.tick - 11);
    rockslideAt(p.sim, 1800);
    expect(caughtNow(p.sim, p.bomber)).toBe(false);
    stepN(p.sim, 1);
    devMove(p.sim, p.bomber, 1750);
    expect(caughtNow(p.sim, p.bomber)).toBe(true);
    expect(fusePhases(stepN(p.sim, p.blastTick - p.sim.state.tick))).toEqual(['blast']);
  });

  it('still duds when the planter walks out of the zone after the cast started', () => {
    const p = planted();
    devMove(p.sim, p.bomber, 1750);
    stepN(p.sim, p.blastTick - p.sim.state.tick - 11);
    rockslideAt(p.sim, 1800);
    expect(caughtNow(p.sim, p.bomber)).toBe(true);
    devMove(p.sim, p.bomber, 1300);
    stepN(p.sim, 1);
    expect(caughtNow(p.sim, p.bomber)).toBe(false);
    expect(fusePhases(stepN(p.sim, p.blastTick - p.sim.state.tick))).toEqual(['dud']);
  });

  it('a cast already running when the charge sticks counts if the planter is in its zone at the stick, and only then', () => {
    /** The duel; with `castAt`, side 1's Rockslide starts on that tick. Returns the sim and the stuck charge's ticks. */
    const duelAt = (inZone: boolean, castAt: number): { sim: Sim; bomber: number; stuckTick: number; blastTick: number } => {
      const sim = lane();
      const bomber = devSpawn(sim, 0, 'sticky_bomber', { p: 1660 }).id;
      const carrier = devSpawn(sim, 1, 'tankette', { p: 320 }).id;
      stun(sim, carrier, 5000);
      for (let i = 0; i < 200; i += 1) {
        // the zone (x 1575 to 2025, or 1075 to 1525) is up a few ticks before the first swing lands: the bomber (x 1660)
        // stands in it or not
        const step = sim.state.tick + 1 === castAt ? rockslideAt(sim, inZone ? 1800 : 1300) : stepN(sim, 1);
        const stuck = ofKind(step, 'fuse').find((e) => e.phase === 'stuck');
        if (stuck) return { sim, bomber, stuckTick: sim.state.tick, blastTick: stuck.blastTick };
      }
      throw new Error('no charge stuck');
    };
    const probe = duelAt(true, -1).stuckTick;
    const run = (inZone: boolean): string[] => {
      const { sim, bomber, stuckTick, blastTick } = duelAt(inZone, probe - 5);
      expect(stuckTick).toBe(probe);
      const cast = simCtx(sim).s.casts.at(-1);
      expect(cast?.startTick).toBe(probe - 5);
      expect(cast && cast.telegraphEnd > sim.state.tick).toBe(true);
      expect(caughtNow(sim, bomber)).toBe(inZone);
      devMove(sim, bomber, inZone ? 1300 : 1450);
      return fusePhases(stepN(sim, blastTick - sim.state.tick));
    };
    expect(run(true)).toEqual(['dud']);
    expect(run(false)).toEqual(['blast']);
  });
});

describe('Dive: judged at the cast', () => {
  /** A Dive Bomber locks onto two stunned riflemen; returns the lock. */
  function lockedDive(): { sim: Sim; d: number; impactTick: number } {
    const sim = lane();
    const d = devSpawn(sim, 0, 'dive_bomber', { p: 900 }).id;
    for (const x of [1000, 1010]) {
      const id = devSpawn(sim, 1, 'rifleman', { p: 2000 - x }).id;
      stun(sim, id, 5000);
    }
    for (let i = 0; i < 40; i += 1) {
      const tele = ofKind(stepN(sim, 1), 'dive').find((e) => e.phase === 'telegraph');
      if (tele) return { sim, d, impactTick: tele.impactTick };
    }
    throw new Error('no lock');
  }

  it('is spoiled by an air-hitting cast started one tick before the landing', () => {
    const { sim, d, impactTick } = lockedDive();
    stepN(sim, impactTick - sim.state.tick - 2);
    castOnNextTick(sim, 1, 'field');
    expect(simCtx(sim).s.casts.at(-1)?.targetId).toBe(d);
    expect(ofKind(stepN(sim, 1), 'dive').map((e) => e.phase)).toEqual(['spoiled']);
  });

  it('is spoiled by an air-hitting cast already running over the diver when it locks', () => {
    const sim = lane();
    const d = devSpawn(sim, 0, 'dive_bomber', { p: 900 }).id;
    castOnNextTick(sim, 1, 'field');
    const cast = simCtx(sim).s.casts.at(-1);
    expect(cast?.targetId).toBe(d);
    for (const x of [1000, 1010]) stun(sim, devSpawn(sim, 1, 'rifleman', { p: 2000 - x }).id, 5000);
    let tele: (SimEvent & { e: 'dive' }) | undefined;
    for (let i = 0; i < 20 && !tele; i += 1) tele = ofKind(stepN(sim, 1), 'dive').find((e) => e.phase === 'telegraph');
    if (!tele) throw new Error('no lock');
    expect(cast && sim.state.tick < cast.telegraphEnd).toBe(true);
    expect(ofKind(stepN(sim, tele.impactTick - sim.state.tick), 'dive').map((e) => e.phase)).toEqual(['spoiled']);
  });
});
