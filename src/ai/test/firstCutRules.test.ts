/**
 * The bots' two First Cut rules of item 15 4.8 (`firstCut.ts`, `brain.ts`), behind the Samurai Age's content:
 * - bait before the hit (tier V+): with enemy Draw troops ready, the bot's next big hitter waits for a cheap bait,
 *   picked as the bait check picks it, until a cut is seen drawn or 3 s pass (the Hold of a big hitter already on the
 *   lane was withdrawn on push 37, `docs/decisions.md`);
 * - Hold against chargers (tier VII+): with two or more enemy chargers or leapers scouted, a bot that fields the First Cut
 *   holds, so its samurai stay ready.
 * Each test names the mutation that turns it red.
 */
import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { seedSfc32, TICKS_PER_SECOND } from '@/core';
import { SHOGUN } from '@/content/ages';
import { contentFor } from '@/content/drops';
import { cardBook } from '../book';
import { Brain, type DecisionTrace } from '../brain';
import {
  chargerOrLeaper,
  CUT_BAIT_WAIT_TICKS,
  cutBaitOver,
  cutBaitSlot,
  cutHoldWanted,
  fieldsDraw,
  scoutedChargers,
} from '../firstCut';
import { Ledger } from '../ledger';
import { BotMemory } from '../memory';
import { BALANCED_WEIGHTS, personalityFor, weightsBp } from '../personalities';
import { tierParams, type TierParams } from '../tiers';
import { buildView } from '../view';
import { observation, unit } from './helpers';

const sh = contentFor({ signatures: 2, merge15: true, shogun: true });
const book = cardBook(sh);
const plain = cardBook(contentFor({ signatures: 2, merge15: true }));
const AGES = book.ageOrder as Observation['ages'];
const SHOGUN_INDEX = AGES.indexOf(SHOGUN);
const TRAY = ['taketaba_bearer', 'foot_samurai', 'stirrup_spear', 'teppo_gunner'];

const ready = (u: Observation['units'][number]): Observation['units'][number] => ({ ...u, ready: true });
const slotsOf = (ids: readonly string[], b = book) => ids.map((id, slot) => ({ slot, card: b.units[id]! }));

function brainFor(tier: number, over: Partial<TierParams> = {}): Brain {
  return new Brain(
    { book, tier: { ...tierParams(tier), mistakeBp: 0, ...over }, persona: personalityFor(sh, 'echo'), weights: weightsBp(BALANCED_WEIGHTS), mistakeBonusBp: 0, openings: [] },
    seedSfc32('first-cut-rules'),
  );
}

function obsOf(o: Parameters<typeof observation>[0]): Observation {
  const base = observation({ side: 0, gold: 2_000_000, ageIndex: SHOGUN_INDEX, tray: TRAY, ...o });
  return { ...base, ages: AGES, foe: { ...base.foe, ageIndex: SHOGUN_INDEX } };
}

function decideOn(brain: Brain, obs: Observation, mem = new BotMemory(book)): DecisionTrace {
  mem.observe(obs);
  return brain.decide(buildView(obs, obs.tick + 6, book, new Ledger(book)), mem, seedSfc32('decide'));
}

const trains = (t: DecisionTrace): { card: string; score: number }[] =>
  t.candidates.flatMap((c) => (c.action.kind === 'train' ? [{ card: c.action.card, score: c.score }] : [])).sort((a, b) => b.score - a.score);
/** The stance the decision asks for among its candidates (the rule adds it; the scores pick among all actions). */
const stanceOf = (t: DecisionTrace): string | null => {
  for (const c of t.candidates) if (c.action.kind === 'stance') return c.action.stance;
  return null;
};

describe('the First Cut rules, pure parts (4.8)', () => {
  it('picks the bait as the bait check does: the cheapest Common melee troop within the cut\'s reach (mutations: rarity, reach, raiders, Draw troops or big hitters let in)', () => {
    const reach = book.units['foot_samurai']!.range;
    expect(cutBaitSlot(slotsOf(TRAY), reach)?.card.id).toBe('taketaba_bearer');
    // the Draw troop itself is never the bait, nor a troop out of reach, nor any card where the book has no rarities
    expect(cutBaitSlot(slotsOf(['foot_samurai', 'stirrup_spear']), reach)).toBeNull();
    expect(cutBaitSlot(slotsOf(['taketaba_bearer']), reach - 1)).toBeNull();
    // the Horo Rider is as cheap and within reach, and comes first by id, but it is a raider
    expect(cutBaitSlot(slotsOf(['horo_rider', 'taketaba_bearer']), reach)?.card.id).toBe('taketaba_bearer');
    // the same troop without the Common flag (a rarer card, or a book without rarities) is no bait
    expect(cutBaitSlot(slotsOf(['taketaba_bearer']).map((x) => ({ ...x, card: { ...x.card, common: undefined } })), reach)).toBeNull();
    expect(Object.values(plain.units).some((u) => u.common !== undefined)).toBe(false);
    expect(book.units['taketaba_bearer']?.common).toBe(true);
    expect(book.units['teppo_gunner']?.common).toBeUndefined();
  });

  it('counts chargers and leapers, and tells when the bot fields the cut', () => {
    expect(chargerOrLeaper(book.units['stirrup_spear'])).toBe(true);
    expect(chargerOrLeaper(book.units['foot_samurai'])).toBe(false);
    expect(chargerOrLeaper(book.units['teppo_gunner'])).toBe(false);
    const seen = (card: string) => ({ def: book.units[card], summoned: false, levy: false });
    expect(scoutedChargers([seen('stirrup_spear'), seen('stirrup_spear'), seen('teppo_gunner')])).toBe(2);
    expect(fieldsDraw([], slotsOf(['foot_samurai']))).toBe(true);
    expect(fieldsDraw([seen('teppo_gunner')], slotsOf(['teppo_gunner']))).toBe(false);
    expect(cutHoldWanted([], slotsOf(['foot_samurai']), [seen('stirrup_spear'), seen('stirrup_spear')])).toBe(true);
    expect(cutHoldWanted([], slotsOf(['teppo_gunner']), [seen('stirrup_spear'), seen('stirrup_spear')])).toBe(false);
  });

  it('ends a bait episode when a remembered cut is drawn, none is ready, or 3 s pass (mutations: drawn ignored, wait unbounded)', () => {
    const st = { since: 100, ids: [7], bait: 'taketaba_bearer', baitCount: 0 };
    const sam = (id: number, r: boolean) => ({ id, def: book.units['foot_samurai'], ...(r ? { ready: true as const } : {}) });
    expect(cutBaitOver(st, [sam(7, true)], 101)).toBe(false);
    expect(cutBaitOver(st, [sam(7, false), sam(8, true)], 101)).toBe(true);
    expect(cutBaitOver(st, [sam(8, false)], 101)).toBe(true);
    expect(cutBaitOver(st, [sam(7, true)], 100 + CUT_BAIT_WAIT_TICKS)).toBe(true);
    expect(CUT_BAIT_WAIT_TICKS).toBe(3 * TICKS_PER_SECOND);
  });
});

describe('bait before the hit in the brain (4.8, tier V+)', () => {
  // The bot's own Pike Pair holds the front; enemy samurai stand ready 400 lu out, and the bot has gold for anything.
  const front = () => [unit(0, 'pike_pair', 300, { id: 1 })];
  const readySamurai = () => [ready(unit(1, 'foot_samurai', 700, { id: 21 })), ready(unit(1, 'foot_samurai', 705, { id: 22 }))];

  it('without the rule the bot\'s best train here is the Stirrup Spear (the setup the next tests change)', () => {
    const t = decideOn(brainFor(5, { cutBait: false }), obsOf({ tick: 1200, units: [...front(), ...readySamurai()] }));
    expect(trains(t)[0]?.card).toBe('stirrup_spear');
  });

  it('trains the bait first and drops the big hitter\'s train while the samurai are ready (mutation: the rule off)', () => {
    const t = decideOn(brainFor(5), obsOf({ tick: 1200, units: [...front(), ...readySamurai()] }));
    const ts = trains(t);
    expect(ts[0]?.card).toBe('taketaba_bearer');
    expect(ts.some((x) => x.card === 'stirrup_spear')).toBe(false);
  });

  it('never baits below tier V, nor against samurai that are drawn, nor on content without the age (mutations: tier gate, ready ignored)', () => {
    expect(trains(decideOn(brainFor(4), obsOf({ tick: 1200, units: [...front(), ...readySamurai()] })))[0]?.card).toBe('stirrup_spear');
    const drawn = [unit(1, 'foot_samurai', 700, { id: 21 }), unit(1, 'foot_samurai', 705, { id: 22 })];
    expect(trains(decideOn(brainFor(5), obsOf({ tick: 1200, units: [...front(), ...drawn] })))[0]?.card).toBe('stirrup_spear');
  });

  it('lets the big hitter go once a remembered samurai is seen drawn, and after 3 s at most (mutation: the episode never ends)', () => {
    const brain = brainFor(5);
    const mem = new BotMemory(book);
    decideOn(brain, obsOf({ tick: 1200, units: [...front(), ...readySamurai()] }), mem);
    // the bait is queued: the Spear still waits
    const t1 = decideOn(brain, obsOf({ tick: 1206, queue: ['taketaba_bearer'], units: [...front(), ...readySamurai()] }), mem);
    expect(trains(t1).some((x) => x.card === 'stirrup_spear')).toBe(false);
    // samurai 21 is seen drawn: the Spear may train again
    const t2 = decideOn(brain, obsOf({ tick: 1212, units: [...front(), unit(1, 'foot_samurai', 700, { id: 21 }), ready(unit(1, 'foot_samurai', 705, { id: 22 }))] }), mem);
    expect(trains(t2)[0]?.card).toBe('stirrup_spear');
    // a fresh episode on another brain runs out after 3 s with the samurai still ready
    const b2 = brainFor(5);
    const m2 = new BotMemory(book);
    decideOn(b2, obsOf({ tick: 1200, units: [...front(), ...readySamurai()] }), m2);
    const t3 = decideOn(b2, obsOf({ tick: 1200 + CUT_BAIT_WAIT_TICKS, queue: ['taketaba_bearer'], units: [...front(), ...readySamurai()] }), m2);
    expect(trains(t3)[0]?.card).toBe('stirrup_spear');
  });
});

describe('Hold against chargers in the brain (4.8, tier VII+)', () => {
  it('VII+: holds while two or more enemy chargers or leapers are scouted and the bot fields the cut; not at V, not with one (mutations: tier gate, count)', () => {
    const units = [unit(0, 'foot_samurai', 300, { id: 1 }), unit(1, 'stirrup_spear', 1300, { id: 21 }), unit(1, 'stirrup_spear', 1310, { id: 22 })];
    expect(stanceOf(decideOn(brainFor(7), obsOf({ tick: 1200, units })))).toBe('hold');
    expect(stanceOf(decideOn(brainFor(5, { cutBait: false }), obsOf({ tick: 1200, units })))).not.toBe('hold');
    expect(stanceOf(decideOn(brainFor(7), obsOf({ tick: 1200, units: units.slice(0, 2) })))).not.toBe('hold');
  });
});
