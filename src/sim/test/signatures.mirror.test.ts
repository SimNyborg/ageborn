/**
 * Side symmetry (signatures drop 1, F1d item 1; DESIGN A18.17.14, G7's first-mover row): a symmetric setup played from
 * both sides stays a mirror image, tick for tick. Both sides field the same loadout and golden 18's build-order
 * player (no randomness: it holds, gathers, charges and trains by the same rules on either side), so every rule that
 * treats the sides alike keeps side 1's state the mirror of side 0's, and a rule that favours a side, or the side
 * processed first, breaks it at once. The kits play every drop-1 kind in Stone and in Medieval, and one live kit plays
 * the live content.
 *
 * Two tie-breaks are deliberate and are switched off here, because they part the twins on purpose:
 * - the A9a de-phase (a fresh first swing waits 0 or 3 ticks by a hash of the unit's id and the tick; the unit
 *   processed second then keeps the two impacts 3 ticks apart), and
 * - the ranks' jitter (a ranked unit's gap behind its front, ± a share by a hash of its id).
 * Both are fair by side: the de-phase's coin is a hash, and its adjustment by the unit processed second gives the same
 * result whichever twin is processed first (the faster swing lands first, equal swings by the first unit's coin). The
 * lead's paired mirror test of 2026-12-24 measured it with the bots: 1,000 Standard seeds, each played twice with the
 * bots' random streams swapped, gave side 0 48.5% ± 2.0 on drop-1 content (`docs/signatures/reports/f1-sim.md`).
 */
import { describe, expect, it } from 'vitest';
import type { AgeId, CompiledContent, FormatId, Side, TraySlot } from '@/contracts';
import { contentFor } from '@/content/drops';
import { LANE_MLU } from '@/core';
import { SimImpl, createSim } from '../createSim';
import { simCtx } from '../debug';
import { xOf } from '../geometry';
import { stepTick } from '../step';
import { dephaseMoves, type FreshSwing } from '../systems/combat';
import { spawnUnit } from '../units';
import { Stamper, baselineLoadout, matchConfig, sideConfig } from './helpers';
import { sigPlayer, type SigPlan } from './sigPlayer';

/** `content` with the two deliberate tie-breaks off (see the module doc). */
function untied(content: CompiledContent, dephase = false): CompiledContent {
  const formation = content.economy.formation;
  // The battle block is read loosely by the sim (`battleOf`): content that predates a field keeps its default.
  const battle = (content as { battle?: object }).battle ?? {};
  return Object.freeze({
    ...content,
    battle: { ...battle, dephaseTicks: dephase ? 3 : 0 },
    economy: { ...content.economy, ...(formation ? { formation: { ...formation, jitterBp: 0 } } : {}) },
  }) as CompiledContent;
}

interface Kit {
  age: AgeId;
  units: string[];
  plan: SigPlan;
  /** Events the kit must raise (`attackStarted.charge` counts charge swings, `attackStarted.shove` shove swings). */
  plays: string[];
}

const plan = (order: TraySlot[]): SigPlan => ({ order, gather: 6, regroup: 2, every: 10, turrets: 1 });

/** Golden 18's two Stone kits, two Medieval kits and a live Stone kit. */
const KITS: Record<string, Kit> = {
  'stone a': {
    age: 'stone',
    units: ['bonker', 'pebbler', 'spear_hunter', 'boulder_hurler', 'belly_bowman', 'drum_shaman', 'hunting_wolves'],
    plan: plan([0, 1, 1, 2, 6, 6, 0, 4, 5, 3]),
    plays: ['attackStarted.shove', 'knockback', 'formed'],
  },
  'stone b': {
    age: 'stone',
    units: ['hide_shield', 'tuskback', 'woolly_rhino', 'torch_runner', 'scorpion', 'pebbler', 'legion'],
    plan: plan([1, 1, 0, 0, 3, 2, 3, 4, 6, 5]),
    plays: ['attackStarted.charge', 'charged', 'formed'],
  },
  'medieval a': {
    age: 'medieval',
    units: ['footman', 'longbowman', 'destrier_knight', 'flailman', 'crossbowman', 'herald', 'kennel_master'],
    plan: plan([0, 1, 0, 2, 3, 4, 0, 5, 6, 1]),
    plays: ['attackStarted.charge', 'glanced', 'formed', 'abilityUsed'],
  },
  'medieval b': {
    age: 'medieval',
    units: ['pikeman', 'brigand', 'greatsword_knight', 'squire_pair', 'friar', 'yeoman_archer', 'mangonel_cart'],
    plan: plan([0, 1, 3, 2, 5, 0, 4, 6, 3, 1]),
    plays: ['healed', 'died'],
  },
  'live stone': {
    age: 'stone',
    units: ['bonker', 'pebbler', 'tuskback', 'spear_hunter', 'hide_shield', 'sabertooth', 'woolly_rhino'],
    plan: plan([0, 1, 2, 3, 4, 0, 5, 6, 1, 2]),
    plays: ['died', 'abilityUsed'],
  },
};

/** Keys a mirror twin may differ in: ids (spawn order) and fields that name a side. */
const SKIP = /^id$|^pid$|Id$|Ids$|^prevX$|^side$|Side$|^fx$|^picks$|^summons$|^lastHitCast$/;
/** Lane positions (x, mlu): side 1's mirror is `LANE_MLU - x`. */
const XS = new Set(['x', 'toX', 'fromX', 'leapFrom', 'leapTo']);

/**
 * One unit, projectile or side as its side sees it: positions mirrored for side 1, ids and side fields left out. A
 * leap's `moved` is a signed x step and a walk's an own-side step (no rule reads its sign), so its size is compared.
 */
function own(v: unknown, side: Side): unknown {
  if (Array.isArray(v)) return v.map((e) => own(e, side));
  if (v === null || typeof v !== 'object') return v;
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(v).sort()) {
    if (SKIP.test(k)) continue;
    const x = (v as Record<string, unknown>)[k];
    if (typeof x === 'number' && XS.has(k) && x !== 0) out[k] = side === 0 ? x : LANE_MLU - x;
    else if (typeof x === 'number' && k === 'moved') out[k] = Math.abs(x);
    else out[k] = own(x, side);
  }
  return out;
}

type Item = { side: Side; hp?: number };
const bag = (items: readonly Item[], side: Side): string[] =>
  items
    .filter((u) => u.side === side && (u.hp === undefined || u.hp > 0))
    .map((u) => JSON.stringify(own(u, side)))
    .sort();

/** The first part of the state where side 1 is not side 0's mirror, or null. */
function asymmetry(sim: ReturnType<typeof createSim>): string | null {
  const s = simCtx(sim).s;
  const parts: [string, readonly Item[]][] = [
    ['units', s.units],
    ['projectiles', s.projectiles as readonly Item[]],
    ['casts', s.casts as readonly Item[]],
    ['traps', s.traps as readonly Item[]],
  ];
  for (const [name, items] of parts) {
    const a = bag(items, 0);
    const b = bag(items, 1);
    if (a.join('\n') !== b.join('\n')) return `${name} at tick ${s.tick}: ${a.filter((x) => !b.includes(x))[0] ?? ''} | ${b.filter((x) => !a.includes(x))[0] ?? ''}`;
  }
  const sides = s.sides.map((x, i) => JSON.stringify(own(x, i as Side)));
  return sides[0] === sides[1] ? null : `sides at tick ${s.tick}: ${sides[0]} | ${sides[1]}`;
}

/** Plays the kit on both sides for `ticks` ticks; returns the first asymmetry (null if none) and the events raised. */
function playMirror(content: CompiledContent, kit: Kit, ticks: number): { broke: string | null; tick: number; seen: Set<string> } {
  const lo = baselineLoadout(content, kit.age);
  const format: FormatId = kit.age === 'stone' ? 'short' : `w1.${kit.age}`;
  const twin = (label: string) => sideConfig(content, { isBot: true, label, loadouts: { [kit.age]: { ...lo, units: kit.units } } });
  const sim = createSim(matchConfig({ seed: 2412, format, content, sides: [twin('Twin 0'), twin('Twin 1')] }));
  const players = [sigPlayer(content, 0, kit.plan), sigPlayer(content, 1, kit.plan)] as const;
  const stamper = new Stamper(sim);
  const seen = new Set<string>();
  for (let t = 0; t < ticks && !sim.state.outcome; t += 1) {
    const cmds = [...players[0](sim.observe(0)), ...players[1](sim.observe(1))];
    for (const e of stamper.step(...cmds)) {
      const ev = e as { e: string; charge?: boolean; shove?: boolean };
      seen.add(ev.charge ? `${ev.e}.charge` : ev.shove ? `${ev.e}.shove` : ev.e);
    }
    const broke = asymmetry(sim);
    if (broke) return { broke, tick: sim.state.tick, seen };
  }
  return { broke: null, tick: sim.state.tick, seen };
}

describe('side symmetry: a symmetric setup played from both sides stays a mirror image (F1d)', () => {
  const drop = untied(contentFor({ signatures: 1 }));
  for (const name of ['stone a', 'stone b', 'medieval a', 'medieval b']) {
    it(`drop 1, ${name}: 4 minutes without a side difference`, () => {
      const kit = KITS[name] as Kit;
      const r = playMirror(drop, kit, 4800);
      expect(r.broke).toBeNull();
      for (const ev of kit.plays) expect(r.seen.has(ev), `${name} raised no ${ev}`).toBe(true);
    }, 120000);
  }

  it('the live content, a Stone kit: 4 minutes without a side difference', () => {
    const kit = KITS['live stone'] as Kit;
    const r = playMirror(untied(contentFor({ signatures: 0 })), kit, 4800);
    expect(r.broke).toBeNull();
    for (const ev of kit.plays) expect(r.seen.has(ev), `live raised no ${ev}`).toBe(true);
  }, 120000);

  it('the check is live: the de-phase parts the twins at their first swings', () => {
    const r = playMirror(untied(contentFor({ signatures: 1 }), true), KITS['stone a'] as Kit, 4800);
    expect(r.broke).not.toBeNull();
    expect(r.seen.has('attackStarted')).toBe(true);
  }, 120000);
});

/** The first swings of a mirror duel of `card` (one each) started after `offset` idle ticks: impact ticks by unit id. */
function firstImpacts(content: CompiledContent, card: string, offset: number, seed = 1): number[] {
  const empty = { units: [null, null, null, null, null, null], turrets: [null, null], powers: { home: null, field: null } };
  const side = (label: string) => ({ label, isBot: true, loadouts: { stone: empty }, levels: {}, skins: {} });
  const sim = new SimImpl({ seed, format: 'full', content, sides: [side('A'), side('B')], training: { noClock: true, manualLastStand: [false, false], stanceEnabled: [false, false] } });
  const ctx = sim.ctx;
  ctx.s.sides[0].lastStand = 'used';
  ctx.s.sides[1].lastStand = 'used';
  for (let i = 0; i < offset; i += 1) stepTick(ctx, []);
  const start = LANE_MLU / 2 - 150_000;
  spawnUnit(ctx, 0, card, xOf(start, 0), 1, true);
  spawnUnit(ctx, 1, card, xOf(start, 1), 1, true);
  const out: Record<number, number> = {};
  for (let t = 0; t < 600 && Object.keys(out).length < 2; t += 1) {
    for (const e of stepTick(ctx, [])) if (e.e === 'attackStarted' && out[e.id] === undefined) out[e.id] = e.tick + e.windupTicks;
  }
  return Object.values(out);
}

describe('the de-phase on drop content does not depend on the processing order (F1e)', () => {
  const T = 1000;
  const pending = (swings: Record<number, { target: number; impact: number }>) => (id: number) => swings[id] ?? null;

  it('gives the same moves whatever the order of the fresh swings', () => {
    // three mutual pairs (both fresh, one fresh and one already swinging, both fresh but 3 apart) and a one-way swing
    const fresh: FreshSwing[] = [
      { id: 4, d: 0, impact: T + 8, target: 9 },
      { id: 9, d: 0, impact: T + 8, target: 4 },
      { id: 5, d: 3, impact: T + 11, target: 12 },
      { id: 7, d: 0, impact: T + 8, target: 15 },
      { id: 15, d: 3, impact: T + 11, target: 7 },
      { id: 21, d: 0, impact: T + 8, target: 4 },
    ];
    const swings = { 4: { target: 9, impact: T + 8 }, 9: { target: 4, impact: T + 8 }, 5: { target: 12, impact: T + 11 }, 12: { target: 5, impact: T + 10 }, 7: { target: 15, impact: T + 8 }, 15: { target: 7, impact: T + 11 }, 21: { target: 4, impact: T + 8 } };
    for (let tick = T; tick < T + 40; tick += 1) {
      const a = dephaseMoves(fresh, pending(swings), tick, 3);
      const b = dephaseMoves([...fresh].reverse(), pending(swings), tick, 3);
      expect([...b.entries()].sort()).toEqual([...a.entries()].sort());
      // 7 and 15 land 3 apart already; 21's target swings at 9, not at it
      expect(a.has(7) || a.has(15) || a.has(21)).toBe(false);
      // the equal pair: exactly one of 4 and 9 moves
      expect(Number(a.has(4)) + Number(a.has(9))).toBe(1);
    }
  });

  it('keeps a fresh swing apart from a target that is already swinging, whichever id is lower', () => {
    // the one-pass rule missed this when the target started its swing after the fresh one in the same tick
    for (const [me, it] of [[3, 8], [8, 3]] as const) {
      const moves = dephaseMoves([{ id: me, d: 0, impact: T + 8, target: it }], pending({ [it]: { target: me, impact: T + 9 } }), T, 3);
      expect(moves.get(me), `${me} against ${it}`).toBe(3);
    }
  });

  it("lets a coin of the pair, not the lower id, pick the one that waits", () => {
    let lower = 0;
    for (let tick = T; tick < T + 200; tick += 1) {
      const moves = dephaseMoves([{ id: 4, d: 0, impact: tick + 8, target: 9 }, { id: 9, d: 0, impact: tick + 8, target: 4 }], pending({ 4: { target: 9, impact: tick + 8 }, 9: { target: 4, impact: tick + 8 } }), tick, 3);
      if (moves.has(4)) lower += 1;
    }
    expect(lower).toBeGreaterThan(70);
    expect(lower).toBeLessThan(130);
  });

  it('lets the match seed pick who strikes first: the same first clash goes either way across seeds', () => {
    // the unsalted coin gave the first clash of every match to the same side (the same ids at nearly the same tick)
    const drop = contentFor({ signatures: 1 });
    const live = contentFor({ signatures: 0 });
    const side0First = (c: CompiledContent): number => {
      let n = 0;
      for (let seed = 1; seed <= 40; seed += 1) {
        const [a, b] = firstImpacts(c, 'bonker', 0, seed);
        if ((a ?? 0) < (b ?? 0)) n += 1;
      }
      return n;
    };
    const d = side0First(drop);
    expect(d).toBeGreaterThan(8);
    expect(d).toBeLessThan(32);
    // live content keeps today's coin: one side every time
    expect([0, 40]).toContain(side0First(live));
  });

  it("still lands a mirror duel's first blows 3 ticks apart (the sim's two passes)", () => {
    const drop = contentFor({ signatures: 1 });
    for (const card of ['bonker', 'tuskback', 'hide_shield']) {
      for (let offset = 0; offset < 12; offset += 1) {
        const [a, b] = firstImpacts(drop, card, offset);
        expect(Math.abs((a ?? 0) - (b ?? 0)), `${card} +${offset}`).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
