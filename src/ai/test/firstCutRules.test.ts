/**
 * The bots' First Cut rules of item 15 4.8 (`firstCut.ts`, `brain.ts`), behind the Samurai Age's content:
 * - bait before the hit was tried and deleted (ruling 1 on push 42), as was the Hold of a big hitter already on the lane;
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

/** The stance the decision asks for among its candidates (the rule adds it; the scores pick among all actions). */
const stanceOf = (t: DecisionTrace): string | null => {
  for (const c of t.candidates) if (c.action.kind === 'stance') return c.action.stance;
  return null;
};

describe('the First Cut rules, pure parts (4.8)', () => {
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

});

describe('the `first-cut-off` rule (4d\'s strength rows, ruling 7 on push 37\'s review)', () => {
  it('reaches the brain from the rule name, end to end (mutation: W-b, first-cut-off not wired)', () => {
    const tierOf = (tier: number, rules: readonly string[]): TierParams => {
      const ctrl = utilityWithRules(botProfile(sh, { generalId: 'echo', tier }), 0, 1, sh, rules);
      return (ctrl as unknown as { brainCfg: { tier: TierParams } }).brainCfg.tier;
    };
    const off = tierOf(7, ['first-cut-off']);
    expect([off.cutHints, off.cutHold]).toEqual([false, false]);
    const on = tierOf(7, ['trace']);
    expect([on.cutHints, on.cutHold]).toEqual([true, true]);
  });

  it('turns off the hints and the VII+ Hold, and nothing else (mutations: either column left on)', () => {
    const t = tierWithSwitchesOff(tierParams(7), ['first-cut-off']);
    expect([t.cutHints, t.cutHold]).toEqual([false, false]);
    expect({ ...t, cutHints: true, cutHold: true }).toEqual(tierParams(7));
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
