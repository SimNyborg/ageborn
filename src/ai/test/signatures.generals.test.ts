/**
 * The Generals' signature styles (DESIGN A18.17.11 "Generals", docs/signatures/ai-1.md task 6): Kettle raids and
 * charges, Moss walls and shooters, Ledger Hardened heavies, Boomsworth artillery, Rook Shatter and braced answers
 * to the scouted families, Tempest War Cries and supports. Only with the drop in play.
 */
import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { personalityFor } from '../personalities';
import { scoutedFamilies, sigStyleBonus } from '../signatures';
import { live, liveBook, observation, sig1, sigBook, sigUnit, viewOf } from './sigHelpers';

const ME = 1 as const;
const FOE = 0 as const;
const NOTHING = { armour: false, chargers: false };

function bonus(general: string, card: string, scouted = NOTHING, book = sigBook, raidOk = true): number {
  const c = book.units[card];
  if (!c) throw new Error(`no card ${card}`);
  return sigStyleBonus(book, personalityFor(book === sigBook ? sig1 : live, general), c, scouted, raidOk);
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
