/**
 * The bots' drop-3 rules on the real sim and CONTENT-3's C3a (the Modern overlay, `contentFor({ signatures: 3 })`;
 * docs/signatures/PLAN-3.md 6.5). The rule tests run on the fake drop-3 content (`sig3Helpers.ts`); this file checks
 * that C3a carries the facts those tests assume, that the sim's drop-3 records reach the bots, that a match replays,
 * and that the rules act there (the AI with drop 3 off plays differently). No hash is pinned: C3a's numbers are still
 * tuned. The Future's cards join with C3b.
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
import { fake3Book, sig3OffContent, stripSig3 } from './sig3Helpers';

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
    const kinds = (id: string) => {
      const s = book.units[id]?.sig;
      return { fuse: s?.fuse, dive: s?.dive?.shape ?? null, overrun: s?.overrunSize ?? null, primed: s?.primed, cover: s?.cover !== null && s?.cover !== undefined };
    };
    for (const id of ['sticky_bomber', 'dive_bomber', 'bulldozer', 'sandbag_carrier', 'assault_gun']) expect(kinds(id), id).toEqual((() => {
      const s = fake3Book.units[id]?.sig;
      return { fuse: s?.fuse, dive: s?.dive?.shape ?? null, overrun: s?.overrunSize ?? null, primed: s?.primed, cover: s?.cover !== null && s?.cover !== undefined };
    })());
    expect(kinds('sticky_bomber').fuse).toBe(true);
    expect(kinds('dive_bomber')).toMatchObject({ dive: 'bomb', primed: true });
    expect(kinds('bulldozer').overrun).toBe('medium');
    expect(book.units.assault_gun?.sig?.shove).toBe(true);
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

/**
 * C3a's content with the A2.7 reach retarget off (SIM_VERSION 10.1.0 switched it on in every drop). The divers bar below
 * compares the bots' drop-3 rules on and off over 8 fixed seeds; the sim rule re-rolls those seeds' dive damage (on: +18%
 * on 8100-8107, but +2.1% over 48 seeds 8100-8147; off: -0.6% over the same 48), so the bar keeps the 10.0.0 sim rules it
 * was set on. Reported in docs/reports/cloud-a2-7-retarget.md.
 */
const realReachOff = { ...real, battle: { ...real.battle, reachRetarget: 0 } } as typeof real;

/** Warden at VII on the baseline plan against {@link diversOnly} (w1.modern): its trains and the dive damage it took. */
function againstDivers(seed: number, off: boolean): { trains: Record<string, number>; diveDamage: number } {
  const real = realReachOff;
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
      for (let seed = 8100; seed < 8108; seed++) {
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
    // A tolerance of two Bazookas over 8 seeds, so an unrelated content or brain change does not break it; the capped
    // cell gives 40 against 46.
    expect(on.bazooka).toBeGreaterThanOrEqual(off.bazooka - 2);
    // At most 5% more dive damage with the rules on (1.9% more on these seeds).
    expect(on.dive * 100).toBeLessThanOrEqual(off.dive * 105);
  }, 120_000);
});
