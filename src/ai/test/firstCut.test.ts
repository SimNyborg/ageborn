/**
 * The bots' First Cut rules, book and estimates (the Samurai Age, `item15-samurai-age.md` 4.8; `firstCut.ts`): the
 * `draw` fact read from the ability, the sim's public `ready` in the view, and a ready Draw troop counting ×1.5 as
 * strong against the bot's big hitters in the counter term (their cell ÷ 1.5). Every content without the age carries no Draw card, so nothing moves there.
 */
import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { BP } from '@/core';
import { contentFor } from '@/content/drops';
import { cardBook } from '../book';
import { counterScore, sampleOfUnits, type CounterSample } from '../counters';
import type { UnitCard } from '../book';
import { bigHitter, drawCell, drawOn, READY_DRAW_CUT_BP, readyDraw } from '../firstCut';
import { observation, unit } from './helpers';
import { viewOf } from './sigHelpers';

const sh = contentFor({ signatures: 2, merge15: true, shogun: true });
const book = cardBook(sh);
const ready = (u: Observation['units'][number]): Observation['units'][number] => ({ ...u, ready: true });

describe('the First Cut in the book (4.8)', () => {
  it('reads the cut from the ability, never an id', () => {
    expect(drawOn(book)).toBe(true);
    const draws = Object.values(book.units).filter((u) => u.sig?.draw === true).map((u) => u.id);
    expect(draws).toEqual(['foot_samurai']);
  });

  it('sleeps on every content without the age', () => {
    const builds = [{ signatures: 0 }, { signatures: 1 }, { signatures: 2 }, { signatures: 3 }, { signatures: 0, merge15: true }, { signatures: 2, merge15: true }, { signatures: 3, merge15: true }] as const;
    for (const c of builds.map((o) => contentFor(o))) {
      const b = cardBook(c);
      expect(drawOn(b)).toBe(false);
      expect(Object.values(b.units).some((u) => u.sig?.draw === true)).toBe(false);
    }
  });

  it('values a drop of a Draw troop at its cut: Reed Beds 50 × 1 × 2 = 100, other drops value × count (push 35 review, ruling 3)', () => {
    // mutation: drop the rule in `cardBook`, and Reed Beds reads 50 (below the bots' power floor of 100)
    expect(book.units['foot_samurai']?.value).toBe(50);
    expect(book.powerInfo['reed_beds']?.dropValue).toBe(100);
    // Paratroopers and the Warp Strike drop no Draw troop: value × count, on the Samurai build and on drop 2 alike
    for (const b of [book, cardBook(contentFor({ signatures: 2 }))]) {
      expect(b.powerInfo['paratroopers']?.dropValue).toBe((b.units['rifleman']?.value ?? 0) * 3);
      expect(b.powerInfo['warp_strike']?.dropValue).toBe((b.units['star_legionnaire']?.value ?? 0) * 4);
    }
    expect(cardBook(contentFor({ signatures: 2 })).powerInfo['paratroopers']?.dropValue).toBe(225);
  });

  it('names the big hitters: ground melee Heavies, chargers, leapers, Epics and Legendaries', () => {
    const u = book.units;
    expect(bigHitter(u['stirrup_spear'])).toBe(true); // Heavy and a charger
    expect(bigHitter(u['castle_lord'])).toBe(true); // a melee Legendary
    expect(bigHitter(u['war_hound'])).toBe(true); // a leaper (an Infantry Common)
    expect(u['war_hound']?.epic || u['war_hound']?.legendary || u['war_hound']?.group === 'heavy').toBe(false);
    expect(bigHitter(u['lineage_reciter'])).toBe(true); // a melee Epic, no Heavy, charger or leaper
    expect(u['lineage_reciter']?.group === 'heavy' || u['lineage_reciter']?.diver || (u['lineage_reciter']?.sig?.momentum ?? null) !== null).toBe(false);
    // a plain melee Heavy (no run-up) and the same card at range
    const spear = u['stirrup_spear'] as UnitCard;
    const plainHeavy: UnitCard = { ...spear, sig: spear.sig ? { ...spear.sig, momentum: null } : null };
    expect(bigHitter(plainHeavy)).toBe(true);
    expect(bigHitter({ ...plainHeavy, melee: false })).toBe(false);
    // a charger that is nothing else (every charger in the content is also a Heavy): the Momentum arm alone
    const pike = u['pike_pair'] as UnitCard;
    expect(pike.group === 'heavy' || pike.diver || pike.epic || pike.legendary).toBe(false);
    const momentum = spear.sig?.momentum ?? null;
    expect(momentum).not.toBeNull();
    const plainCharger: UnitCard = { ...pike, sig: { ...(spear.sig as NonNullable<UnitCard['sig']>), momentum } };
    expect(bigHitter(plainCharger)).toBe(true);
    expect(bigHitter({ ...plainCharger, sig: { ...(plainCharger.sig as NonNullable<UnitCard['sig']>), momentum: null } })).toBe(false);
    // melee siege Epics count: a siegeOnly troop still swings at a samurai that blocks it
    expect(bigHitter(u['wall_miners'])).toBe(true);
    expect(bigHitter(u['battering_ram'])).toBe(true);
    // ranged and air Epics and Legendaries never meet the cut
    expect(bigHitter(u['province_breaker'])).toBe(false);
    expect(bigHitter(u['war_kite'])).toBe(false);
    expect(bigHitter(u['mothership'])).toBe(false);
    expect(bigHitter(u['pike_pair'])).toBe(false);
    expect(bigHitter(u['foot_samurai'])).toBe(false);
    expect(bigHitter(u['whistle_archer'])).toBe(false);
    expect(bigHitter(undefined)).toBe(false);
  });
});

describe('ready in the view and the counter sample (4.8)', () => {
  const obs = (units: Observation['units']) => observation({ side: 0, units });

  it('carries the sim’s public ready into the view, only for Draw troops in the sample', () => {
    const v = viewOf(obs([ready(unit(1, 'foot_samurai', 1000, { id: 11 })), unit(1, 'foot_samurai', 1020, { id: 12 }), ready(unit(1, 'pike_pair', 980, { id: 13 }))]), book);
    const byId = new Map(v.foes.map((u) => [u.id, u]));
    expect(byId.get(11)?.ready).toBe(true);
    expect(byId.get(12)?.ready).toBeUndefined();
    expect(readyDraw(byId.get(11)!)).toBe(true);
    expect(readyDraw(byId.get(12)!)).toBe(false);
    // a `ready` on a card without the cut is not a ready Draw troop
    expect(readyDraw(byId.get(13)!)).toBe(false);
    const sample = sampleOfUnits(v.foes, v.mine);
    expect(sample.filter((s) => s.ready === true)).toHaveLength(1);
  });

  it('divides a big hitter\'s cell against a ready Draw troop by 1.5, and leaves other cards as they were', () => {
    expect(READY_DRAW_CUT_BP).toBe(15000);
    expect(drawCell(8005, true, book.units['stirrup_spear'])).toBe(5336);
    expect(drawCell(8005, true, book.units['pike_pair'])).toBe(8005);
    expect(drawCell(8005, false, book.units['stirrup_spear'])).toBe(8005);
    const sample: CounterSample[] = [
      { card: 'foot_samurai', weight: 50, ready: true },
      { card: 'whistle_archer', weight: 75 },
    ];
    const plain = sample.map(({ ready: _r, ...s }) => s);
    const cell = (a: string, b: string) => counterScore(book, a, [{ card: b, weight: 1 }]);
    // the Heavy: the samurai's cell ÷ 1.5, the weights as given
    const heavy = Math.trunc((Math.trunc((cell('stirrup_spear', 'foot_samurai') * BP) / READY_DRAW_CUT_BP) * 50 + cell('stirrup_spear', 'whistle_archer') * 75) / 125);
    expect(counterScore(book, 'stirrup_spear', sample)).toBe(heavy);
    expect(counterScore(book, 'pike_pair', sample)).toBe(counterScore(book, 'pike_pair', plain));
  });

  it('lowers a big hitter\'s score with ready samurai in front, and leaves the Pike Pair\'s (push 20 FIX 1)', () => {
    // the review's sample: three ready Foot Samurai and a Pike Pair
    const front: CounterSample[] = [
      { card: 'foot_samurai', weight: 50, ready: true },
      { card: 'foot_samurai', weight: 50, ready: true },
      { card: 'foot_samurai', weight: 50, ready: true },
      { card: 'pike_pair', weight: 60 },
    ];
    const sheathed = front.map(({ ready: _r, ...s }) => s);
    for (const big of ['stirrup_spear', 'banner_taker', 'gate_mallet', 'lineage_reciter', 'castle_lord', 'wall_miners']) {
      expect(bigHitter(book.units[big]), big).toBe(true);
      expect(counterScore(book, big, front), big).toBeLessThan(counterScore(book, big, sheathed));
    }
    for (const other of ['pike_pair', 'whistle_archer', 'province_breaker']) {
      expect(counterScore(book, other, front), other).toBe(counterScore(book, other, sheathed));
    }
  });
});
