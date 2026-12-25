/**
 * The bots' drop-3 rules on the real sim and CONTENT-3's C3a (the Modern overlay, `contentFor({ signatures: 3 })`;
 * docs/signatures/PLAN-3.md 6.5). The rule tests run on the fake drop-3 content (`sig3Helpers.ts`); this file checks
 * that C3a carries the facts those tests assume, that the sim's drop-3 records reach the bots, that a match replays,
 * and that the rules act there (the AI with drop 3 off plays differently). No hash is pinned: C3a's numbers are still
 * tuned. The Future's cards join with C3b.
 */
import { describe, expect, it } from 'vitest';
import type { BotController, Observation, Side, SimEvent } from '@/contracts';
import { contentFor } from '@/content/drops';
import { fnv1a32 } from '@/core';
import { createSim } from '@/sim';
import { createBot, runHeadless } from '@/ai';
import { cardBook } from '../book';
import { fixedConfig, fixedProfiles, type FixedCase } from './sigRuns';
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
