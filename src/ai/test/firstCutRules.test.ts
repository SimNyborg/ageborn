/**
 * The bots' two First Cut rules of item 15 4.8 (`firstCut.ts`, `brain.ts`), behind the Samurai Age's content:
 * - bait before the hit (tier V+, only under the `first-cut-bait` rule): with enemy Draw troops ready, the bot's next big hitter waits for a cheap bait,
 *   picked as the bait check picks it, until a cut is seen drawn or 3 s pass (the Hold of a big hitter already on the
 *   lane is dropped for good, ruling 1 on push 37's review);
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
  cutBaitEnd,
  cutBaitOver,
  cutBaitSlot,
  cutHoldWanted,
  fieldsDraw,
  scoutedChargers,
} from '../firstCut';
import { Ledger } from '../ledger';
import { BotMemory } from '../memory';
import { BALANCED_WEIGHTS, botProfile, personalityFor, weightsBp } from '../personalities';
import { tierWithSwitchesOff, utilityWithRules } from '../rules';
import { powerOption, type PowerContext } from '../scoring';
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

/** Bait before the hit is off in the game (ruling 2 on push 37's review); the tests turn it on as `first-cut-bait` does. */
const BAIT: Partial<TierParams> = { cutBait: true };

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

  it('labels each ending: drawn before none ready before the wait (mutation: U-a, drawn reported as wait)', () => {
    const st = { since: 100, ids: [7], bait: 'taketaba_bearer', baitCount: 0 };
    const sam = (id: number, r: boolean) => ({ id, def: book.units['foot_samurai'], ...(r ? { ready: true as const } : {}) });
    expect(cutBaitEnd(st, [sam(7, true)], 101)).toBeNull();
    expect(cutBaitEnd(st, [sam(7, false), sam(8, true)], 101)).toBe('drawn');
    // drawn wins even once the wait has run out, and with no other cut ready
    expect(cutBaitEnd(st, [sam(7, false)], 100 + CUT_BAIT_WAIT_TICKS)).toBe('drawn');
    expect(cutBaitEnd(st, [sam(8, false)], 101)).toBe('none');
    expect(cutBaitEnd(st, [], 100 + CUT_BAIT_WAIT_TICKS)).toBe('none');
    expect(cutBaitEnd(st, [sam(7, true)], 100 + CUT_BAIT_WAIT_TICKS)).toBe('wait');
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
    const t = decideOn(brainFor(5, BAIT), obsOf({ tick: 1200, units: [...front(), ...readySamurai()] }));
    const ts = trains(t);
    expect(ts[0]?.card).toBe('taketaba_bearer');
    expect(ts.some((x) => x.card === 'stirrup_spear')).toBe(false);
  });

  it('is off at every tier in the game; `first-cut-bait` turns it on from tier V only (mutations: on by default, tier gate)', () => {
    for (let tier = 0; tier <= 10; tier += 1) {
      expect(tierParams(tier).cutBait).toBe(false);
      expect(tierWithSwitchesOff(tierParams(tier), ['first-cut-bait']).cutBait).toBe(tier >= 5);
    }
    // off by default: the game's tier V bot trains the Spear into ready samurai
    expect(trains(decideOn(brainFor(5), obsOf({ tick: 1200, units: [...front(), ...readySamurai()] })))[0]?.card).toBe('stirrup_spear');
  });

  it('never baits against samurai that are drawn (mutation: ready ignored)', () => {
    const drawn = [unit(1, 'foot_samurai', 700, { id: 21 }), unit(1, 'foot_samurai', 705, { id: 22 })];
    expect(trains(decideOn(brainFor(5, BAIT), obsOf({ tick: 1200, units: [...front(), ...drawn] })))[0]?.card).toBe('stirrup_spear');
  });

  it('opens no episode when the best train is not a big hitter (mutation: X7, any best train opens one)', () => {
    const tray = ['taketaba_bearer', 'pike_pair', 'stirrup_spear', 'teppo_gunner'];
    const obs = () => obsOf({ tick: 1200, tray, units: [...front(), ...readySamurai()] });
    const off = trains(decideOn(brainFor(5), obs()));
    expect(off[0]?.card).toBe('pike_pair');
    expect(trains(decideOn(brainFor(5, BAIT), obs()))).toEqual(off);
  });

  it('drops every big hitter\'s train, the Spear and the Gate Mallet alike (mutation: X9, only the top one dropped)', () => {
    const tray = ['taketaba_bearer', 'stirrup_spear', 'gate_mallet', 'teppo_gunner'];
    const obs = () => obsOf({ tick: 1200, tray, units: [...front(), ...readySamurai()] });
    const off = trains(decideOn(brainFor(5), obs())).map((x) => x.card);
    expect(off.slice(0, 2).sort()).toEqual(['gate_mallet', 'stirrup_spear']);
    const on = trains(decideOn(brainFor(5, BAIT), obs())).map((x) => x.card);
    expect(on[0]).toBe('taketaba_bearer');
    expect(on).not.toContain('stirrup_spear');
    expect(on).not.toContain('gate_mallet');
  });

  it('adds the bait once: while it is queued, no second bait and no big hitter (mutation: X1, the bait retrained on every decision)', () => {
    const brain = brainFor(5, BAIT);
    const mem = new BotMemory(book);
    expect(trains(decideOn(brain, obsOf({ tick: 1200, units: [...front(), ...readySamurai()] }), mem))[0]?.card).toBe('taketaba_bearer');
    const t1 = trains(decideOn(brain, obsOf({ tick: 1206, queue: ['taketaba_bearer'], units: [...front(), ...readySamurai()] }), mem));
    const bait = t1.find((x) => x.card === 'taketaba_bearer');
    // the Bearer may still be scored as an ordinary train, but no longer above every other train
    expect(bait === undefined || bait.score < (t1[0]?.score ?? 0) || t1.length === 1).toBe(true);
    expect(t1[0]?.card).not.toBe('taketaba_bearer');
  });

  it('counts each episode and its ending, and an episode cut short as `cut` (mutations: U-b and U-c, the tally dropped; the fourth ending dropped)', () => {
    const brain = brainFor(5, BAIT);
    const mem = new BotMemory(book);
    decideOn(brain, obsOf({ tick: 1200, units: [...front(), ...readySamurai()] }), mem);
    expect(brain.cutTally).toEqual({ episodes: 1, drawn: 0, none: 0, wait: 0, cut: 0 });
    // samurai 21 is seen drawn: the episode ends as drawn
    decideOn(brain, obsOf({ tick: 1212, units: [...front(), unit(1, 'foot_samurai', 700, { id: 21 }), ready(unit(1, 'foot_samurai', 705, { id: 22 }))] }), mem);
    expect(brain.cutTally).toEqual({ episodes: 1, drawn: 1, none: 0, wait: 0, cut: 0 });
    // a second brain whose episode is cut short: the rule's gate closes while it runs
    const b2 = brainFor(5, BAIT);
    const m2 = new BotMemory(book);
    decideOn(b2, obsOf({ tick: 1200, units: [...front(), ...readySamurai()] }), m2);
    (b2 as unknown as { cfg: { tier: TierParams } }).cfg.tier.cutBait = false;
    decideOn(b2, obsOf({ tick: 1206, queue: ['taketaba_bearer'], units: [...front(), ...readySamurai()] }), m2);
    expect(b2.cutTally).toEqual({ episodes: 1, drawn: 0, none: 0, wait: 0, cut: 1 });
  });

  it('lets the big hitter go once a remembered samurai is seen drawn, and after 3 s at most (mutation: the episode never ends)', () => {
    const brain = brainFor(5, BAIT);
    const mem = new BotMemory(book);
    decideOn(brain, obsOf({ tick: 1200, units: [...front(), ...readySamurai()] }), mem);
    // the bait is queued: the Spear still waits
    const t1 = decideOn(brain, obsOf({ tick: 1206, queue: ['taketaba_bearer'], units: [...front(), ...readySamurai()] }), mem);
    expect(trains(t1).some((x) => x.card === 'stirrup_spear')).toBe(false);
    // samurai 21 is seen drawn: the Spear may train again
    const t2 = decideOn(brain, obsOf({ tick: 1212, units: [...front(), unit(1, 'foot_samurai', 700, { id: 21 }), ready(unit(1, 'foot_samurai', 705, { id: 22 }))] }), mem);
    expect(trains(t2)[0]?.card).toBe('stirrup_spear');
    // a fresh episode on another brain runs out after 3 s with the samurai still ready
    const b2 = brainFor(5, BAIT);
    const m2 = new BotMemory(book);
    decideOn(b2, obsOf({ tick: 1200, units: [...front(), ...readySamurai()] }), m2);
    const t3 = decideOn(b2, obsOf({ tick: 1200 + CUT_BAIT_WAIT_TICKS, queue: ['taketaba_bearer'], units: [...front(), ...readySamurai()] }), m2);
    expect(trains(t3)[0]?.card).toBe('stirrup_spear');
  });
});

describe('the `first-cut-off` rule (4d\'s strength rows, ruling 7 on push 37\'s review)', () => {
  it('reaches the brain from the rule names, end to end (mutations: W-a, first-cut-bait not wired; W-b, first-cut-off not wired)', () => {
    const tierOf = (tier: number, rules: readonly string[]): TierParams => {
      const ctrl = utilityWithRules(botProfile(sh, { generalId: 'echo', tier }), 0, 1, sh, rules);
      return (ctrl as unknown as { brainCfg: { tier: TierParams } }).brainCfg.tier;
    };
    expect(tierOf(5, ['first-cut-bait']).cutBait).toBe(true);
    expect(tierOf(7, ['first-cut-bait']).cutBait).toBe(true);
    expect(tierOf(4, ['first-cut-bait']).cutBait).toBe(false);
    expect(tierOf(5, ['trace']).cutBait).toBe(false);
    const off = tierOf(7, ['first-cut-off']);
    expect([off.cutHints, off.cutHold, off.cutBait]).toEqual([false, false, false]);
    const on = tierOf(7, ['trace']);
    expect([on.cutHints, on.cutHold]).toEqual([true, true]);
  });

  it('turns off the hints and the VII+ Hold, and nothing else (mutations: either column left on)', () => {
    const t = tierWithSwitchesOff(tierParams(7), ['first-cut-off']);
    expect([t.cutHints, t.cutHold, t.cutBait]).toEqual([false, false, false]);
    expect({ ...t, cutHints: true, cutHold: true }).toEqual(tierParams(7));
  });

  it('reads ready samurai as plain ones in the train scores (mutation: the ready flag kept)', () => {
    const front = [unit(0, 'pike_pair', 300, { id: 1 })];
    const readyOnes = [ready(unit(1, 'foot_samurai', 700, { id: 21 })), ready(unit(1, 'foot_samurai', 705, { id: 22 }))];
    const drawn = [unit(1, 'foot_samurai', 700, { id: 21 }), unit(1, 'foot_samurai', 705, { id: 22 })];
    const at = (over: Partial<TierParams>, foes: Observation['units']) => trains(decideOn(brainFor(5, over), obsOf({ tick: 1200, units: [...front, ...foes] })));
    expect(at({}, readyOnes)).not.toEqual(at({}, drawn));
    expect(at({ cutHints: false }, readyOnes)).toEqual(at({ cutHints: false }, drawn));
  });

  it('reads ready samurai as plain ones in the counter floor too (mutation: the strip in `counterFloor` removed)', () => {
    // With three ready Foot Samurai the Stirrup Spear's cell (a big hitter) is divided by 1.5, so the floor's best
    // counter becomes the Rice Steward (not a big hitter); read as plain, the Spear stays the best.
    const foes = [21, 22, 23].map((id, i) => ready(unit(1, 'foot_samurai', 700 + i * 5, { id })));
    const obs = obsOf({ tick: 1200, units: [unit(0, 'pike_pair', 300, { id: 1 }), ...foes] });
    const v = buildView(obs, obs.tick + 6, book, new Ledger(book));
    const ts = ['stirrup_spear', 'rice_steward'].map((card, slot) => ({ action: { kind: 'train' as const, slot, card, cost: book.units[card]!.cost }, score: 0 }));
    const picks = (over: Partial<TierParams>): Set<string> => {
      const b = brainFor(4, over) as unknown as { counterFloor(v: unknown, ts: unknown, rng: unknown): { card: string } | null };
      const out = new Set<string>();
      for (let i = 0; i < 40; i += 1) {
        const a = b.counterFloor(v, ts, seedSfc32(`floor-${i}`));
        if (a !== null) out.add(a.card);
      }
      return out;
    };
    expect([...picks({})]).toEqual(['rice_steward']);
    expect([...picks({ cutHints: false })]).toEqual(['stirrup_spear']);
  });

  it('values Reed Beds\' drop at its plain 50 (mutation: the cut\'s value kept)', () => {
    expect(book.powerInfo['reed_beds']?.plainDropValue).toBe(50);
    expect(book.powerInfo['reed_beds']?.dropValue).toBe(100);
    expect(Object.values(plain.powerInfo).some((p) => p.plainDropValue !== undefined)).toBe(false);
  });

  it('casts the drop at its plain value under the rule (mutations: the brain never asks for plain drops; scoring ignores it)', () => {
    const obs = obsOf({ tick: 1200, units: [unit(0, 'pike_pair', 300, { id: 1 }), unit(1, 'foot_samurai', 900, { id: 21 })] });
    const v = buildView(obs, obs.tick + 6, book, new Ledger(book));
    const ctxOf = (over: Partial<TierParams>) => (brainFor(5, over) as unknown as { powerCtx(rng: null, v: unknown): PowerContext }).powerCtx(null, v);
    const info = book.powerInfo['reed_beds']!;
    const on = powerOption(v, 'field', info, ctxOf({})).value;
    const off = powerOption(v, 'field', info, ctxOf({ cutHints: false })).value;
    expect(on).toBeGreaterThan(0);
    expect(off * 2).toBe(on);
  });
});

describe('Hold against chargers in the brain (4.8, tier VII+)', () => {
  it('VII+: holds while two or more enemy chargers or leapers are scouted and the bot fields the cut; not at V, not with one (mutations: tier gate, count)', () => {
    const units = [unit(0, 'foot_samurai', 300, { id: 1 }), unit(1, 'stirrup_spear', 1300, { id: 21 }), unit(1, 'stirrup_spear', 1310, { id: 22 })];
    expect(stanceOf(decideOn(brainFor(7), obsOf({ tick: 1200, units })))).toBe('hold');
    expect(stanceOf(decideOn(brainFor(5), obsOf({ tick: 1200, units })))).not.toBe('hold');
    expect(stanceOf(decideOn(brainFor(7), obsOf({ tick: 1200, units: units.slice(0, 2) })))).not.toBe('hold');
  });

  it('passes the stance dwell: with a stance set 1 s earlier, the Hold is still asked for (mutation: X5, the dwell bypass dropped)', () => {
    const units = [unit(0, 'foot_samurai', 300, { id: 1 }), unit(1, 'stirrup_spear', 1300, { id: 21 }), unit(1, 'stirrup_spear', 1310, { id: 22 })];
    const brain = brainFor(7);
    // the brain's own record of its last stance command, as a decision 1 s earlier would have set it
    (brain as unknown as { stanceTick: number }).stanceTick = 1206 - TICKS_PER_SECOND;
    expect(stanceOf(decideOn(brain, obsOf({ tick: 1200, units })))).toBe('hold');
  });

  it('counts leapers as well as chargers, and never a levy (mutations: X4, divers not counted; X3, levies counted)', () => {
    const seen = (card: string, levy = false) => ({ def: book.units[card], summoned: false, levy });
    const hound = book.units['war_hound']!;
    expect(hound.diver && hound.sig?.momentum == null).toBe(true);
    expect(chargerOrLeaper(hound)).toBe(true);
    expect(scoutedChargers([seen('war_hound'), seen('stirrup_spear')])).toBe(2);
    expect(scoutedChargers([seen('stirrup_spear', true), seen('stirrup_spear')])).toBe(1);
  });
});
