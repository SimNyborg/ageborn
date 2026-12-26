/**
 * The bots' First Cut rules, book and estimates (the Samurai Age, `item15-samurai-age.md` 4.8; `firstCut.ts`): the
 * `draw` fact read from the ability, the sim's public `ready` in the view, and a ready Draw troop at ×1.5 against the
 * bot's big hitters in the counter sample. Every content without the age carries no Draw card, so nothing moves there.
 */
import { describe, expect, it } from 'vitest';
import type { Observation } from '@/contracts';
import { BP } from '@/core';
import { contentFor } from '@/content/drops';
import { cardBook } from '../book';
import { counterScore, sampleOfUnits, type CounterSample } from '../counters';
import { bigHitter, drawOn, drawWeight, READY_DRAW_WEIGHT_BP, readyDraw } from '../firstCut';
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
    for (const c of [contentFor({ signatures: 0 }), contentFor({ signatures: 1 }), contentFor({ signatures: 2 }), contentFor({ signatures: 2, merge15: true })]) {
      const b = cardBook(c);
      expect(drawOn(b)).toBe(false);
      expect(Object.values(b.units).some((u) => u.sig?.draw === true)).toBe(false);
    }
  });

  it('names the big hitters: melee Heavies, chargers, leapers, Epics and Legendaries', () => {
    expect(bigHitter(book.units['stirrup_spear'])).toBe(true); // Heavy and a charger
    expect(bigHitter(book.units['province_breaker'])).toBe(true); // Epic
    expect(bigHitter(book.units['pike_pair'])).toBe(false);
    expect(bigHitter(book.units['foot_samurai'])).toBe(false);
    expect(bigHitter(book.units['whistle_archer'])).toBe(false);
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

  it('weighs a ready Draw troop ×1.5 when the bot scores a big hitter, and leaves other cards as they were', () => {
    expect(READY_DRAW_WEIGHT_BP).toBe(15000);
    expect(drawWeight(100, true, book.units['stirrup_spear'])).toBe(150);
    expect(drawWeight(100, true, book.units['pike_pair'])).toBe(100);
    expect(drawWeight(100, false, book.units['stirrup_spear'])).toBe(100);
    const sample: CounterSample[] = [
      { card: 'foot_samurai', weight: 50, ready: true },
      { card: 'whistle_archer', weight: 75 },
    ];
    const plain = sample.map(({ ready: _r, ...s }) => s);
    const cell = (a: string, b: string) => counterScore(book, a, [{ card: b, weight: 1 }]);
    // the Heavy: the samurai's cell now weighs 75 to the archer's 75
    const heavy = Math.trunc((cell('stirrup_spear', 'foot_samurai') * 75 + cell('stirrup_spear', 'whistle_archer') * 75) / 150);
    expect(counterScore(book, 'stirrup_spear', sample)).toBe(heavy);
    expect(counterScore(book, 'stirrup_spear', sample)).not.toBe(counterScore(book, 'stirrup_spear', plain));
    // a card that is no big hitter scores as before
    expect(counterScore(book, 'pike_pair', sample)).toBe(counterScore(book, 'pike_pair', plain));
    expect(BP).toBe(10000);
  });
});
