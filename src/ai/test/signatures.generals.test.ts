/**
 * The Generals' signature styles (DESIGN A18.17.11 "Generals", docs/signatures/ai-1.md task 6): Kettle raids and
 * charges, Moss walls and shooters, Ledger Hardened heavies, Boomsworth artillery, Rook Shatter and braced answers
 * to the scouted families, Tempest War Cries and supports. Only with the drop in play.
 */
import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { MILLI } from '@/core';
import { personalityFor } from '../personalities';
import { scoutedFamilies, sigStyleBonus } from '../signatures';
import { tierParams } from '../tiers';
import { live, liveBook, observation, sig1, sigBook, sigBrain, sigDecide, sigUnit, viewOf } from './sigHelpers';

const ME = 1 as const;
const FOE = 0 as const;
const NOTHING = { armour: false, chargers: false };

function bonus(general: string, card: string, scouted = NOTHING, book = sigBook, raidOk = true, walls = true): number {
  const c = book.units[card];
  if (!c) throw new Error(`no card ${card}`);
  return sigStyleBonus(book, personalityFor(book === sigBook ? sig1 : live, general), c, scouted, raidOk, walls);
}

describe('the Generals signature styles (A18.17.11)', () => {
  it('Captain Kettle raids and charges', () => {
    expect(bonus('kettle', 'torch_runner')).toBeGreaterThan(0);
    expect(bonus('kettle', 'thracian_raider')).toBeGreaterThan(0);
    expect(bonus('kettle', 'tuskback')).toBeGreaterThan(0);
    expect(bonus('kettle', 'pebbler')).toBe(0);
  });

  it('Kettle raids only while the raid is open and his last trains were no raider (F1-AI)', () => {
    // `raidOk` false (the raid closed, or a raider among the bot's last two trains): no raider style.
    expect(bonus('kettle', 'thracian_raider', NOTHING, sigBook, false)).toBe(0);
    expect(bonus('kettle', 'tuskback', NOTHING, sigBook, false)).toBe(bonus('kettle', 'tuskback'));
  });

  it('Mama Moss walls and shooters', () => {
    expect(bonus('moss', 'hide_shield')).toBeGreaterThan(bonus('moss', 'pebbler'));
    expect(bonus('moss', 'pebbler')).toBeGreaterThan(0);
    expect(bonus('moss', 'bonker')).toBe(0);
  });

  it('Mama Moss walls and shooters only from tier III, the Cover-first column (F1d item 4)', () => {
    // The column the brain passes as `walls` (`brain.ts` `sigTrainRules`): A18.17.11 puts Cover first at III.
    expect([0, 1, 2, 3, 5, 7, 10].map((t) => tierParams(t).sigCoverFirst)).toEqual([false, false, false, true, true, true, true]);
    // walls false: a tier 0-II bot, which trains no Cover first
    expect(bonus('moss', 'hide_shield', NOTHING, sigBook, true, false)).toBe(0);
    expect(bonus('moss', 'pebbler', NOTHING, sigBook, true, false)).toBe(0);
    expect(bonus('moss', 'hide_shield')).toBeGreaterThan(0);
    expect(bonus('moss', 'pebbler')).toBeGreaterThan(0);
    // every other General keeps its style at every tier
    const kept = [
      ['kettle', 'tuskback'],
      ['kettle', 'thracian_raider'],
      ['ledger', 'woolly_rhino'],
      ['boomsworth', 'scorpion'],
      ['tempest', 'aulos_piper'],
      ['tempest', 'drum_shaman'],
    ] as const;
    for (const [g, card] of kept) {
      expect(bonus(g, card), `${g} ${card}`).toBeGreaterThan(0);
      expect(bonus(g, card, NOTHING, sigBook, true, false), `${g} ${card}`).toBe(bonus(g, card));
    }
    const armour = { armour: true, chargers: false };
    expect(bonus('rook', 'boulder_hurler', armour)).toBeGreaterThan(0);
    expect(bonus('rook', 'boulder_hurler', armour, sigBook, true, false)).toBe(bonus('rook', 'boulder_hurler', armour));
  });

  it('the brain gives Moss her walls and shooters with the Cover-first column, not before (F1d item 4)', () => {
    // Gold for one train: no burst, so Cover first reorders nothing and the column's only effect is the style.
    const gold = (sigBook.units['hide_shield']?.cost ?? 0) + (sigBook.units['pebbler']?.cost ?? 0) - MILLI;
    const obs = observation({ side: ME, tick: 1200, gold, treasury: 3, tray: ['bonker', 'pebbler', 'spear_hunter', 'bolas_thrower', 'hide_shield'] });
    const scores = (tier: number, walls: boolean) => {
      const t = sigDecide(sigBrain({ general: 'moss', tier, tierOverride: { sigCoverFirst: walls } }).brain, obs);
      return (card: string) => t.candidates.find((c) => c.action.kind === 'train' && c.action.card === card)?.score ?? Number.NaN;
    };
    for (const tier of [1, 2]) {
      const plain = scores(tier, tierParams(tier).sigCoverFirst);
      const walled = scores(tier, true);
      for (const card of ['hide_shield', 'pebbler', 'bolas_thrower']) expect(plain(card), `tier ${tier} ${card}`).toBeLessThan(walled(card));
      expect(plain('bonker'), `tier ${tier} bonker`).toBe(walled('bonker'));
    }
    const iii = scores(3, tierParams(3).sigCoverFirst);
    const iiiOff = scores(3, false);
    for (const card of ['hide_shield', 'pebbler']) expect(iii(card), `tier 3 ${card}`).toBeGreaterThan(iiiOff(card));
  });

  it('Baroness Ledger Hardened heavies, Sgt. Boomsworth artillery', () => {
    expect(bonus('ledger', 'woolly_rhino')).toBeGreaterThan(0);
    expect(bonus('ledger', 'tuskback')).toBe(0);
    expect(bonus('boomsworth', 'scorpion')).toBeGreaterThan(0);
    expect(bonus('boomsworth', 'mangonel_cart')).toBeGreaterThan(0);
    expect(bonus('boomsworth', 'cretan_archer')).toBe(0);
  });

  it('Madame Tempest War Cries and supports', () => {
    expect(bonus('tempest', 'aulos_piper')).toBeGreaterThan(bonus('tempest', 'drum_shaman'));
    expect(bonus('tempest', 'drum_shaman')).toBeGreaterThan(0);
    expect(bonus('tempest', 'elk_chieftain')).toBeGreaterThan(0);
    expect(bonus('tempest', 'bonker')).toBe(0);
  });

  it('Rook answers the scouted families: Shatter against shields and armour, braced troops against chargers', () => {
    expect(bonus('rook', 'boulder_hurler')).toBe(0);
    expect(bonus('rook', 'boulder_hurler', { armour: true, chargers: false })).toBeGreaterThan(0);
    expect(bonus('rook', 'spear_hunter', { armour: true, chargers: false })).toBe(0);
    expect(bonus('rook', 'spear_hunter', { armour: false, chargers: true })).toBeGreaterThan(0);
    const scouted = (cards: string[], units: Observation['units'] = []) =>
      scoutedFamilies(viewOf(observation({ side: ME, foe: { scouted: cards }, units })), sigBook);
    expect(scouted(['hide_shield'])).toEqual({ armour: true, chargers: false });
    expect(scouted([], [sigUnit(FOE, 'woolly_rhino', 1500)])).toEqual({ armour: true, chargers: false });
    expect(scouted(['tuskback'])).toEqual({ armour: false, chargers: true });
    expect(scouted(['pebbler'])).toEqual(NOTHING);
  });

  it('the plain brains have no style', () => {
    for (const g of ['echo', 'pip', 'twins', 'warden']) for (const card of ['torch_runner', 'hide_shield', 'woolly_rhino', 'scorpion', 'aulos_piper']) expect(bonus(g, card), `${g} ${card}`).toBe(0);
  });

  it('no style on live content', () => {
    for (const g of ['kettle', 'moss', 'ledger', 'boomsworth', 'rook', 'tempest']) {
      for (const card of ['torch_runner', 'hide_shield', 'woolly_rhino', 'scorpion', 'herald', 'pebbler', 'spear_hunter', 'boulder_hurler']) {
        expect(bonus(g, card, { armour: true, chargers: true }, liveBook), `${g} ${card}`).toBe(0);
      }
    }
  });
});
