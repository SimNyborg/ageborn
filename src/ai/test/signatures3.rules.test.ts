/**
 * The bots' drop-3 rules (DESIGN A18.17.18 "The AI", docs/signatures/PLAN-3.md 6.5) on CONTENT-3's drop 3 (C3a's
 * Modern and C3b's Future, `contentFor({ signatures: 3 })`; the fake content of the inert half is gone since A3 round 7)
 * with synthetic observations: the book's drop-3 facts, the tier columns, every rule on and with
 * its column (or its content) off. Live, drop-1 and drop-2 content carry none of the facts (`sig3Active` false), so
 * their play is unchanged (`signatures3.identity.test.ts`, the earlier drops' AI tests).
 */
import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { BP, MILLI, seedSfc32 } from '@/core';
import { lineFrontValue, shieldWallValue } from '../balls';
import { cardBook } from '../book';
import { counterScore, sampleOfUnits } from '../counters';
import { BotMemory } from '../memory';
import { powerOption, type PowerContext } from '../scoring';
import {
  EPIC_ASK_BP,
  EPIC_ASK_TICKS,
  FUSE_ALONE_PENALTY,
  HEAL_TAGS_PENALTY,
  Sig3Track,
  cycleReady,
  diveThreatExtra,
  diverOverhead,
  drop3Epic,
  epicAskBonus,
  fuseTrainBonus,
  healTagsBonus,
  holdBreakImpact,
  holdBreakWanted,
  livingFirstWanted,
  planterIds,
  sig3Cell,
  splitWanted,
  sweeperCards,
  walkTicks,
} from '../sig3';
import { tierParams } from '../tiers';
import { baselineLoadout } from './helpers';
import { fake2, sig2Content } from './sig2Helpers';
import { contentFor } from '@/content/drops';
import { sig3Unit } from './sig3Helpers';
import { playFixed, type FixedCase } from './sigRuns';
import { liveBook, observation, sigBook, sigBrain, sigDecide, viewOf } from './sigHelpers';

const ME = 1 as const;
const FOE = 0 as const;
/** CONTENT-3's drop 3 (C3a's Modern and C3b's Future), the content the rules play on. */
const real = contentFor({ signatures: 3 });
const book = cardBook(real);
const drop2Book = cardBook(sig2Content ?? fake2);
type Trace = ReturnType<typeof sigDecide>;
type Over = NonNullable<Parameters<typeof sigBrain>[0]>['tierOverride'];

function score(t: Trace, card: string): number {
  return t.candidates.find((c) => c.action.kind === 'train' && c.action.card === card)?.score ?? Number.NaN;
}
const stanceTo = (t: Trace, s: string) => t.candidates.some((c) => c.action.kind === 'stance' && c.action.stance === s);

function decide(obs: Observation, tier: number, over: Over = {}, b = book): Trace {
  return sigDecide(sigBrain({ tier, book: b, tierOverride: over }).brain, obs, { book: b });
}
function delta(obs: Observation, tier: number, card: string, off: Over): number {
  return score(decide(obs, tier), card) - score(decide(obs, tier, off), card);
}

const MODERN_TRAY = ['rifleman', 'tankette', 'sticky_bomber', 'sandbag_carrier', 'gyrocopter', 'dive_bomber', 'bulldozer'];
const FUTURE_TRAY = ['photon_knight', 'pulse_trooper', 'walker_mech', 'rail_gunner', 'repair_drone', 'barrier_trooper', 'emp_saboteur'];

interface At {
  gold?: number;
  queue?: string[];
  stance?: 'charge' | 'hold' | 'fallback';
  holdP?: number;
  tick?: number;
  foe?: Partial<Observation['foe']>;
}
function modern(units: Observation['units'], o: At = {}): Observation {
  return observation({
    side: ME,
    tick: o.tick ?? 2400,
    ageIndex: 5,
    gold: o.gold ?? 400 * MILLI,
    treasury: 3,
    mountsOwned: 2,
    tray: MODERN_TRAY,
    turretCards: [...baselineLoadout(real, 'modern').turrets],
    queue: o.queue ?? [],
    ...(o.stance ? { stance: o.stance } : {}),
    ...(o.holdP !== undefined ? { holdP: o.holdP } : {}),
    ...(o.foe ? { foe: o.foe } : {}),
    units,
  });
}
function future(units: Observation['units'], o: At = {}): Observation {
  return observation({
    side: ME,
    tick: o.tick ?? 2400,
    ageIndex: 6,
    gold: o.gold ?? 400 * MILLI,
    treasury: 3,
    mountsOwned: 2,
    tray: FUTURE_TRAY,
    turretCards: [...baselineLoadout(real, 'future').turrets],
    queue: o.queue ?? [],
    ...(o.stance ? { stance: o.stance } : {}),
    ...(o.holdP !== undefined ? { holdP: o.holdP } : {}),
    ...(o.foe ? { foe: o.foe } : {}),
    units,
  });
}

describe('the book reads the drop-3 facts from the content fields', () => {
  it('reads every kind on the drop-3 cards', () => {
    const u = book.units;
    expect(u.sticky_bomber?.sig?.fuse).toBe(true);
    expect(u.dive_bomber?.sig?.dive).toEqual({ shape: 'bomb', half: 50 * MILLI, search: 300 * MILLI, telegraphTicks: 40 });
    expect(u.star_fighter?.sig?.dive).toEqual({ shape: 'strafe', half: 60 * MILLI, search: 200 * MILLI, telegraphTicks: 40 });
    expect(u.barrier_trooper?.sig?.hardlight).toBe(true);
    expect(u.emp_saboteur?.sig?.empSwitch).toEqual({ radius: 120 * MILLI, offTicks: 60 });
    expect(u.repair_drone?.sig?.healTags).toEqual(['mech']);
    expect(u.bio_weaver?.sig?.healTags).toEqual(['bio']);
    expect(u.gravity_sage?.sig?.pulse).toEqual({ radius: 120 * MILLI, markTicks: 80, markBp: 2000 });
    expect(u.gravity_sage?.sig?.timeStop).toBe(false);
    expect(u.chrono_titan?.sig?.timeStop).toBe(true);
    for (const id of ['dive_bomber', 'star_fighter', 'emp_saboteur', 'chrono_titan', 'gravity_sage']) expect(u[id]?.sig?.primed).toBe(true);
    expect(u.bulldozer?.sig?.overrunSize).toBe('medium');
    expect(u.void_skimmer?.sig?.overrunSize).toBe('small');
    expect(u.dive_bomber?.formationBreaker).toBe(true);
    expect(book.sig3Active).toBe(true);
  });

  it('finds no drop-3 fact on live, drop-1 or drop-2 content', () => {
    for (const b of [liveBook, sigBook, drop2Book]) {
      expect(b.sig3Active).toBe(false);
      for (const c of Object.values(b.units)) {
        const s = c.sig;
        if (!s) continue;
        expect([s.fuse, s.dive, s.hardlight, s.empSwitch, s.healTags, s.pulse, s.primed]).toEqual([false, null, false, null, null, null, false]);
      }
    }
  });

  it('keeps the annotations from making a live card a signature card', () => {
    // Live content has death blasts and Time Stop without drop 3: they never give a card `sig` on their own.
    for (const c of Object.values(liveBook.units)) expect(c.sig).toBeNull();
  });

  it('limits the sweeper read to the Legendary cones of drop-3 ages', () => {
    const s = sweeperCards(book);
    expect(s.has('star_leviathan')).toBe(true);
    expect(s.has('lindworm')).toBe(false);
    expect(sweeperCards(drop2Book).size).toBe(0);
  });
});

describe('the tier columns', () => {
  it('opens the answers at III, the plans at V and the timing at VII', () => {
    for (let tier = 0; tier <= 10; tier += 1) {
      const t = tierParams(tier);
      expect([t.sig3Answers, t.sig3Plans, t.sig3Timing]).toEqual([tier >= 3, tier >= 5, tier >= 7]);
    }
  });
});

describe('Fuse (III+: the Sticky Bomber trains with or after a front; V+: the planter in a power value)', () => {
  it('scores a planter down while it would walk out alone', () => {
    expect(delta(modern([]), 3, 'sticky_bomber', { sig3Answers: false })).toBe(-FUSE_ALONE_PENALTY);
    expect(delta(modern([sig3Unit(ME, 'rifleman', 200)]), 3, 'sticky_bomber', { sig3Answers: false })).toBe(0);
    expect(delta(modern([], { queue: ['tankette'] }), 3, 'sticky_bomber', { sig3Answers: false })).toBe(0);
    expect(delta(modern([]), 3, 'rifleman', { sig3Answers: false })).toBe(0);
  });

  it('never moves a score on drop-2 content', () => {
    const v = viewOf(modern([]), drop2Book);
    const c = drop2Book.units.sticky_bomber;
    if (!c) throw new Error('no sticky bomber');
    expect(fuseTrainBonus(c, v, drop2Book)).toBe(0);
  });

  it('weighs a planter with a pending charge ×1.5 in the brain power value (V+ only)', () => {
    const planter = sig3Unit(FOE, 'sticky_bomber', 300, { id: 77 });
    const other = sig3Unit(FOE, 'rifleman', 320, { id: 78 });
    const hull = sig3Unit(ME, 'tankette', 290, { fuse: { tick: 2430, by: 77 } });
    const v = viewOf(modern([planter, other, hull]), book);
    const ctxOf = (tier: number, b = book) => (sigBrain({ tier, book: b }).brain as unknown as { powerCtx(rng: null, v: unknown): PowerContext }).powerCtx(null, v);
    const at5 = ctxOf(5).sig3Bp;
    expect(at5?.(v.foes.find((u) => u.id === 77) as never)).toBe(15000);
    expect(at5?.(v.foes.find((u) => u.id === 78) as never)).toBe(10000);
    expect(ctxOf(4).sig3Bp).toBeUndefined();
    expect(ctxOf(5, drop2Book).sig3Bp).toBeUndefined();
    // And it moves the power's value.
    const slot = v.powerSlots.find((x) => x.info.harmful);
    if (!slot) throw new Error('no harmful power');
    expect(powerOption(v, slot.slot, slot.info, ctxOf(5)).value).toBeGreaterThan(powerOption(v, slot.slot, slot.info, ctxOf(4)).value);
  });

  it('ranks a planter with a pending charge ×1.5 among the strike targets (V+ only; the lead, question 2)', () => {
    const planter = sig3Unit(FOE, 'sticky_bomber', 300, { id: 77 });
    const other = sig3Unit(FOE, 'rifleman', 320, { id: 78 });
    const hull = sig3Unit(ME, 'tankette', 290, { fuse: { tick: 2430, by: 77 } });
    const v = viewOf(modern([planter, other, hull]), book);
    const ctxOf = (tier: number, b = book) => (sigBrain({ tier, book: b }).brain as unknown as { powerCtx(rng: null, v: unknown): PowerContext }).powerCtx(null, v);
    const w = ctxOf(5).sig3StrikeBp;
    expect(w?.(v.foes.find((u) => u.id === 77) as never)).toBe(15000);
    expect(w?.(v.foes.find((u) => u.id === 78) as never)).toBe(10000);
    expect(ctxOf(4).sig3StrikeBp).toBeUndefined();
    expect(ctxOf(5, drop2Book).sig3StrikeBp).toBeUndefined();
    // A strike aims at the planter with the weight, and at a Radio Operator beside it without.
    const strike = Object.values(real.powers).find((p) => p.effect.kind === 'strike');
    if (!strike) throw new Error('no strike power');
    const info = { ...v.powerSlots[0]!.info, def: strike, harmful: true, perUnit: 1 };
    const vr = viewOf(modern([planter, sig3Unit(FOE, 'radio_operator', 320, { id: 79 }), hull]), book);
    const aimR = (c: PowerContext) => powerOption(vr, vr.powerSlots[0]!.slot, info as never, { ...c, strikeK: 1 }).p;
    expect(aimR(ctxOf(5))).toBe(300 * MILLI);
    expect(aimR({ ...ctxOf(5), sig3StrikeBp: undefined } as never)).toBe(320 * MILLI);
  });

  it('reads the planters of pending charges on own units', () => {
    const planter = sig3Unit(FOE, 'sticky_bomber', 500, { id: 77 });
    const hull = sig3Unit(ME, 'tankette', 480, { fuse: { tick: 2430, by: 77 } });
    const done = sig3Unit(ME, 'tankette', 470, { fuse: { tick: 2300, by: 78 } });
    const v = viewOf(modern([planter, hull, done]), book);
    expect([...planterIds(v)]).toEqual([77]);
  });
});

describe('Dive', () => {
  const diver = (p: number, at: number, impactTick = 2440, card = 'dive_bomber') =>
    sig3Unit(FOE, card, p, { air: true, primed: false, diving: { p: at * MILLI, halfLu: card === 'dive_bomber' ? 50 : 60, impactTick } });

  it('counts a diver in its telegraph ×1.5 over own standing troops (the estimate), once', () => {
    const mine = [sig3Unit(ME, 'rifleman', 300), sig3Unit(ME, 'rifleman', 310)];
    const v = viewOf(modern([diver(330, 300), ...mine]), book);
    const value = v.foes[0]?.value ?? 0;
    expect(diveThreatExtra(v, 480 * MILLI)).toBe(Math.trunc((value * 15000) / BP) - value);
    // Flying beyond the radius: the whole ×1.5 counts. Nobody under the point: nothing.
    expect(diveThreatExtra(viewOf(modern([diver(700, 300), ...mine]), book), 480 * MILLI)).toBe(Math.trunc((value * 15000) / BP));
    expect(diveThreatExtra(viewOf(modern([diver(330, 300)]), book), 480 * MILLI)).toBe(0);
    const on = decide(modern([diver(700, 300), ...mine]), 2);
    const off = decide(modern([diver(700, 300), ...mine]), 2, {}, drop2Book);
    expect(on.pressureBp).toBeGreaterThanOrEqual(off.pressureBp);
  });

  it('scores anti-air ×1.25 against a scouted diver (III+)', () => {
    const v = viewOf(modern([diver(700, 300)]), book);
    const sample = sampleOfUnits(v.foes);
    expect(sample[0]?.diver).toBe(true);
    const plain = counterScore(book, 'gyrocopter', sample);
    const answered = counterScore(book, 'gyrocopter', sample, false, true);
    // A18.17.18: ×1.25 (the cell below the cap, so the factor shows).
    expect(Math.trunc((plain * 12500) / BP)).toBeLessThan(BP);
    expect(answered).toBe(Math.trunc((plain * 12500) / BP));
    expect(counterScore(book, 'tankette', sample, false, true)).toBe(counterScore(book, 'tankette', sample));
    // A3 round 4: not capped at 1, so the best answer keeps its lead (a capped cell gave a cell of 1 nothing and the
    // weaker answer the whole factor: C3a's Bazooka Trooper 10,000 against the Rifleman 7,933 became 10,000 / 9,916).
    const s = { card: 'dive_bomber', weight: 1, diver: true as const };
    expect(sig3Cell(book, 'gyrocopter', s, BP)).toBe(12500);
    expect(sig3Cell(book, 'gyrocopter', s, 7933)).toBe(9916);
    expect(sig3Cell(book, 'tankette', s, BP)).toBe(BP);
  });

  it('does not hold to form up under a diver without own anti-air (V+)', () => {
    const noAa = viewOf(modern([diver(700, 300), sig3Unit(ME, 'tankette', 300)]), book);
    expect(diverOverhead(noAa)).toBe(true);
    expect(diverOverhead(viewOf(modern([diver(700, 300), sig3Unit(ME, 'rifleman', 300)]), book))).toBe(false);
    expect(diverOverhead(viewOf(modern([sig3Unit(ME, 'tankette', 300)]), book))).toBe(false);
  });

  describe('breaks the hold under a locked bomb (VII+)', () => {
    const held = [sig3Unit(ME, 'rifleman', 300), sig3Unit(ME, 'rifleman', 310), sig3Unit(ME, 'rifleman', 290)];
    const obs = (units: Observation['units'], impact = 2440) => modern([diver(330, 300, impact), ...units], { stance: 'hold', holdP: 300, tick: 2400 });

    it('taps Charge when three held, unengaged troops can walk out in time', () => {
      const v = viewOf(obs(held), book);
      expect(holdBreakWanted(v, v.now + 1)).toBe(true);
      expect(holdBreakImpact(v, v.now + 1)).toBe(2440);
      const t = decide(obs(held), 7);
      expect(t.sig3?.tap).toBe('dive');
      expect(t.action).toEqual({ kind: 'stance', stance: 'charge' });
      expect(decide(obs(held), 6).sig3?.tap).toBeUndefined();
    });

    it('needs three troops, time to walk out, a bomb and no fight', () => {
      expect(holdBreakWanted(viewOf(obs(held.slice(0, 2)), book), 2407)).toBe(false);
      const need = walkTicks(book.units.rifleman, 50 * MILLI);
      expect(holdBreakWanted(viewOf(obs(held, 2407 + need - 1), book), 2407)).toBe(false);
      expect(holdBreakWanted(viewOf(obs(held, 2407 + need), book), 2407)).toBe(true);
      const strafe = modern([diver(330, 300, 2440, 'star_fighter'), ...held], { stance: 'hold', holdP: 300 });
      expect(holdBreakWanted(viewOf(strafe, book), 2407)).toBe(false);
      const brawl = modern([diver(330, 300), ...held, sig3Unit(FOE, 'rifleman', 320), sig3Unit(FOE, 'rifleman', 330), sig3Unit(FOE, 'rifleman', 335)], { stance: 'hold', holdP: 300 });
      expect(holdBreakWanted(viewOf(brawl, book), 2407)).toBe(false);
      expect(holdBreakWanted(viewOf(modern([diver(330, 300), ...held]), book), 2407)).toBe(false);
    });

    it('does nothing on drop-2 content', () => {
      expect(decide(obs(held), 7, {}, drop2Book).sig3).toBeUndefined();
    });

    it('goes back to Hold at its flag once the bomb has landed and the stance gap allows', () => {
      const { brain } = sigBrain({ tier: 7, book });
      const mem = new BotMemory(book);
      const step = (o: Observation) => {
        mem.observe(o);
        return brain.decide(viewOf(o, book), mem, seedSfc32('tap'));
      };
      // Outnumbered with two turrets up, so the plain stance read wants Hold (the tap only interrupts it).
      const big = [1400, 1420, 1440, 1460].map((p) => sig3Unit(FOE, 'tankette', p));
      const tur = baselineLoadout(real, 'modern').turrets[0] ?? null;
      const turrets: Observation['me']['turrets'] = [tur ? { card: tur, age: 'modern' } : null, tur ? { card: tur, age: 'modern' } : null, null, null];
      const at = (units: Observation['units'], stance: 'hold' | 'charge', tick: number) => ({ ...modern([...units, ...big], { stance, holdP: 300, tick }), me: { ...modern([], { stance, holdP: 300, tick }).me, turrets } });
      expect(step(at([diver(330, 300), ...held], 'hold', 2400)).sig3?.tap).toBe('dive');
      // Charging, bomb still pending: the tap runs and the plain stance logic stays out.
      const during = step(at([diver(330, 300, 2440), ...held], 'charge', 2420));
      expect(stanceTo(during, 'hold')).toBe(false);
      const after = step(at([...held], 'charge', 2470));
      expect(after.sig3?.tap).toBe('back');
      expect(after.action).toEqual({ kind: 'stance', stance: 'hold', holdP: 300 });
    });
  });
});

describe('the EMP switch (V+: living troops ahead of mechs; the rest removed in A3 round 7)', () => {
  const wallOff = (p: number) => sig3Unit(FOE, 'barrier_trooper', p, { coverOff: true });

  it('sends living troops ahead of mechs into a scouted EMP (V+)', () => {
    const emp = sig3Unit(FOE, 'emp_saboteur', 800);
    expect(livingFirstWanted(viewOf(future([emp]), book), book)).toBe(true);
    expect(livingFirstWanted(viewOf(future([emp, sig3Unit(ME, 'walker_mech', 400)]), book), book)).toBe(true);
    expect(livingFirstWanted(viewOf(future([emp, sig3Unit(ME, 'photon_knight', 400)]), book), book)).toBe(false);
    expect(livingFirstWanted(viewOf(future([emp], { queue: ['photon_knight'] }), book), book)).toBe(false);
    expect(livingFirstWanted(viewOf(future([]), book), book)).toBe(false);
    expect(livingFirstWanted(viewOf(future([], { foe: { scouted: ['emp_saboteur'] } }), book), book)).toBe(true);
  });

  it('has no hardlight rule left: no ×1.25 for the EMP, no tap into a switched-off wall, no flag limit', () => {
    const v = viewOf(future([sig3Unit(FOE, 'barrier_trooper', 700)]), book);
    const sample = sampleOfUnits(v.foes);
    expect(counterScore(book, 'emp_saboteur', sample, false, true)).toBe(counterScore(book, 'emp_saboteur', sample));
    expect(sig3Cell(book, 'emp_saboteur', { card: 'barrier_trooper', weight: 1 }, BP)).toBe(BP);
    const obs = future([wallOff(450), sig3Unit(ME, 'pulse_trooper', 300), sig3Unit(ME, 'photon_knight', 320)], { stance: 'hold', holdP: 320 });
    expect(decide(obs, 7).sig3?.tap).toBeUndefined();
    const ball = future([sig3Unit(ME, 'barrier_trooper', 800), sig3Unit(ME, 'pulse_trooper', 790), sig3Unit(FOE, 'emp_saboteur', 1050)], { stance: 'hold', holdP: 800 });
    expect(decide(ball, 7).candidates.map((c) => c.action)).toEqual(decide(ball, 7, { sig3Timing: false }).candidates.map((c) => c.action));
  });
});

describe('heal tags (III+: a healer matches its army)', () => {
  it('scores a tagged healer down while no own troop carries its tags', () => {
    expect(delta(future([sig3Unit(ME, 'photon_knight', 300)]), 3, 'repair_drone', { sig3Answers: false })).toBe(-HEAL_TAGS_PENALTY);
    expect(delta(future([sig3Unit(ME, 'walker_mech', 300)]), 3, 'repair_drone', { sig3Answers: false })).toBe(0);
    expect(delta(future([], { queue: ['walker_mech'] }), 3, 'repair_drone', { sig3Answers: false })).toBe(0);
    const v = viewOf(future([]), book);
    const nurse = book.units.bio_weaver;
    if (!nurse) throw new Error('no nurse');
    expect(healTagsBonus(nurse, v, book)).toBe(-HEAL_TAGS_PENALTY);
    expect(healTagsBonus(nurse, viewOf(future([sig3Unit(ME, 'photon_knight', 300)]), book), book)).toBe(0);
  });
});

describe('the overrunners (the base-threat read removed in A3 round 7)', () => {
  it('reads no unblocked Bulldozer or Board Bandit as a base threat any more', () => {
    const dozer = sig3Unit(FOE, 'bulldozer', 700);
    expect(decide(modern([dozer]), 3).turretPressureBp).toBe(decide(modern([dozer]), 3, { sig3Answers: false }).turretPressureBp);
    const bandit = sig3Unit(FOE, 'void_skimmer', 700);
    expect(decide(future([bandit]), 3).turretPressureBp).toBe(decide(future([bandit]), 3, { sig3Answers: false }).turretPressureBp);
  });
});

describe('the Epic ask (only where the match teaches the lesson; A3 rounds 7 and 8)', () => {
  it('asks for the Dive Bomber until it is out, once an age; a taught lesson asks for its card only', () => {
    expect(['dive_bomber', 'emp_saboteur', 'gravity_sage', 'star_fighter'].every((id) => drop3Epic(book.units[id]))).toBe(true);
    expect(['bulldozer', 'chrono_titan', 'sticky_bomber', 'particle_cannon'].some((id) => drop3Epic(book.units[id]))).toBe(false);
    expect(drop3Epic(book.units.dive_bomber, 'dive')).toBe(true);
    expect(drop3Epic(book.units.emp_saboteur, 'dive')).toBe(false);
    expect(drop3Epic(book.units.emp_saboteur, 'emp')).toBe(true);
    expect(drop3Epic(book.units.gravity_sage, 'pulse')).toBe(true);
    expect(drop3Epic(book.units.dive_bomber, 'holdFlag')).toBe(false);
    const tr = new Sig3Track();
    const at = (tick: number, units: Observation['units'] = [], o: At = {}) => viewOf(modern(units, { tick, ...o }), book);
    const ask = (v: ReturnType<typeof at>, lesson: string | null = null) => {
      tr.noteFielded(v);
      return tr.epicAsk(v, book, lesson);
    };
    const cost = book.units.dive_bomber?.cost ?? 0;
    const v0 = at(100);
    expect(ask(v0)).toEqual({ card: 'dive_bomber', amount: cost, until: v0.now + EPIC_ASK_TICKS });
    expect(tr.asked).toBe('dive_bomber');
    expect(epicAskBonus(book.units.dive_bomber!, tr)).toBe(EPIC_ASK_BP);
    expect(epicAskBonus(book.units.rifleman!, tr)).toBe(0);
    // Lapsed, it is renewed.
    const v1 = at(100 + EPIC_ASK_TICKS);
    expect(ask(v1)).toEqual({ card: 'dive_bomber', amount: cost, until: v1.now + EPIC_ASK_TICKS });
    // Dropped, no bonus is left behind.
    tr.dropAsk();
    expect(tr.asked).toBeNull();
    expect(epicAskBonus(book.units.dive_bomber!, tr)).toBe(0);
    // Queued or on the lane: fielded for the age (read on every decision), and no more asks.
    ask(at(1500));
    tr.noteFielded(at(2000, [], { queue: ['dive_bomber'] }));
    expect(tr.asked).toBeNull();
    expect(ask(at(9000))).toBeNull();
    // A new age reads afresh; a taught lesson asks only for its card.
    const fut = (tick: number, units: Observation['units'] = []) => viewOf(future(units, { tick }), book);
    const t2 = new Sig3Track();
    t2.noteFielded(fut(9100));
    expect(t2.epicAsk(fut(9100), book, 'dive')).toBeNull();
    expect(t2.epicAsk(fut(9100), book, 'emp')?.card).toBe('emp_saboteur');
    expect(ask(fut(9100))?.card).toBe('emp_saboteur');
    tr.noteFielded(fut(9200, [sig3Unit(ME, 'emp_saboteur', 100)]));
    expect(tr.epicAsk(fut(9200), book, null)).toBeNull();
  });

  it('saves for the Epic only in a match that teaches its lesson (any tier), and trains it once affordable', () => {
    const poor = modern([], { gold: 60 * MILLI });
    const rich = modern([], { gold: 400 * MILLI });
    const goalCard = (t: Trace) => (t.goal as { card?: string } | null)?.card;
    // General play: never (A3 round 8: it cost wins at III, IV and VII).
    for (const tier of [1, 3, 4, 5, 7, 9]) expect(goalCard(decide(poor, tier)), `tier ${tier}`).not.toBe('dive_bomber');
    // A War Path level that teaches the dive: at any tier, for the Dive Bomber only.
    const taught = (tier: number, obs: Observation, lesson = 'dive', b = book) => sigDecide(sigBrain({ tier, book: b, openings: [`rule:teach:${lesson}`] }).brain, obs, { book: b });
    expect(taught(7, poor).goal).toMatchObject({ kind: 'counter', card: 'dive_bomber' });
    expect(taught(1, poor).goal).toMatchObject({ kind: 'counter', card: 'dive_bomber' });
    expect(taught(7, rich).action).toMatchObject({ kind: 'train', card: 'dive_bomber' });
    expect(goalCard(taught(7, poor, 'holdFlag'))).not.toBe('dive_bomber');
    expect(goalCard(taught(7, poor, 'emp'))).not.toBe('dive_bomber');
    // Never on drop-2 content.
    expect(goalCard(taught(7, poor, 'dive', drop2Book))).not.toBe('dive_bomber');
  });

  it('drops the ask and its bonus in an urgent decision (S2-1)', () => {
    const { brain } = sigBrain({ tier: 7, book, openings: ['rule:teach:dive'] });
    const mem = new BotMemory(book);
    const step = (units: Observation['units'], tick: number, gold: number) => {
      const o = modern(units, { tick, gold: gold * MILLI });
      mem.observe(o);
      return brain.decide(viewOf(o, book), mem, seedSfc32('ask'));
    };
    expect(step([], 1000, 60).goal).toMatchObject({ kind: 'counter', card: 'dive_bomber' });
    const tr = (brain as unknown as { sig3: Sig3Track }).sig3;
    expect(tr.asked).toBe('dive_bomber');
    // A wave at the gate: the ask lapses and the Dive Bomber scores as any card.
    const rush = [sig3Unit(FOE, 'trench_raider', 120), sig3Unit(FOE, 'trench_raider', 130), sig3Unit(FOE, 'tankette', 140), sig3Unit(FOE, 'smg_squad', 150)];
    const t = step(rush, 1012, 400);
    expect(tr.asked).toBeNull();
    expect(t.action).not.toMatchObject({ card: 'dive_bomber' });
  });
});

describe('the primed cycles', () => {
  it('reads a cycle as ready from its glint, and a split threat', () => {
    const lit = sig3Unit(FOE, 'dive_bomber', 700, { air: true, primed: true });
    const spent = sig3Unit(FOE, 'dive_bomber', 700, { air: true });
    const vl = viewOf(modern([lit]), book);
    expect(vl.foes[0] && cycleReady(vl.foes[0])).toBe(true);
    // A3 round 5: a ready diver never splits the wave, wherever it is (the trigger cost the bot wins against divers).
    expect(splitWanted(viewOf(modern([lit, sig3Unit(ME, 'rifleman', 400)]), book), book)).toBe(false);
    expect(splitWanted(viewOf(modern([sig3Unit(FOE, 'dive_bomber', 250, { air: true, primed: true })]), book), book)).toBe(false);
    expect(splitWanted(viewOf(future([sig3Unit(FOE, 'star_fighter', 700, { air: true, primed: true }), sig3Unit(ME, 'rail_gunner', 500)]), book), book)).toBe(false);
    expect(splitWanted(vl, book)).toBe(false);
    expect(splitWanted(viewOf(modern([spent, sig3Unit(ME, 'rifleman', 600)]), book), book)).toBe(false);
    // The Moon Whale always, the Clock Titan when its cycle reads ready.
    expect(splitWanted(viewOf(future([sig3Unit(FOE, 'star_leviathan', 800)]), book), book)).toBe(true);
    expect(splitWanted(viewOf(future([sig3Unit(FOE, 'chrono_titan', 800, { primed: true })]), book), book)).toBe(true);
    expect(splitWanted(viewOf(future([sig3Unit(FOE, 'chrono_titan', 800)]), book), book)).toBe(false);
  });

  it('baits no primed cycle any more (removed in A3 round 7)', () => {
    const lit = future([sig3Unit(FOE, 'emp_saboteur', 800, { primed: true })]);
    expect(decide(lit, 7).candidates.map((c) => c.action)).toEqual(decide(lit, 7, { sig3Timing: false }).candidates.map((c) => c.action));
  });

  it('splits a wave into two halves at least 3 s apart', () => {
    const s = new Sig3Track();
    expect(s.splitGate(100, 400 * MILLI, false, false)).toEqual({ train: true, force: false });
    expect(s.splitGate(100, 400 * MILLI, true, true)).toEqual({ train: true, force: true });
    s.noteSpend(150 * MILLI);
    expect(s.splitGate(106, 250 * MILLI, true, true)).toEqual({ train: true, force: true });
    s.noteSpend(100 * MILLI);
    expect(s.splitGate(112, 150 * MILLI, true, true)).toEqual({ train: false, force: false });
    expect(s.splitPhase).toBe('wait');
    // A18.17.18: the halves at least 3 s (60 ticks) apart.
    expect(s.splitGate(112 + 59, 150 * MILLI, true, true).train).toBe(false);
    expect(s.splitGate(112 + 60, 150 * MILLI, true, true)).toEqual({ train: true, force: true });
    expect(s.splitPhase).toBe('second');
    s.endSplit();
    expect(s.splitPhase).toBeNull();
    // No second split in the same spree; a new one once the bot banks again.
    expect(s.splitGate(500, 100 * MILLI, true, true)).toEqual({ train: true, force: false });
    s.splitGate(600, 0, false, false);
    expect(s.splitGate(700, 400 * MILLI, true, true).force).toBe(true);
  });

  it('weighs no Sky Hermit mark in the power value any more (removed in A3 round 7)', () => {
    const { brain } = sigBrain({ tier: 5, book });
    const mem = new BotMemory(book);
    const hermit = (lit: boolean) => sig3Unit(ME, 'gravity_sage', 400, { id: 5, primed: lit });
    const foe = sig3Unit(FOE, 'photon_knight', 480, { id: 9 });
    for (const [lit, tick] of [[true, 1000], [false, 1006]] as const) {
      const o = future([hermit(lit), foe], { tick });
      mem.observe(o);
      brain.decide(viewOf(o, book), mem, seedSfc32('mark'));
    }
    const v = viewOf(future([hermit(false), foe], { tick: 1012 }), book);
    const w = (brain as unknown as { powerCtx(rng: null, v: unknown): PowerContext }).powerCtx(null, v).sig3Bp;
    expect(w?.(v.foes.find((u) => u.id === 9) as never)).toBe(10000);
  });
});

describe('lesson 3: Cover, hardlight Cover and stagger troops count as ball fronts', () => {
  it('reads the Barrier Trooper, the Sandbag Carrier and the Assault Gun as held-ball fronts', () => {
    expect(book.units.barrier_trooper?.shieldWall).toBe(true);
    expect(book.units.sandbag_carrier?.shieldWall).toBe(true);
    const front = (card: string, now: Observation) => lineFrontValue(viewOf(now, book), 500 * MILLI, 1200 * MILLI) > 0 && card.length > 0;
    expect(front('barrier_trooper', future([sig3Unit(FOE, 'barrier_trooper', 800)]))).toBe(true);
    expect(front('sandbag_carrier', modern([sig3Unit(FOE, 'sandbag_carrier', 800)]))).toBe(true);
    expect(front('assault_gun', modern([sig3Unit(FOE, 'assault_gun', 800)]))).toBe(true);
    expect(shieldWallValue(viewOf(future([sig3Unit(FOE, 'barrier_trooper', 800)]), book), 500 * MILLI, 1200 * MILLI)).toBeGreaterThan(0);
    expect(lineFrontValue(viewOf(modern([sig3Unit(FOE, 'rifleman', 800)]), book), 500 * MILLI, 1200 * MILLI)).toBe(0);
  });
});

describe('the rules in whole matches on the fake drop-3 content (the sim has only the M0 stubs yet)', () => {
  const k = (format: string, seed: number): FixedCase => ({ name: format, format, seed, generals: ['kettle', 'rook'], tiers: [7, 9], level: 7, plans: 'general' });
  for (const [format, seed] of [['w1.modern', 401], ['w1.future', 402]] as const) {
    it(`${format}: the match ends and replays to the same hash`, () => {
      const a = playFixed(real, k(format, seed));
      expect(a.ticks).toBeGreaterThan(0);
      expect(a.commands).toBeGreaterThan(20);
      expect(playFixed(real, k(format, seed))).toEqual(a);
    }, 180000);
  }
});
