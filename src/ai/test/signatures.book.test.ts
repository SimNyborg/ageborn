/**
 * The signature book (DESIGN A18.17.11 "Book", docs/signatures/ai-1.md task 1): per-card flags read from the drop
 * fields of the content, never from card ids. The ids below only name what the drop-1 rows are (A18.17.7).
 */
import { describe, expect, it } from 'vitest';
import type { AbilityDef, UnitDef } from '@/contracts';
import { MILLI } from '@/core';
import { cardBook, sigCard, stopsShot, type ShieldFacts } from '../book';
import { live, liveBook, sig1, sigBook } from './sigHelpers';

const LU = MILLI;
const legionShield = (): ShieldFacts => {
  const t = sigBook.units.legion?.sig?.testudo;
  if (!t) throw new Error('no legion testudo');
  return t.shield;
};
const coverShield = (id: string): ShieldFacts => {
  const c = sigBook.units[id]?.sig?.cover;
  if (!c) throw new Error(`no cover on ${id}`);
  return c.shield;
};

describe('the signature book on live content (A18.17.13)', () => {
  it('has no signature facts, no formation table and no drop in play', () => {
    expect(liveBook.sigActive).toBe(false);
    expect(liveBook.links).toBeNull();
    for (const u of Object.values(liveBook.units)) expect(u.sig, u.id).toBeNull();
  });

});

describe('the signature book on drop-1 content (A18.17.7)', () => {
  const u = (id: string) => {
    const c = sigBook.units[id];
    if (!c) throw new Error(`no card ${id}`);
    return c;
  };

  it('knows the drop is in play and its formation table', () => {
    expect(sigBook.sigActive).toBe(true);
    expect(sigBook.links?.linkLu).toBe(48);
    expect(sigBook.links?.shieldWall?.min).toBe(2);
  });

  it('reads raiders and Plunder', () => {
    for (const id of ['torch_runner', 'thracian_raider', 'brigand']) expect(u(id).sig?.raider, id).toBe(true);
    expect(u('brigand').sig?.plunder).toBe(3 * MILLI);
    expect(u('torch_runner').sig?.plunder).toBe(0);
    expect(u('bonker').sig?.raider).toBe(false);
  });

  it('reads Cover with its reach, share and the damage types it stops', () => {
    for (const id of ['hide_shield', 'shield_bearer', 'footman']) {
      expect(u(id).sig?.cover, id).toEqual({ behind: 60 * LU, bp: 2500, shield: { stops: ['blunt', 'pierce', 'slash'], roof: false, maxSplash: 0 } });
      expect(u(id).sig?.role, id).toBe('cover');
    }
  });

  it('reads Hardened, Shatter, Momentum, Shove, Aimed Shot and siege range', () => {
    expect(u('woolly_rhino').sig?.hardened).toBe(5);
    expect(u('war_elephant').sig?.hardened).toBe(6);
    for (const id of ['boulder_hurler', 'flailman']) expect(u(id).sig?.shatter, id).toBe(true);
    for (const id of ['tuskback', 'war_chariot', 'destrier_knight']) {
      // F1-TUNE: the Destrier's run-up is 160 lu
      expect(u(id).sig?.momentum, id).toEqual({ runUp: (id === 'destrier_knight' ? 160 : 120) * LU, multBp: 20000 });
      expect(u(id).sig?.role, id).toBe('charger');
    }
    for (const id of ['bonker', 'hoplite']) {
      expect(u(id).sig?.shove, id).toBe(true);
      expect(u(id).sig?.role, id).toBe('shove');
    }
    for (const id of ['belly_bowman', 'crossbowman']) expect(u(id).sig?.aimed, id).toBe(true);
    expect(u('scorpion').sig).toMatchObject({ siegeRange: true, coverPass: true });
    expect(u('mangonel_cart').sig).toMatchObject({ siegeRange: true, coverPass: false });
    expect(u('atlatl_thrower').sig).toBeNull();
  });

  it('reads the testudo and the formation roles', () => {
    expect(u('legion').sig?.testudo).toEqual({ bp: 7000, shield: { stops: ['blunt', 'pierce', 'slash'], roof: true, maxSplash: 35 * LU } });
    expect(u('legion').squad).toBe(4);
    for (const id of ['spear_hunter', 'phalangite', 'pikeman']) expect(u(id).sig?.role, id).toBe('reach');
    for (const id of ['hunting_wolves', 'cave_pup', 'sabertooth', 'war_hound']) expect(u(id).sig?.role, id).toBe('beast');
  });

  it('marks formation breakers: splash, arcs, Shatter, shoves and divers', () => {
    for (const id of ['boulder_hurler', 'flailman', 'bonker', 'hoplite', 'sabertooth', 'amazon_rider', 'war_hound', 'mangonel_cart']) {
      expect(u(id).formationBreaker, id).toBe(true);
    }
    for (const id of ['pebbler', 'javelineer', 'hide_shield', 'tuskback', 'spear_hunter']) expect(u(id).formationBreaker, id).toBe(false);
  });

  it('marks melee troops (they stop raiders) and braced ones', () => {
    for (const id of ['bonker', 'hoplite', 'footman', 'tuskback', 'legion', 'torch_runner']) expect(u(id).melee, id).toBe(true);
    for (const id of ['pebbler', 'javelineer', 'longbowman', 'drum_shaman', 'aulos_piper', 'scorpion']) expect(u(id).melee, id).toBe(false);
    expect(u('spear_hunter').braced).toBe(true);
  });

  it('builds the facts from the fields alone, never from the card id', () => {
    const row = sig1.units.bonker as UnitDef;
    const bare: UnitDef = { ...row, attacks: row.attacks.map(({ shove: _shove, ...a }) => a) };
    delete bare.formation;
    expect(sigCard(bare)).toBeNull();
    const raider: AbilityDef = { kind: 'raider' };
    expect(sigCard({ ...bare, abilities: [raider] })?.raider).toBe(true);
    expect(sigCard({ ...bare, id: 'tuskback' })).toBeNull();
  });
});

describe('the coverage rule in the book (A18.17.4)', () => {
  const turret = (id: string) => {
    const t = sigBook.turrets[id];
    if (!t) throw new Error(`no turret ${id}`);
    return t.shot;
  };
  const shot = (id: string) => sigBook.units[id]?.shot ?? null;

  it('the Legion shields stop the arrow turrets but not the Sun Mirror, the Onager or the Gorgon Bust', () => {
    const s = legionShield();
    for (const id of ['archer_tower', 'polybolos', 'net_caster', 'crossbow_nest', 'springald']) expect(stopsShot(s, turret(id)), id).toBe(true);
    for (const id of ['sun_mirror', 'onager', 'gorgon_bust', 'trebuchet', 'pitch_cauldron']) expect(stopsShot(s, turret(id)), id).toBe(false);
  });

  it('a Cover shield stops straight shots of its types; arcs, siege bolts, Shatter and melee pass', () => {
    const s = coverShield('hide_shield');
    expect(stopsShot(s, shot('pebbler'))).toBe(true);
    expect(stopsShot(s, shot('javelineer'))).toBe(true);
    expect(stopsShot(s, shot('scorpion'))).toBe(false);
    expect(stopsShot(s, shot('boulder_hurler'))).toBe(false);
    expect(stopsShot(s, shot('bonker'))).toBe(false);
    expect(stopsShot(s, shot('mangonel_cart'))).toBe(false);
  });

  it('the roof also stops the Long range arcs (splash 35), which Cover lets pass; big splash passes both', () => {
    const roof = legionShield();
    const cover = coverShield('shield_bearer');
    for (const id of ['atlatl_thrower', 'cretan_archer', 'yeoman_archer']) {
      expect(sigBook.units[id]?.shot).toMatchObject({ arc: true, area: 'splash', splash: 35 * LU });
      expect(stopsShot(roof, shot(id)), id).toBe(true);
      expect(stopsShot(cover, shot(id)), id).toBe(false);
    }
    expect(stopsShot(roof, shot('mangonel_cart'))).toBe(false);
    expect(stopsShot(roof, shot('scorpion'))).toBe(false);
    expect(stopsShot(roof, shot('boulder_hurler'))).toBe(false);
  });

  it('is the same book object per content (cached)', () => {
    expect(cardBook(sig1)).toBe(sigBook);
    expect(cardBook(live)).toBe(liveBook);
  });
});
