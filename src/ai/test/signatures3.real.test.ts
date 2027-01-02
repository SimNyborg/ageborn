/**
 * The bots' drop-3 rules on the real sim and CONTENT-3's drop 3 (C3a's Modern and C3b's Future, `contentFor({
 * signatures: 3 })`; docs/signatures/PLAN-3.md 6.5). The rule tests run on the same content; this file checks that it
 * carries the facts those tests assume, that the sim's drop-3 records reach the bots, that a match replays, and that
 * the rules act there (the AI with drop 3 off plays differently). No hash is pinned: the numbers are still tuned.
 *
 * One direction is pinned (A3 round 4): against divers the anti-air ×1.25 must not swap the bot's best anti-air for a
 * weaker one. The capped cell did (the Bazooka Trooper's cell against the Dive Bomber is already 1, the Rifleman's
 * 0.79 rose to 0.99): against GATES-3's `mono_dive` Warden at VII trained 7.3 Bazookas a match with the rules on
 * against 9.1 off, and took 40% more dive damage. This file's divers-only side (8 seeds) gives 48 Bazookas on against
 * 46 off and 1.9% more dive damage (A3 round 5, the split's diver trigger off); with the cap back, 40 against 46. The
 * test allows two Bazookas of slack so that an unrelated change does not break it. The whole A/B against
 * `mono_dive`, each rule alone over 15 cells, is in the report.
 */
import { describe, expect, it } from 'vitest';
import type { BotController, Command, Observation, Side, SimEvent } from '@/contracts';
import { contentFor } from '@/content/drops';
import { fnv1a32 } from '@/core';
import { createSim } from '@/sim';
import { botProfile, createBot, runHeadless } from '@/ai';
import { cardBook } from '../book';
import { baselineLoadout } from './helpers';
import { botSide, fixedConfig, fixedProfiles, type FixedCase } from './sigRuns';
import { sig3OffContent, stripSig3 } from './sig3Helpers';

const real = contentFor({ signatures: 3 });
const book = cardBook(real);

/** Rook's planters against Boomsworth (Modern, tier VII each): a match with stuck charges, duds and blasts. */
const ROOK: FixedCase = { name: 'w1.modern rook VII vs boomsworth VII', format: 'w1.modern', seed: 403, generals: ['rook', 'boomsworth'], tiers: [7, 7], level: 7, plans: 'general' };

function play(k: FixedCase, off: Side | null) {
  const cfg = fixedConfig(real, k);
  const sim = createSim(cfg);
  const profiles = fixedProfiles(real, k);
  const fields = new Set<string>();
  const events: Record<string, number> = {};
  const seats = profiles.map((p, s) => {
    const side = s as Side;
    const bot = createBot(p, side, cfg.seed, side === off ? sig3OffContent(real) : real);
    const controller: BotController = {
      snapshotDelayTicks: bot.snapshotDelayTicks,
      onTick: (o: Observation) => {
        for (const u of o.units) for (const f of ['fuse', 'diving', 'coverOff', 'primed'] as const) if (u[f] !== undefined) fields.add(f);
        return bot.onTick(side === off ? stripSig3(o) : o);
      },
    };
    return { side, controller };
  });
  const r = runHeadless(sim, seats, {
    onEvents: (es: readonly SimEvent[]) => {
      for (const e of es) if (e.e === 'fuse' || e.e === 'dive') events[`${e.e}.${e.phase}`] = (events[`${e.e}.${e.phase}`] ?? 0) + 1;
    },
  });
  return { hash: sim.hash(), commandHash: fnv1a32(JSON.stringify(r.commands)), ticks: r.ticks, fields, events };
}

describe("drop 3's AI on C3a's Modern content", () => {
  it('switches the AI on and carries the facts the rule tests assume', () => {
    expect(book.sig3Active).toBe(true);
    const s = (id: string) => book.units[id]?.sig;
    // Modern (C3a)
    expect(s('sticky_bomber')?.fuse).toBe(true);
    expect(s('dive_bomber')).toMatchObject({ dive: { shape: 'bomb' }, primed: true });
    expect(s('bulldozer')?.overrunSize).toBe('medium');
    expect(s('sandbag_carrier')?.cover).not.toBeNull();
    expect(s('assault_gun')?.shove).toBe(true);
    // The Future (C3b): the hardlight wall and its EMP switch, the heal tags, the pulse, the glints, the strafe, the
    // Board Bandit's Overrun
    expect(s('barrier_trooper')?.hardlight).toBe(true);
    expect(s('emp_saboteur')).toMatchObject({ empSwitch: { offTicks: 60 }, primed: true });
    expect(s('repair_drone')?.healTags).toEqual(['mech']);
    expect(s('bio_weaver')?.healTags).toEqual(['bio']);
    expect(s('gravity_sage')).toMatchObject({ pulse: { markTicks: 80 }, primed: true });
    expect(s('chrono_titan')).toMatchObject({ timeStop: true, primed: true });
    expect(s('star_fighter')).toMatchObject({ dive: { shape: 'strafe' }, primed: true });
    expect(s('void_skimmer')?.overrunSize).not.toBeNull();
  });

  it('replays a match with stuck charges, and the bots see the records', () => {
    const a = play(ROOK, null);
    const b = play(ROOK, null);
    expect(b.hash).toBe(a.hash);
    expect(b.commandHash).toBe(a.commandHash);
    expect(a.events['fuse.stuck'] ?? 0).toBeGreaterThan(0);
    expect(a.events['fuse.dud'] ?? 0).toBeGreaterThan(0);
    expect(a.fields.has('fuse')).toBe(true);
  });

  it('plays differently with drop 3 off for the planting side (the rules act on C3a)', () => {
    const on = play(ROOK, null);
    const off = play(ROOK, 0);
    expect(off.commandHash).not.toBe(on.commandHash);
    // Off is deterministic too.
    expect(play(ROOK, 0).commandHash).toBe(off.commandHash);
  });
});

/**
 * A divers-only side (GATES-3's `mono_dive` in miniature, kept in src so the app's typecheck does not reach tools):
 * the Dive Bomber first in an otherwise baseline Modern tray, trained whenever it is affordable, nothing else.
 */
function diversOnly(side: Side): BotController {
  return {
    snapshotDelayTicks: 0,
    onTick: (o: Observation): Command[] => {
      const slot = o.me.tray.indexOf('dive_bomber');
      const cost = real.units.dive_bomber?.cost ?? 0;
      return slot >= 0 && o.me.gold >= cost * 1000 ? [{ t: 'train', side, slot: slot as Extract<Command, { t: 'train' }>['slot'] }] : [];
    },
  };
}

/** Warden at VII on the baseline plan against {@link diversOnly} (w1.modern): its trains and the dive damage it took. */
function againstDivers(seed: number, off: boolean): { trains: Record<string, number>; diveDamage: number } {
  const base = baselineLoadout(real, 'modern');
  const tray = ['dive_bomber', ...base.units.filter((id) => id !== 'dive_bomber')].slice(0, base.units.length) as typeof base.units;
  const sim = createSim({ seed, format: 'w1.modern', content: real, sides: [{ ...botSide(real, 7, { modern: { ...base, units: tray } }), label: 'Divers', isBot: false }, botSide(real, 7, null)] });
  const bot = createBot(botProfile(real, { generalId: 'warden', tier: 7 }), 1, seed, off ? sig3OffContent(real) : real);
  const seats = [
    { side: 0 as Side, controller: diversOnly(0) },
    { side: 1 as Side, controller: { snapshotDelayTicks: bot.snapshotDelayTicks, onTick: (o: Observation) => bot.onTick(off ? stripSig3(o) : o) } },
  ];
  const trains: Record<string, number> = {};
  let diveDamage = 0;
  runHeadless(sim, seats, {
    onEvents: (es: readonly SimEvent[]) => {
      const strikers = new Set<number>();
      for (const e of es) if (e.e === 'dive' && e.phase === 'strike') strikers.add(e.id);
      for (const e of es) {
        if (e.e === 'unitSpawned' && e.side === 1 && !e.summoned) trains[e.card] = (trains[e.card] ?? 0) + 1;
        if (e.e === 'hit' && strikers.has(e.sourceId)) diveDamage += e.damage;
      }
    },
  });
  return { trains, diveDamage };
}

describe("drop 3's AI against divers on C3a's Modern content", () => {
  it('keeps the best anti-air against divers (the ×1.25 keeps the answers in order)', () => {
    const total = (off: boolean) => {
      const t = { bazooka: 0, rifleman: 0, dive: 0 };
      // 48 seeds (A2.7 reach retarget, SIM_VERSION 10.1.0, review a2-7 r1 FIX 1): on the old 8-seed window the sim
      // rule re-rolled the dive damage to +18%; over 48 seeds it reads +2.1% (Bazookas 267 on, 263 off).
      for (let seed = 8100; seed < 8148; seed++) {
        const r = againstDivers(seed, off);
        t.bazooka += r.trains.bazooka_trooper ?? 0;
        t.rifleman += r.trains.rifleman ?? 0;
        t.dive += r.diveDamage;
      }
      return t;
    };
    const on = total(false);
    const off = total(true);
    expect(off.bazooka).toBeGreaterThan(0);
    expect(off.dive).toBeGreaterThan(0);
    // A tolerance of two Bazookas, so an unrelated content or brain change does not break it (set on 8 seeds, where the
    // capped cell gave 40 against 46; kept at 48 seeds, 267 against 263).
    expect(on.bazooka).toBeGreaterThanOrEqual(off.bazooka - 2);
    // At most 5% more dive damage with the rules on (2.1% more on these 48 seeds).
    expect(on.dive * 100).toBeLessThanOrEqual(off.dive * 105);
  }, 120_000);
});
